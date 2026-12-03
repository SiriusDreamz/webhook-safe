# Lemon Squeezy

[Documentation home](../README.md)

[Lemon Squeezy](https://docs.lemonsqueezy.com/help/webhooks/signing-requests)
sends the lowercase hex HMAC-SHA256 of the raw body in `X-Signature`. There is
no timestamp. The documented Node example compares that hex string in constant
time. This function checks the length before `timingSafeEqual`, so a short
header throws `WebhookSignatureError` rather than `RangeError`.

`X-Event-Name` is not part of the HMAC. The
[webhook request](https://docs.lemonsqueezy.com/help/webhooks/webhook-requests)
example body includes `meta.event_name` and `data.id`. Read those from the
verified JSON. Lemon Squeezy retries a delivery that does not respond with
HTTP 200.

```ts
import { verifyLemonSqueezySignature } from "webhook-safe";

declare const rawBody: Buffer;
declare const signatureHeader: string;

verifyLemonSqueezySignature(rawBody, signatureHeader, {
  secret: process.env.LEMONSQUEEZY_WEBHOOK_SECRET!,
});
```

```ts
interface LemonSqueezySignatureOptions {
  secret: string;
  previousSecrets?: readonly string[];
}
```

The signing secret is a string you choose on the webhook. The docs describe it
as any string, normally 6 to 40 characters. This function requires a nonempty
string and does not enforce that usual length. It does not base64-decode the
secret. The provider docs show one signature, not a list.
