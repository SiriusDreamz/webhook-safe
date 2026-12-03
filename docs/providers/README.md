# Providers

[Documentation home](../README.md)

Every helper accepts `string | Buffer`. Pass the original `Buffer` from the HTTP
adapter. Parsing JSON and serializing it again can change the bytes that were
signed.

`previousSecrets` on the option types is documented in
[Signing-secret rotation](../signing-secret-rotation.md).

- [Generic HMAC](generic-hmac.md)
- [Stripe](stripe.md)
- [GitHub](github.md)
- [Shopify](shopify.md)
- [Slack Events API](slack-events-api.md)
- [Standard Webhooks](standard-webhooks.md)
- [Clerk](clerk.md)
- [Resend](resend.md)
- [Linear](linear.md)
- [Discord](discord.md)
- [Paddle Billing](paddle-billing.md)
- [Lemon Squeezy](lemon-squeezy.md)
