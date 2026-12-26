# API reference

[Documentation home](README.md)

Signatures below match the exports in `src/index.ts`. Behavior is in the
sections linked from [Contents](README.md).

```ts
import type {
  CloudSignatureOptions,
  DiscordSignatureOptions,
  GitHubSignatureOptions,
  GitHubWebhookEvent,
  LemonSqueezySignatureOptions,
  LinearSignatureOptions,
  PaddleSignatureOptions,
  ParseGitHubWebhookOptions,
  ParseShopifyWebhookOptions,
  ParseSlackWebhookOptions,
  ParseStripeWebhookOptions,
  ShopifySignatureOptions,
  ShopifyWebhookEvent,
  SigningSecretRotationOptions,
  SlackSignatureOptions,
  SlackWebhookEvent,
  StandardWebhookSignatureOptions,
  StripeSignatureOptions,
  StripeWebhookEvent,
  WebhookEvent,
  WebhookHandlerOptions,
  WebhookProcessingOutcome,
} from "webhook-safe";

declare function handleWebhook<T>(
  event: T,
  options: WebhookHandlerOptions<T>,
): Promise<"processed" | "duplicate">;

declare function handleWebhookWithOutcome<T>(
  event: T,
  options: WebhookHandlerOptions<T>,
): Promise<WebhookProcessingOutcome>; // "processed" | "already_processed" | "retry"

declare function verifyHmacSignature(
  payload: string | Buffer,
  signature: string,
  secret: string,
  options?: SigningSecretRotationOptions,
): void;

declare function verifyStripeSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: StripeSignatureOptions,
): boolean;

declare function parseStripeWebhook<T = unknown>(
  payload: string | Buffer,
  signatureHeader: string,
  options: ParseStripeWebhookOptions,
): StripeWebhookEvent<T>;

declare function verifyGitHubSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: GitHubSignatureOptions,
): void;

declare function parseGitHubWebhook<T = unknown>(
  payload: string | Buffer,
  signatureHeader: string,
  options: ParseGitHubWebhookOptions,
): GitHubWebhookEvent<T>;

declare function verifyShopifySignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: ShopifySignatureOptions,
): void;

declare function parseShopifyWebhook<T = unknown>(
  payload: string | Buffer,
  signatureHeader: string,
  options: ParseShopifyWebhookOptions,
): ShopifyWebhookEvent<T>;

declare function verifySlackSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: SlackSignatureOptions,
): void;

declare function parseSlackWebhook<T = Record<string, unknown>>(
  payload: string | Buffer,
  signatureHeader: string,
  options: ParseSlackWebhookOptions,
): SlackWebhookEvent<T>;

declare function verifyStandardWebhookSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: StandardWebhookSignatureOptions,
): void;

declare function verifyPaddleSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: PaddleSignatureOptions,
): void;

declare function verifyLemonSqueezySignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: LemonSqueezySignatureOptions,
): void;

declare function verifyLinearSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: LinearSignatureOptions,
): void;

declare function verifyDiscordSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: DiscordSignatureOptions,
): void;

declare function verifyCloudSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: CloudSignatureOptions,
): void;

declare function isWebhookEvent(value: unknown): value is WebhookEvent;
```

`SigningSecretRotationOptions` is `{ previousSecrets?: readonly string[] }`.
Provider option interfaces extend it and add the fields listed in each provider
section. `ParseStripeWebhookOptions` has the same fields as
`StripeSignatureOptions`. `ParseGitHubWebhookOptions` adds `event` and
`deliveryId`. `ParseShopifyWebhookOptions` adds `topic` and `webhookId`.
`ParseSlackWebhookOptions` is `SlackSignatureOptions`.

```ts
import type { IdempotencyStore, PostgresStore, RedisStore } from "webhook-safe";

interface SlackSignatureOptions {
  secret: string;
  timestamp: string;
  toleranceSeconds?: number;
  now?: number;
  previousSecrets?: readonly string[];
}

interface CloudSignatureOptions {
  secret: string;
  deliveryId: string;
  timestamp: string;
  toleranceSeconds?: number;
  now?: number;
  previousSecrets?: readonly string[];
}

type MemoryStoreConstructor = new () => IdempotencyStore;

type RedisStoreConstructor = new (
  client: ConstructorParameters<typeof RedisStore>[0],
  prefix?: string,
  completedTtlMs?: number,
) => IdempotencyStore;

type PostgresStoreConstructor = new (
  client: ConstructorParameters<typeof PostgresStore>[0],
  completedTtlMs?: number,
) => IdempotencyStore;
```

`RedisStore` accepts a `redis` client using `get`, `set`, and `eval`.
`PostgresStore` accepts a `pg` `Pool` or `PoolClient` using `query`.
The package declarations resolve without either client library installed.
`POSTGRES_STORE_SCHEMA` is the exported SQL string.
`WebhookError` and `WebhookSignatureError` are exported classes.
`WebhookSignatureError` extends `WebhookError`. Its default message is
`"Invalid webhook signature"`.

Also exported: `EventStatus` (`"processing" | "completed"`), `IdempotencyClaim`
(`{ token: string }`), and `IdempotencyStore`.
