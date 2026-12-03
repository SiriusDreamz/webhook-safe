# Shopify

[Documentation home](../README.md)

Shopify signs the raw body with HMAC-SHA256 and sends a Base64 digest. Pass that
header, the topic, and the webhook id.

```ts
import { handleWebhook, parseShopifyWebhook, type IdempotencyStore } from "webhook-safe";

declare const rawBody: Buffer;
declare const shopifyHmacHeader: string;
declare const shopifyTopicHeader: string;
declare const shopifyWebhookIdHeader: string;
declare const store: IdempotencyStore;

const event = parseShopifyWebhook(rawBody, shopifyHmacHeader, {
  secret: process.env.SHOPIFY_WEBHOOK_SECRET!,
  topic: shopifyTopicHeader,
  webhookId: shopifyWebhookIdHeader,
});

const result = await handleWebhook(event, {
  store,
  getKey: (value) => value.webhookId,
  handler: async (value) => {
    console.log(value.topic);
  },
});
```

```ts
interface ShopifyWebhookEvent<T = unknown> {
  webhookId: string;
  topic: string;
  payload: T;
}
```

The signature must be canonical Base64 for a 32-byte digest, including the
trailing `=`. `T` is an assertion. The parser checks that the JSON value is an
object. Use the Shopify webhook id as the idempotency key. A bad signature throws
`WebhookSignatureError`.
