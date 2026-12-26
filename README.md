# webhook-safe

Webhook signature verification and idempotent processing for Node.js and TypeScript.

Verify webhooks before processing them, coordinate duplicate deliveries, and use
the original signed request bytes. Framework-independent, with no runtime
dependencies for signature verification.

**[Complete library documentation →](https://www.webhook-safe.com/docs/library)** ·
[GitHub documentation](https://github.com/SiriusDreamz/webhook-safe/tree/master/docs) ·
[npm package](https://www.npmjs.com/package/webhook-safe) ·
[Changelog](https://github.com/SiriusDreamz/webhook-safe/blob/master/CHANGELOG.md)

Use ESM imports on Node.js 22 or later. CI covers Node.js 22, 24 and 26, including
the Redis and PostgreSQL integrations. Use the latest patch of a tested line.
See the [1.0 upgrade guide](https://github.com/SiriusDreamz/webhook-safe/blob/master/docs/upgrade-to-1.md).

## Quick start

### Install

```bash
npm install webhook-safe
```

### Node.js

Create `demo.mjs` in a folder where you have installed `webhook-safe`.
This example uses a synthetic event and a local-only signing secret; no
provider account, server, database, or external requests are needed.

```js
import { createHmac } from "node:crypto";
import { handleWebhook, MemoryStore, verifyHmacSignature } from "webhook-safe";

const secret = "local-demo-secret";
const rawBody = Buffer.from(JSON.stringify({ id: "demo-1", type: "demo.created" }));
const signature = createHmac("sha256", secret).update(rawBody).digest("hex");
verifyHmacSignature(rawBody, signature, secret);
const event = JSON.parse(rawBody.toString("utf8"));

const options = {
  store: new MemoryStore(),
  getKey: (value) => value.id,
  handler: async (value) => console.log("Handling:", value.type),
};

console.log(await handleWebhook(event, options));
console.log(await handleWebhook(event, options));
```

Run `node demo.mjs`. Expect this output:

```text
Handling: demo.created
processed
duplicate
```

For a real receiver, keep the original request bytes, verify before parsing,
and validate the event fields your application uses. Follow the [Stripe and
PostgreSQL receiver guide](https://github.com/SiriusDreamz/webhook-safe/blob/master/docs/stripe-postgres-inbox.md)
for a durable handoff.

### Express

[Express receiver guide](https://www.webhook-safe.com/docs/library/frameworks/express)

### Next.js

[Next.js receiver guide](https://www.webhook-safe.com/docs/library/frameworks/nextjs)

### Fastify

[Fastify 5 receiver guide](https://www.webhook-safe.com/docs/library/frameworks/fastify)

### Hono

[Hono 4 receiver guide](https://www.webhook-safe.com/docs/library/frameworks/hono)

### NestJS

[NestJS Express receiver guide](https://www.webhook-safe.com/docs/library/frameworks/nestjs)

## Providers

See the [complete provider reference](https://www.webhook-safe.com/docs/library/providers)
for signature headers, verification functions, and version requirements.

### Generic HMAC

[Generic HMAC-SHA256 guide](https://www.webhook-safe.com/docs/library/providers/generic-hmac)

### Stripe

[Stripe guide](https://www.webhook-safe.com/docs/library/providers/stripe)

### GitHub

[GitHub guide](https://www.webhook-safe.com/docs/library/providers/github)

### Shopify

[Shopify guide](https://www.webhook-safe.com/docs/library/providers/shopify)

### Slack Events API

[Slack guide](https://www.webhook-safe.com/docs/library/providers/slack-events-api)

### Standard Webhooks

[Standard Webhooks guide](https://www.webhook-safe.com/docs/library/providers/standard-webhooks)
(0.10.0+)

### Clerk

[Clerk guide](https://www.webhook-safe.com/docs/library/providers/clerk) (Svix-compatible)

### Resend

[Resend guide](https://www.webhook-safe.com/docs/library/providers/resend) (Svix-compatible)

### Linear

[Linear guide](https://www.webhook-safe.com/docs/library/providers/linear) (0.11.0+)

### Discord

[Discord guide](https://www.webhook-safe.com/docs/library/providers/discord) (0.11.0+)

### Paddle Billing

[Paddle Billing guide](https://www.webhook-safe.com/docs/library/providers/paddle-billing) (0.10.0+)

### Lemon Squeezy

[Lemon Squeezy guide](https://www.webhook-safe.com/docs/library/providers/lemon-squeezy) (0.10.0+)

## Idempotency

Coordinate processing claims with `MemoryStore`, `RedisStore`, `PostgresStore`,
or a custom store. Shared stores coordinate instances; downstream side effects
still need idempotency. Redis and PostgreSQL clients are optional peer dependencies.

[Idempotency and store reference](https://www.webhook-safe.com/docs/library/idempotency)

### Leases and retries

Read the store reference for claim leases, retry handling and completion semantics.

### MemoryStore

For local development or isolated single-process tasks.

### RedisStore

Install the optional Redis client with `npm install redis`.

### PostgresStore

Install the optional PostgreSQL client with `npm install pg`.

### Custom stores

See the [API reference](https://www.webhook-safe.com/docs/library/api) for the store contract.

### Completion acknowledgement (0.8.1+)

See the idempotency reference for completion and acknowledgement behavior.

## Signing-secret rotation

[Rotation guide](https://www.webhook-safe.com/docs/library/signing-secret-rotation)

## API reference

[Complete TypeScript API reference](https://www.webhook-safe.com/docs/library/api)

## Security

[Security guidance](https://www.webhook-safe.com/docs/library/security)

## Library or hosted service

The open-source package runs in your application and remains free. For managed
webhook ingestion, retries, forwarding and event inspection, explore the separate
[Webhook Safe Cloud service](https://www.webhook-safe.com/docs) or
[compare its paid plans](https://www.webhook-safe.com/#pricing).
Cloud's supported providers and APIs are independent of this library.

## Cloud delivery verification

[Verify signed Cloud deliveries](https://www.webhook-safe.com/docs/library/cloud-delivery-verification)

## Roadmap

[Library roadmap](https://www.webhook-safe.com/docs/library/roadmap) ·
[Issues and feedback](https://github.com/SiriusDreamz/webhook-safe/issues)

## Documentation languages

- [English (complete reference)](https://www.webhook-safe.com/docs/library)
- [Spanish (starter guides)](https://www.webhook-safe.com/es/docs/library)
- [German (starter guides)](https://www.webhook-safe.com/de/docs/library)
- [French (starter guides)](https://www.webhook-safe.com/fr/docs/library)
- [Simplified Chinese (starter guides)](https://www.webhook-safe.com/zh/docs/library)

## License

MIT
