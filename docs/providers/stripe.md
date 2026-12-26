# Stripe

[Receive Stripe events with an Express and PostgreSQL inbox](../stripe-postgres-inbox.md).

[Documentation home](../README.md)

`verifyStripeSignature` checks the `Stripe-Signature` header and returns a
boolean. The default tolerance is 300 seconds. A timestamp further from `now`
than `toleranceSeconds`, in either direction, returns `false`. Multiple `v1`
values are accepted when one matches. The signed content is the timestamp, a
full stop, and the raw body.

```ts
import { handleWebhook, parseStripeWebhook, type IdempotencyStore } from "webhook-safe";

declare const rawBody: Buffer;
declare const stripeSignatureHeader: string;
declare const store: IdempotencyStore;

const event = parseStripeWebhook(rawBody, stripeSignatureHeader, {
  secret: process.env.STRIPE_WEBHOOK_SECRET!,
  toleranceSeconds: 300,
});

const result = await handleWebhook(event, {
  store,
  getKey: (value) => value.id,
  handler: async (value) => {
    console.log(value.type);
  },
});
```

`parseStripeWebhook` verifies before parsing. It returns:

```ts
interface StripeWebhookEvent<T = unknown> {
  id: string;
  object: "event";
  type: string;
  data: {
    object: T;
  };
}
```

`T` is a TypeScript assertion. The runtime check requires `id`, `object: "event"`,
`type`, and `data.object`. It does not check fields inside `data.object`.

```ts
interface StripeSignatureOptions {
  secret: string;
  toleranceSeconds?: number;
  now?: number;
  previousSecrets?: readonly string[];
}
```

`now` is the current time in milliseconds. Use the Stripe event `id` as the
idempotency key. A bad signature makes `verifyStripeSignature` return `false`
and makes `parseStripeWebhook` throw `Error`.
