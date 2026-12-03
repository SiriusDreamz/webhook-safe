# Resend

[Documentation home](../README.md)

[Resend webhooks](https://resend.com/docs/webhooks/verify-webhooks-requests)
also use Svix signing headers. The same Standard Webhooks verifier works with
your Resend webhook signing secret (not your Resend API key). For example:

```ts
import { verifyStandardWebhookSignature } from "webhook-safe";

declare const body: Buffer;
declare const headers: Headers;
verifyStandardWebhookSignature(body, headers.get("svix-signature") ?? "", {
  secret: process.env.RESEND_WEBHOOK_SECRET!,
  id: headers.get("svix-id") ?? "",
  timestamp: headers.get("svix-timestamp") ?? "",
});
```

Use the authenticated message ID, scoped to the endpoint, for retry
deduplication; multiple events can refer to the same email. Validate the
verified JSON before acting on it. See [the shared receiver example](../../examples/svix-providers.ts).
