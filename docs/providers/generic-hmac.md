# Generic HMAC

[Documentation home](../README.md)

```ts
import { verifyHmacSignature } from "webhook-safe";

declare const rawBody: Buffer;
declare const signatureHeader: string;
declare const secret: string;
declare const previousSecrets: readonly string[];

verifyHmacSignature(rawBody, signatureHeader, secret, {
  previousSecrets,
});
```

`signatureHeader` is a hex digest or `sha256=` plus that digest. A mismatch
throws `WebhookSignatureError`. There is no timestamp in this verifier.
