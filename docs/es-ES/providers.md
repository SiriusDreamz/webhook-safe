# Integraciones con proveedores

[Guías en español](README.md) · [Referencia completa en inglés](../providers/README.md)

Los verificadores de la biblioteca aceptan `string | Buffer`. Pasa el `Buffer` original que entrega el servidor HTTP y verifica la firma antes de interpretar el JSON. Cada guía en inglés explica las cabeceras, las claves, las versiones compatibles y, cuando corresponde, las reglas de tiempo y el identificador de entrega.

- [Generic HMAC](../providers/generic-hmac.md)
- [Stripe](../providers/stripe.md)
- [GitHub](../providers/github.md)
- [Shopify](../providers/shopify.md)
- [Slack Events API](../providers/slack-events-api.md)
- [Standard Webhooks](../providers/standard-webhooks.md)
- [Clerk](../providers/clerk.md)
- [Resend](../providers/resend.md)
- [Linear](../providers/linear.md)
- [Discord](../providers/discord.md)
- [Paddle Billing](../providers/paddle-billing.md)
- [Lemon Squeezy](../providers/lemon-squeezy.md)

Para una transición entre claves, consulta la [rotación de claves de firma (en inglés)](../signing-secret-rotation.md). Esta lista corresponde a la biblioteca. Cloud publica su propia [documentación](https://www.webhook-safe.com/docs).
