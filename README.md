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

```ts
import { handleWebhook, MemoryStore, verifyHmacSignature } from "webhook-safe";

const store = new MemoryStore();

async function receive(rawBody: Buffer, signatureHeader: string) {
  verifyHmacSignature(rawBody, signatureHeader, process.env.WEBHOOK_SECRET!);
  const event = JSON.parse(rawBody.toString("utf8")) as {
    id: string;
    type: string;
    payload: unknown;
  };

  return handleWebhook(event, {
    store,
    getKey: (value) => value.id,
    handler: async (value) => {
      console.log(value.type);
    },
  });
}
```

This example uses generic HMAC and an in-memory store for local development.
For production, validate the verified payload and use a shared store across
instances. Preserve raw request bytes; never reserialize JSON before verification.
See the [quick start](https://www.webhook-safe.com/docs/library/quickstart).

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
- [Spanish (starter guides)](https://github.com/SiriusDreamz/webhook-safe/tree/master/docs/es-ES)
- [German (starter guides)](https://github.com/SiriusDreamz/webhook-safe/tree/master/docs/de-DE)
- [Simplified Chinese (starter guides)](https://github.com/SiriusDreamz/webhook-safe/tree/master/docs/zh-CN)

## License

MIT
