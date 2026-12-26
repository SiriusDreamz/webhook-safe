# Receive Stripe webhooks with Express and PostgreSQL

Use the [receiver example](../examples/stripe-postgres.ts) to record
`payment_intent.succeeded` events in a durable inbox. Stripe can receive a
success response as soon as PostgreSQL commits the insert. Your application
processes inbox rows independently.

## Run it locally

Use Node.js 22 or later, a disposable PostgreSQL database, and the Stripe CLI
in a test environment. Copy [stripe-postgres.ts](../examples/stripe-postgres.ts)
and [stripe-postgres.sql](../examples/stripe-postgres.sql) into your project.
Change the receiver’s import from `../src/index.js` to `webhook-safe`.

```bash
npm install webhook-safe express pg
npm install -D tsx
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f stripe-postgres.sql
```

In another terminal, run the Stripe listener.

```bash
stripe listen --all-snapshot --forward-to localhost:3000/webhooks/stripe
```

Set `DATABASE_URL` to the same database, load the listener’s signing secret
into `STRIPE_WEBHOOK_SECRET`, and set `STRIPE_SOURCE` to a stable identifier
for this account and environment, such as `billing-test`. Start the receiver
with `npx tsx stripe-postgres.ts`, then send a test event.

```bash
stripe trigger payment_intent.succeeded
```

```sql
SELECT source, event_id, payment_intent_id, processed_at
FROM stripe_webhook_inbox
ORDER BY received_at DESC;
```

Look for one row for the event, with `processed_at` still null. The receiver
stores the event ID and PaymentIntent ID needed for the handoff.

## Acknowledge only after the handoff

| Result | HTTP response |
| --- | --- |
| New event recorded, or the same event already recorded | 204 |
| Verified event outside this receiver’s subscribed event type | 204 |
| Invalid signature or required data | 400 |
| PostgreSQL write failed or its outcome is uncertain | 503 |

Mount the route before JSON middleware and pass the original bytes to the
verifier. The unique key on `(source, event_id)` lets a retry succeed even if
the first connection dropped after the insert committed. Set a distinct
source for each account and environment, and manage live secrets in your hosting
environment. Use HTTPS for a public endpoint.

Run a separate inbox consumer that claims rows, retries failures, and marks a
row processed after its work succeeds. Make fulfillment idempotent by the
business identifier, such as the PaymentIntent ID, so distinct Stripe events
cannot trigger duplicate fulfillment. Keep accepted rows or their deduplication
keys for your replay window. Use durable database settings and monitor pending
rows and write failures. See [Stripe’s webhook guide](https://docs.stripe.com/webhooks).
