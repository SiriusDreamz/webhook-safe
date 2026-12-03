# Cloud delivery verification

[Documentation home](README.md)

`verifyCloudSignature` is available in version 0.9.0 and later. Cloud delivery
signing requires separate per-endpoint configuration. Do not assume unsigned
hosted deliveries have these headers.

For signed deliveries, configure a separate random delivery signing key of at least 32
bytes in the receiver and in the Cloud endpoint. Do not reuse the provider
signing key. The helper throws `WebhookSignatureError` for an invalid signature,
timestamp, or identity, and returns void on success. Configuration errors throw
`Error`.

```ts
import { verifyCloudSignature } from "webhook-safe";

declare const rawBody: Buffer;
declare const signatureHeader: string;
declare const deliverySigningSecret: string;
declare const webhookSafeId: string;
declare const webhookSafeTimestamp: string;

verifyCloudSignature(rawBody, signatureHeader, {
  secret: deliverySigningSecret,
  deliveryId: webhookSafeId,
  timestamp: webhookSafeTimestamp,
});
```

The HTTP adapter must bound the raw body and header sizes, require one
`webhook-safe-id` value and one `webhook-safe-timestamp` value, and pass the
combined `webhook-safe-signature` value unchanged. Preserve the original
`Buffer` before JSON middleware. Duplicate identity or timestamp headers are
rejected when they are joined. Cloud uses one signature header with up to two
`v1` candidates during overlap. The verifier accepts at most three candidates
and 206 characters, which covers up to two configured previous verifier keys.

The signed message is the UTF-8 text `v1\n{timestamp}\n{deliveryId}\n` followed
by the original body bytes. Candidates are lowercase hex HMAC-SHA256 digests in
the form `v1=<digest>`, separated by commas. The identity is the canonical
lowercase Cloud event UUID. The timestamp is canonical Unix seconds. It is
regenerated for each attempt. The identity stays the same across retries and
manual replay. Content-Type, the URL, and other headers are not covered by this
signature.

The default tolerance is 300 seconds in either direction. `toleranceSeconds`
may be from 0 through 300. `now` is a finite, non-negative clock in
milliseconds, mainly for tests. Verification does not make a replayed delivery
new. Deduplicate the verified identity in a shared store, and make downstream
side effects idempotent. A normal replay keeps the identity, so the receiver
still treats it as a duplicate unless the application arranges its own recovery.
See [examples/cloud.ts](../examples/cloud.ts).

For key rotation, deploy the receiver so it accepts the next key first. Cloud
can sign with the current and previous keys for up to 24 hours, then stops using
the old key. Remove previous verifier keys after that overlap and the
in-flight timestamp window. Revoking a key does not retract a request that was
already signed and is still in flight. This library reads secrets from
application configuration. It does not store, generate, or expire them.
`previousSecrets` may be passed on `CloudSignatureOptions`.
