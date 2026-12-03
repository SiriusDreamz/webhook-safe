# GitHub

[Documentation home](../README.md)

GitHub signs the raw body with HMAC-SHA256. Pass `X-Hub-Signature-256`,
`X-GitHub-Event`, and `X-GitHub-Delivery`.

```ts
import { handleWebhook, parseGitHubWebhook, type IdempotencyStore } from "webhook-safe";

declare const rawBody: Buffer;
declare const signatureHeader: string;
declare const githubEventHeader: string;
declare const githubDeliveryHeader: string;
declare const store: IdempotencyStore;

const event = parseGitHubWebhook(rawBody, signatureHeader, {
  secret: process.env.GITHUB_WEBHOOK_SECRET!,
  event: githubEventHeader,
  deliveryId: githubDeliveryHeader,
});

const result = await handleWebhook(event, {
  store,
  getKey: (value) => value.deliveryId,
  handler: async (value) => {
    console.log(value.event);
  },
});
```

```ts
interface GitHubWebhookEvent<T = unknown> {
  deliveryId: string;
  event: string;
  payload: T;
}
```

`verifyGitHubSignature` requires a `sha256=` prefix. A missing prefix throws
`Error`. A digest mismatch throws `WebhookSignatureError`. `T` is an assertion.
The parser checks that the JSON value is an object, not the fields inside it.
Use `X-GitHub-Delivery` as the idempotency key.
