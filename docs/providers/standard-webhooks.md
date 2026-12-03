# Standard Webhooks

[Documentation home](../README.md)

This verifies [Standard Webhooks](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md)
v1 signatures. Svix documents `svix-id`, `svix-timestamp`, and `svix-signature`
as the same values as `webhook-id`, `webhook-timestamp`, and `webhook-signature`.
Pass one complete set. Do not mix an id from one set with a signature from the
other.

The signed content is the id, a full stop, the Unix timestamp, a full stop, and
the raw body. The HMAC key is the base64-decoded secret, not the `whsec_`
prefix. The signature header is space-separated. Only `v1,<base64>` entries are
checked. Other versions, including `v2a`, are ignored. One matching `v1` is
enough, which is how senders rotate keys.

```ts
import { verifyStandardWebhookSignature } from "webhook-safe";

declare const rawBody: Buffer;
declare const headers: Headers;

const standardHeaders =
  headers.get("webhook-id") !== null ||
  headers.get("webhook-timestamp") !== null ||
  headers.get("webhook-signature") !== null;

verifyStandardWebhookSignature(
  rawBody,
  standardHeaders
    ? headers.get("webhook-signature") ?? ""
    : headers.get("svix-signature") ?? "",
  {
    secret: process.env.STANDARD_WEBHOOKS_SECRET!,
    id: standardHeaders
      ? headers.get("webhook-id") ?? ""
      : headers.get("svix-id") ?? "",
    timestamp: standardHeaders
      ? headers.get("webhook-timestamp") ?? ""
      : headers.get("svix-timestamp") ?? "",
  },
);
```

```ts
interface StandardWebhookSignatureOptions {
  secret: string;
  id: string;
  timestamp: string;
  toleranceSeconds?: number;
  now?: number;
  previousSecrets?: readonly string[];
}
```

`toleranceSeconds` defaults to 300. The comparison uses whole seconds:
`abs(floor(now / 1000) - timestamp) <= toleranceSeconds`. `now` is milliseconds.
Ids that contain `.`, whitespace, or NUL are rejected. The secret is `whsec_`
plus canonical standard base64, or that base64 without the prefix. The
specification recommends 24 to 64 decoded bytes. This function rejects empty and
non-canonical secrets and does not enforce that range.

The specification keeps `webhook-id` stable across retries. Use it as the
idempotency key. There is no separate package to install.
