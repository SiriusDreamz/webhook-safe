# Discord

[Documentation home](../README.md)

This example requires version 0.11.0 or later. Discord HTTP interactions and
[webhook events](https://docs.discord.com/developers/events/webhook-events)
use Ed25519 signatures, not a shared HMAC secret. Set the application public
key from the Discord Developer Portal in your server configuration. Pass the
original `X-Signature-Ed25519` and `X-Signature-Timestamp` values and raw body.

```ts
import { verifyDiscordSignature } from "webhook-safe";

declare const body: Buffer;
declare const headers: Headers;
verifyDiscordSignature(body, headers.get("x-signature-ed25519") ?? "", {
  publicKey: process.env.DISCORD_PUBLIC_KEY!,
  timestamp: headers.get("x-signature-timestamp") ?? "",
});
```

The verifier requires a 32-byte hex public key and 64-byte hex signature.
It also checks an integer Unix-second timestamp against a configurable
freshness window (default 300 seconds, a library policy). `now` is milliseconds.
Reject invalid signatures with HTTP 401 before parsing. After verification,
validate the relevant payload: interaction PING (`type: 1`) requires a PONG
response (`type: 1`); Webhook Events PING (`type: 0`) requires HTTP 204 with no
body. These are separate endpoint protocols. For interactions, use the
authenticated interaction ID, scoped to the application, as an idempotency
key. This helper does not dispatch events or generate Discord responses.
See [Discord interactions](https://docs.discord.com/developers/interactions/overview).
