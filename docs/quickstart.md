# Quick start

[Documentation home](README.md)

Install the package, read the body once as bytes, verify the signature, then pass
the verified event to `handleWebhook`.

Express, Next.js, Fastify, Hono and NestJS are application frameworks. They are not runtime dependencies of
`webhook-safe`. The framework integration guides show how to obtain the raw body in each one.

## Install

```bash
npm install webhook-safe
```

`MemoryStore` needs no other packages.

```bash
npm install redis
```

```bash
npm install pg
```

`redis` and `pg` are optional peer dependencies, used only by `RedisStore` and
`PostgresStore`.

A bad signature or timestamp throws `WebhookSignatureError`.
`verifyStripeSignature` is the exception: it returns `false` for a bad signature.
Invalid configuration, such as an empty secret or a negative tolerance, throws
`Error`. Parse helpers throw `Error` when the signature, JSON, or envelope is
rejected.

## Node.js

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

`receive` returns `"processed"` or `"duplicate"`. `signatureHeader` is the header
value the sender computed over `rawBody`. `verifyHmacSignature` accepts a
lowercase hex digest or the same digest prefixed with `sha256=`. Pass the
original request bytes. Serializing a parsed object again can change them.

For framework-specific examples, see [framework integrations](frameworks/README.md).
