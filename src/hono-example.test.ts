import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createHonoWebhook } from "../examples/hono.js";
import { MemoryStore } from "./index.js";

const secret = "example-test-secret";
const body = '{ "id": "evt_test", "type": "example", "payload": {} }\n';
const sign = (raw: string) => createHmac("sha256", secret).update(raw).digest("hex");

describe("Hono integration example", () => {
  it("preserves raw bytes and deduplicates successful messages", async () => {
    let calls = 0;
    const app = createHonoWebhook({ secret, endpointScope: "example", store: new MemoryStore(), handler: async () => { calls++; } });
    const send = (payload: string) => app.request("/webhooks", { method: "POST", body: payload,
      headers: { "content-type": "application/json", "x-signature": sign(body) } });
    expect(await (await send(body)).json()).toEqual({ result: "processed" });
    expect(await (await send(body)).json()).toEqual({ result: "duplicate" });
    expect((await send(JSON.stringify(JSON.parse(body)))).status).toBe(401);
    expect(calls).toBe(1);
  });

  it("rejects malformed, oversized and unauthenticated requests", async () => {
    let calls = 0;
    const app = createHonoWebhook({ secret, endpointScope: "example", store: new MemoryStore(), handler: async () => { calls++; } });
    const send = (payload: string, signature: string) => app.request("/webhooks", { method: "POST", body: payload,
      headers: { "content-type": "application/json", "x-signature": signature } });
    expect((await send(body, "")).status).toBe(401);
    expect((await send("invalid JSON", sign("invalid JSON"))).status).toBe(400);
    expect((await send("{}", sign("{}"))).status).toBe(400);
    const large = "a".repeat(256 * 1024 + 1);
    expect((await send(large, sign(large))).status).toBe(413);
    expect(calls).toBe(0);
  });

  it("allows retry after a handler failure", async () => {
    let attempts = 0;
    const app = createHonoWebhook({ secret, endpointScope: "example", store: new MemoryStore(),
      handler: async () => { if (++attempts === 1) throw new Error("Example failure"); } });
    const send = () => app.request("/webhooks", { method: "POST", body,
      headers: { "content-type": "application/json", "x-signature": sign(body) } });
    expect((await send()).status).toBe(500);
    expect(await (await send()).json()).toEqual({ result: "processed" });
    expect(attempts).toBe(2);
  });
});
