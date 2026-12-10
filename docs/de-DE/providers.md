# Anbieterintegrationen

[Deutsche Leitfäden](README.md) · [Vollständige englische Referenz](../providers/README.md)

Die Prüffunktionen der Bibliothek akzeptieren `string | Buffer`. Übergib den unveränderten `Buffer` des HTTP-Servers und prüfe die Signatur, bevor du das JSON einliest. Die englischen Leitfäden beschreiben Header, Schlüssel, unterstützte Versionen und, soweit relevant, Zeitregeln und Zustell-IDs.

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

Beim Schlüsselwechsel hilft der [englische Leitfaden zum Wechsel von Signaturschlüsseln](../signing-secret-rotation.md). Diese Liste gilt für die Bibliothek. Für Cloud gibt es eine eigene [Dokumentation](https://www.webhook-safe.com/docs).
