# Security

[Documentation home](README.md)

Verify the signature before parsing or doing business work. Pass the original
body bytes. All signature helpers take `string | Buffer`. Decoding those bytes
and encoding them again can change the signed content. Parsers verify before
they decode JSON. They do not validate provider-specific fields beyond the
envelopes described above.

HMAC digest comparison uses `crypto.timingSafeEqual` after a length check. Discord
uses Node.js Ed25519 verification instead. A short or
malformed header is rejected before that call. Every configured secret and every
well-formed candidate signature is compared. The boolean result does not reveal
which one matched.

Stripe timestamps are unambiguous non-negative decimal integers. Duplicate `t`
fields, fractions, exponents, signs, and a digest that is not 64 hex characters
are rejected. `now` must be finite and greater than or equal to 0. The signing
secret must be nonempty. Standard Webhooks timestamps use that same decimal
form, and the tolerance is applied to whole seconds. Paddle's `ts` uses that
form too. Its default tolerance is five seconds, measured in milliseconds, in
both directions. A Standard Webhooks secret must be canonical base64, with or
without one `whsec_` prefix. Lemon Squeezy accepts a 64-character lowercase hex
digest and has no timestamp check. Shopify accepts canonical Base64 for the
32-byte digest, including the final `=`.

Do not log signing secrets or send them to a browser. Adding `previousSecrets`
does not widen a provider's timestamp window.
