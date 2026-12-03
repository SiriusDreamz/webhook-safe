# Express

[Documentation home](../README.md)

Mount `express.raw()` on the webhook route. Do not run `express.json()` before
verification. `req.body` is a `Buffer` when this parser is used.

```ts
import express from "express";
import {
  handleWebhook,
  MemoryStore,
  verifyHmacSignature,
  WebhookSignatureError,
} from "webhook-safe";

const store = new MemoryStore();
const app = express();

app.post(
  "/webhooks",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    if (!Buffer.isBuffer(req.body)) {
      res.status(500).send("Expected the raw request body");
      return;
    }
    try {
      verifyHmacSignature(
        req.body,
        req.header("x-signature") ?? "",
        process.env.WEBHOOK_SECRET!,
      );
    } catch (error) {
      if (error instanceof WebhookSignatureError) {
        res.status(401).send("Invalid signature");
        return;
      }
      throw error;
    }

    const event = JSON.parse(req.body.toString("utf8")) as {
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
    res.status(200).json({ result });
  },
);
```

`req.header` matches header names without case sensitivity. Provider sections
name the header each verifier expects. Replace `verifyHmacSignature` with that
verifier. Keep passing `req.body`.
