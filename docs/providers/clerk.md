# Clerk

[Documentation home](../README.md)

[Clerk webhooks](https://clerk.com/docs/guides/development/webhooks/overview)
use Svix signing headers. With webhook-safe 0.10.0 or later, pass the original
body and the `svix-id`, `svix-timestamp`, and `svix-signature` headers to
`verifyStandardWebhookSignature`, using your Clerk webhook signing secret.
Unlike a user ID, the authenticated message ID identifies a particular message.
Use a provider- and endpoint-scoped message ID to deduplicate delivery retries.
See [the shared receiver example](../../examples/svix-providers.ts).
