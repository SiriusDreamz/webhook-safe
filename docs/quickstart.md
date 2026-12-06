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

## Try it locally in two minutes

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

Real providers generate the signature. Never use the demo secret in production.
Use the [provider](providers/README.md) and [framework](frameworks/README.md)
guides to connect your application, and use a shared store for multiple instances.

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
