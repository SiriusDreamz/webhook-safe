# Fastify

[Documentation home](../README.md)

Install Fastify in your application (`npm install fastify`). The tested
[Fastify 5 receiver example](https://github.com/SiriusDreamz/webhook-safe/blob/master/examples/fastify.ts) registers an encapsulated
plugin with a raw JSON parser, so the rest of the application keeps its normal
JSON parser. It verifies the original `Buffer` before decoding and validates
the event envelope before processing. Copy the example into your project and
change its `../src/index.js` import to `webhook-safe`.

```ts
import Fastify from "fastify";
import { MemoryStore } from "webhook-safe";
import { registerFastifyWebhook } from "./fastify.js";

const app = Fastify();
const store = new MemoryStore();

registerFastifyWebhook(app, {
  secret: process.env.WEBHOOK_SECRET!,
  endpointScope: "example-endpoint",
  store,
  handler: async (event) => {
    // Validate provider-specific data and perform idempotent business work.
  },
});

await app.listen({ port: 3000 });
```

The example accepts `POST /webhooks` with JSON and `X-Signature`, an HMAC-SHA256
digest from the sender (plain hex or `sha256=`). It rejects oversized bodies
(256 KiB limit), missing or invalid signatures, and malformed events. A
successful authenticated event or duplicate receives HTTP 200; failed business
processing produces a server error so the sender can retry. Adapt the header,
verifier and response contract for your provider. Use a shared durable store
instead of `MemoryStore` for multiple processes or restart-safe deduplication.
Fastify is a development-only dependency in this repository for integration tests.
