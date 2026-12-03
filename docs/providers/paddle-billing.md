# Paddle Billing

[Documentation home](../README.md)

[Paddle Billing](https://developer.paddle.com/webhooks/about/signature-verification)
sends `Paddle-Signature`. The signed content is the `ts` value, a colon, and the
raw body. The endpoint secret string is the HMAC key. It is not base64-decoded.
The header has one canonical Unix `ts` and one or more lowercase 64-character
`h1` digests, separated by semicolons. Paddle's documentation says more than one
`h1` is returned during secret rotation. Any matching `h1` is enough when every
`h1` is well formed.

```ts
import { verifyPaddleSignature } from "webhook-safe";

declare const rawBody: Buffer;
declare const paddleSignatureHeader: string;

verifyPaddleSignature(rawBody, paddleSignatureHeader, {
  secret: process.env.PADDLE_WEBHOOK_SECRET!,
});
```

```ts
interface PaddleSignatureOptions {
  secret: string;
  toleranceSeconds?: number;
  now?: number;
  previousSecrets?: readonly string[];
}
```

`toleranceSeconds` defaults to 5. The absolute difference between `now` and
`ts * 1000` must be less than or equal to `toleranceSeconds * 1000`. Older and
future timestamps are rejected. Exactly five seconds of skew is accepted at the
default. A larger tolerance widens the window. `now` is milliseconds.

Paddle documents `event_id` as the event identity and `notification_id` as the
delivery attempt. Read both from the verified JSON. Use `event_id` as the
idempotency key. See [How webhooks work](https://developer.paddle.com/webhooks/about/how-webhooks-work).
