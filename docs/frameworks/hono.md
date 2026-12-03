# Hono

[Documentation home](../README.md)

The tested [Hono 4 receiver example](https://github.com/SiriusDreamz/webhook-safe/blob/master/examples/hono.ts)
targets Node.js, checks `X-Signature` against raw request bytes, limits the
body to 256 KiB, validates the JSON event after authentication, and uses
`handleWebhook` for retry deduplication. Copy the example and replace its
`../src/index.js` import with `webhook-safe`. Install Hono in your application;
it is a development-only dependency in this repository. Do not run body-parsing
middleware before the webhook handler. Use a shared durable store in production
and adapt the signature header and acknowledgement contract for your provider.
