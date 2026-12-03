# Signing-secret rotation

[Documentation home](README.md)

Signing-secret rotation is available in 0.8.0 and later.

Keep `secret` as the current key and pass up to two older keys in
`previousSecrets`:

```ts
import { parseStripeWebhook, verifyHmacSignature } from "webhook-safe";

declare const rawBody: Buffer;
declare const stripeSignatureHeader: string;
declare const signatureHeader: string;
declare const currentSecret: string;
declare const previousSecret: string;

const event = parseStripeWebhook(rawBody, stripeSignatureHeader, {
  secret: currentSecret,
  previousSecrets: [previousSecret],
});

verifyHmacSignature(rawBody, signatureHeader, currentSecret, {
  previousSecrets: [previousSecret],
});
```

Stripe, GitHub, Shopify, and Slack verification and parsing have accepted this
option since 0.8.0. The 0.10.0 Standard Webhooks, Paddle Billing, and Lemon
Squeezy verifiers accept it too.

An omitted or empty list uses only the current secret. When the list is
present, it must contain at most two distinct nonempty strings, each different
from the current secret, and the current secret must be nonempty. Invalid
configuration throws `Error` with a fixed message that does not include key
material. Every configured key is checked. The result does not say which key
matched. That is not a general constant-time execution guarantee.

You choose the overlap window. The library does not store secrets, change
provider settings, or expire old keys. Remove a previous key when deliveries
signed with it should stop verifying. Timestamp tolerances still apply to every
key. Lemon Squeezy signatures have no timestamp, so rotation does not add replay
protection there. Deduplicate with the same event or delivery id for every key.

Standard Webhooks can also carry several space-separated `v1` signatures, and
Paddle can carry several `h1` values. Those header lists are checked in addition
to `previousSecrets`.

See [examples/secret-rotation.ts](../examples/secret-rotation.ts). Rotation in this
package does not change hosted Cloud secret controls.
