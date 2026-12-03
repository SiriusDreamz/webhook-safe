# Next.js

[Documentation home](../README.md)

Read the body once, from `arrayBuffer()`, in the route handler.

```ts
import {
  handleWebhook,
  MemoryStore,
  verifyHmacSignature,
  WebhookSignatureError,
} from "webhook-safe";

const store = new MemoryStore();

export async function POST(request: Request) {
  const rawBody = Buffer.from(await request.arrayBuffer());
  try {
    verifyHmacSignature(
      rawBody,
      request.headers.get("x-signature") ?? "",
      process.env.WEBHOOK_SECRET!,
    );
  } catch (error) {
    if (error instanceof WebhookSignatureError) {
      return new Response("Invalid signature", { status: 401 });
    }
    throw error;
  }

  const event = JSON.parse(rawBody.toString("utf8")) as {
    id: string;
    type: string;
    payload: unknown;
  };
  const result = await handleWebhook(event, {
    store,
    getKey: (value) => value.id,
    handler: async () => {
      // Business work after the signature check.
    },
  });
  return Response.json({ result });
}
```

`request.text()` is the UTF-8 decoding of the same bytes. It verifies when the
signed body is that Unicode string. Use `arrayBuffer()` when you need the
original bytes. `headers.get` matches header names without case sensitivity.
