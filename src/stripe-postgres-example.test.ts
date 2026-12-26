import { createHmac, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { Pool } from "pg";
import { expect, it, vi } from "vitest";
import { createStripeInboxApp } from "../examples/stripe-postgres.js";

const secret = "local-stripe-test-secret";
const body = JSON.stringify({
  id: "evt_inbox",
  object: "event",
  type: "payment_intent.succeeded",
  data: { object: { id: "pi_inbox" } },
});

async function exerciseReceiver(
  inbox: Parameters<typeof createStripeInboxApp>[0],
  check: (send: (payload?: string, signedPayload?: string) => Promise<Response>) => Promise<void>,
) {
  const server = createStripeInboxApp(inbox, secret, "test-account").listen(0, "127.0.0.1");
  try {
    if (!server.listening) await new Promise<void>((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const { port } = server.address() as AddressInfo;
    await check((payload = body, signedPayload = payload) => {
      const time = Math.floor(Date.now() / 1000);
      const signature = createHmac("sha256", secret).update(`${time}.${signedPayload}`).digest("hex");
      return fetch(`http://127.0.0.1:${port}/webhooks/stripe`, {
        method: "POST",
        headers: { "content-type": "application/json", "stripe-signature": `t=${time},v1=${signature}` },
        body: payload,
      });
    });
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

it("verifies and validates before inserting, and asks Stripe to retry a failed write", async () => {
  const query = vi.fn().mockRejectedValueOnce(new Error("database unavailable")).mockResolvedValue({});
  await exerciseReceiver({ query }, async (send) => {
    expect((await send(body + " ", body)).status).toBe(400);
    expect((await send(body.replace('"pi_inbox"', '42'))).status).toBe(400);
    expect(query).not.toHaveBeenCalled();
    expect((await send()).status).toBe(503);
    expect((await send()).status).toBe(204);
    expect(query).toHaveBeenLastCalledWith(expect.stringContaining("ON CONFLICT"), ["test-account", "evt_inbox", "pi_inbox"]);
  });
});

it.skipIf(!process.env.POSTGRES_URL)("acknowledges concurrent Stripe deliveries with one durable inbox row", async () => {
  const schema = `stripe_example_${randomUUID().replaceAll("-", "")}`;
  const database = new Pool({ connectionString: process.env.POSTGRES_URL });
  const inbox = new Pool({ connectionString: process.env.POSTGRES_URL, options: `-c search_path=${schema}` });
  try {
    await database.query(`CREATE SCHEMA ${schema}`);
    await inbox.query(readFileSync(new URL("../examples/stripe-postgres.sql", import.meta.url), "utf8"));
    await exerciseReceiver(inbox, async (send) => {
      const responses = await Promise.all([send(), send()]);
      expect(responses.map(response => response.status)).toEqual([204, 204]);
      const { rows } = await inbox.query("SELECT source, event_id, payment_intent_id, processed_at FROM stripe_webhook_inbox");
      expect(rows).toEqual([{ source: "test-account", event_id: "evt_inbox", payment_intent_id: "pi_inbox", processed_at: null }]);
    });
  } finally {
    await inbox.end();
    try {
      await database.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    } finally {
      await database.end();
    }
  }
});
