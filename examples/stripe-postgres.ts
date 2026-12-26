import { pathToFileURL } from "node:url";
import express from "express";
import { Pool } from "pg";
import { parseStripeWebhook } from "../src/index.js";

type Inbox = Pick<Pool, "query">;

export function createStripeInboxApp(inbox: Inbox, secret: string, source: string) {
  if (!secret || !source) throw new Error("Provide a Stripe signing secret and source name");

  const app = express();
  app.post("/webhooks/stripe", express.raw({ type: "application/json", limit: "1mb", inflate: false }), async (req, res) => {
    const signature = req.get("Stripe-Signature");
    if (!Buffer.isBuffer(req.body) || !signature) {
      res.sendStatus(400);
      return;
    }

    let event;
    try {
      event = parseStripeWebhook(req.body, signature, { secret });
    } catch {
      res.sendStatus(400);
      return;
    }

    if (event.type !== "payment_intent.succeeded") {
      res.sendStatus(204);
      return;
    }

    const intent = event.data.object;
    if (typeof intent !== "object" || intent === null || !("id" in intent) ||
        typeof intent.id !== "string" || intent.id.length === 0) {
      res.sendStatus(400);
      return;
    }

    try {
      // One autocommitted statement both accepts and deduplicates the work.
      await inbox.query(
        `INSERT INTO stripe_webhook_inbox (source, event_id, payment_intent_id)
         VALUES ($1, $2, $3) ON CONFLICT (source, event_id) DO NOTHING`,
        [source, event.id, intent.id],
      );
      res.sendStatus(204);
    } catch {
      res.sendStatus(503);
    }
  });
  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { DATABASE_URL, STRIPE_WEBHOOK_SECRET, STRIPE_SOURCE } = process.env;
  if (!DATABASE_URL || !STRIPE_WEBHOOK_SECRET || !STRIPE_SOURCE) {
    throw new Error("Set DATABASE_URL, STRIPE_WEBHOOK_SECRET, and STRIPE_SOURCE");
  }
  const pool = new Pool({ connectionString: DATABASE_URL, connectionTimeoutMillis: 2000, statement_timeout: 3000 });
  const app = createStripeInboxApp(pool, STRIPE_WEBHOOK_SECRET, STRIPE_SOURCE);
  app.listen(3000, "127.0.0.1", () => console.log("Stripe webhook receiver listening on port 3000"));
}
