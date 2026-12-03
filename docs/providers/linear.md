# Linear

[Documentation home](../README.md)

This example requires version 0.11.0 or later.
[Linear](https://linear.app/developers/webhooks) signs the exact raw request
body and includes an authenticated `webhookTimestamp` in milliseconds in its
JSON payload. The verifier checks the signature before decoding JSON, then
checks that timestamp against a default 60-second window in either direction.

```ts
import { verifyLinearSignature } from "webhook-safe";

declare const body: Buffer;
declare const headers: Headers;
verifyLinearSignature(body, headers.get("linear-signature") ?? "", {
  secret: process.env.LINEAR_WEBHOOK_SECRET!,
});
```

`LinearSignatureOptions` accepts `secret`, `previousSecrets`, `now` (in
milliseconds) and `toleranceSeconds`. Invalid requests throw
`WebhookSignatureError`; invalid configuration throws `Error`. The helper
does not validate the rest of the event schema. Delivery headers outside the
signed body are not authenticated; use an application operation key derived
from validated event data for idempotent side effects, not a bare entity ID.
