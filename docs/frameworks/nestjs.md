# NestJS

[Documentation home](../README.md)

The tested [NestJS 11 Express receiver example](../../examples/nestjs.ts) uses
a dedicated Nest application with a bounded raw-body route. Copy it into your
project and change its `../src/index.js` import to `webhook-safe`. Enable
TypeScript's `experimentalDecorators` option for the controller and module.

```bash
npm install webhook-safe @nestjs/common@11 @nestjs/core@11 @nestjs/platform-express@11 express@5 reflect-metadata rxjs
npm install -D @types/express
```

```ts
import { MemoryStore } from "webhook-safe";
import { createNestWebhookApp } from "./nestjs.js";

const app = await createNestWebhookApp({
  secret: process.env.WEBHOOK_SECRET!,
  endpointScope: "example-endpoint",
  store: new MemoryStore(),
  handler: async (event) => {
    // Validate provider-specific data and perform idempotent business work.
  },
});

await app.listen(3000);
```

The dedicated app disables Nest's default body parser and attaches
`express.raw()` to `/webhooks` before controller execution. Requests must have
JSON content, a single `X-Signature` header containing the sender's HMAC-SHA256
digest, and at most 256 KiB of uncompressed body data. Signature verification
precedes JSON decoding and event validation. Invalid signatures receive 401,
authenticated malformed events 400, unsupported content 415 and oversized
bodies 413. Success and duplicates receive 200; failed business processing
returns a server error so the sender can retry.

For an existing Nest application, preserve its normal parsers on other routes;
do not place the webhook behind middleware that consumes the original bytes.
Nest also documents a [raw-body capture option](https://docs.nestjs.com/faq/raw-body)
that retains the signed bytes alongside the normally parsed body. This example
instead uses a dedicated raw route so verification happens before JSON parsing.
The Fastify adapter requires its own setup; see the [Fastify guide](fastify.md).

Adapt the verifier, headers and response contract for your provider. Use a
shared durable store for multiple processes or restart-safe deduplication.
NestJS and Express are development-only dependencies in this repository.
