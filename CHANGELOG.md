# Changelog

## Unreleased

## 1.1.0 — 2026-12-26

- Add `handleWebhookWithOutcome` to distinguish completed work from a delivery
  that should retry. Existing `handleWebhook` return values are preserved.
- Add a runnable npm README demo and link to the live translated starter guides.
- Add a tested Stripe and Express receiver that acknowledges events after a
  durable, deduplicated PostgreSQL inbox insert.

## 1.0.0 — 2026-12-10

### Stable API

- Stabilize the documented package-root API for webhook verification, event
  parsing, and idempotent processing.
- Declare Node.js 22 as the minimum for the ESM package. CI covers Node.js 22,
  24 and 26.

### Fixed

- Allow strict TypeScript consumers to import the package without installing
  the optional Redis and PostgreSQL clients. The store constructors still accept
  their respective driver clients.

### Documentation

- Add the [upgrade guide from v0.11.5](docs/upgrade-to-1.md).

## 0.11.5 — 2026-12-10

### Documentation

- Add Spanish and German starter guides and link them from the documentation index
  and the npm README’s Documentation languages section.

## 0.11.4 — 2026-12-07

### Documentation

- Move translated documentation links into a dedicated Documentation languages
  section, keeping the introductory navigation focused on the library.

## 0.11.3 — 2026-12-07

### Documentation

- Label the Simplified Chinese documentation link in the npm README in both
  Chinese and English for easier recognition.
- Add a runnable local first-use example to the English and Simplified Chinese
  quick starts, showing successful processing and duplicate detection without a
  provider account or external service. Fix the repository's basic example.

## 0.11.2 — 2026-12-05

### Documentation

- Add a Simplified Chinese starter documentation set, covering installation, providers, frameworks, security and idempotency with English reference links and unchanged code examples. Link it from the npm README; use the live NestJS guide URL.
- Test Node.js 22, 24 and 26 LTS in CI, including isolated Redis/PostgreSQL
  integrations, build and package checks. Document the compatibility matrix.
- Add a tested NestJS 11 Express receiver example with bounded raw-body
  parsing, verification before JSON decoding, and retry deduplication.
  Framework dependencies are development-only; no runtime API changes.

## 0.11.1 — 2026-12-03

### Documentation

- Add a tested Fastify 5 integration example with an encapsulated raw-body
  parser, signature verification, bounded requests and retry deduplication.
  Fastify is used only for development tests; no new runtime dependency.
- Add a tested Node.js Hono 4 integration example with bounded stream reading,
  raw signature verification and retry deduplication. Hono is dev-only.
- Organize the complete library reference into linked provider, framework, API,
  and reliability guides in `docs/`, retaining the full README until the
  corresponding website documentation is live and verified.
- After verifying the deployed website reference, streamline the npm README
  with direct guide links and a GitHub fallback. Retain the quick start and
  provider/framework headings; no runtime changes.

## 0.11.0 — 2026-12-03

### Added

- Add `verifyLinearSignature` and `LinearSignatureOptions` with raw-byte
  verification, authenticated millisecond timestamp validation, and signing
  secret rotation. Add tests for verification and application idempotency.
- Add `verifyDiscordSignature` and `DiscordSignatureOptions` for HTTP
  interactions and webhook events, using Ed25519 and a signed timestamp
  freshness window. No dependencies added.

### Documentation

- Document Clerk and Resend integration using the existing Standard Webhooks
  verifier, with a tested shared receiver example and scoped message IDs.

## 0.10.1 — 2026-12-03

### Documentation

- Correct release-status wording for the Standard Webhooks, Paddle Billing,
  Lemon Squeezy and Cloud signature verifiers. No runtime changes.

## 0.10.0 — 2026-11-24

### Added

- `verifyStandardWebhookSignature` and `StandardWebhookSignatureOptions` for
  Standard Webhooks v1 signatures: HMAC-SHA256 over `id.timestamp.rawBody`,
  `whsec_` base64 secrets, a default 300-second tolerance, and space-separated
  signatures. `svix-id`, `svix-timestamp` and `svix-signature` use the same values.
- `verifyPaddleSignature` and `PaddleSignatureOptions` for Paddle Billing
  `Paddle-Signature` headers (`ts` and one or more `h1` values), HMAC-SHA256, and
  a default five-second replay window in both directions.
- `verifyLemonSqueezySignature` and `LemonSqueezySignatureOptions` for Lemon
  Squeezy `X-Signature` lowercase hex HMAC-SHA256 digests of the raw body.
- Timing-safe comparison, raw `Buffer` or string bodies, and the existing
  `previousSecrets` overlap of up to two keys for all three verifiers.

### Documentation

- README usage, API and security sections for the three verifiers, including raw
  body handling. Package description and keywords list them. Package version is
  0.10.0 in package.json and both root version fields in package-lock.json.
- Reorganize the README into a quick start, one section per provider, and a
  shorter API reference. No runtime change.

Published on 2026-12-03. Stripe, GitHub, Shopify, Slack and generic HMAC
verification are unchanged.

## 0.9.0 — 2026-11-18

### Added

- Dependency-free verifyCloudSignature and CloudSignatureOptions exports for
  exact-byte Cloud destination signatures, canonical event identity, bounded
  multi-signature/key overlap, constant-time digest comparison and timestamp
  checks (default and maximum tolerance: 300 seconds).
- A tested Cloud receiver example authenticating before business work and
  deduplicating retries by stable Cloud identity.
- Shared Cloud/library binary signature vectors and malformed-header,
  tampering, clock-boundary, rotation and duplicate-identity tests.

Published on 2026-11-18. Cloud implementation, deployment and endpoint
configuration remain separate; 0.8.1 does not expose this API.

## 0.8.1 — 2026-11-18

### Fixed

- Reject unacknowledged completion in RedisStore and PostgresStore instead of
  allowing handleWebhook to report processed after its claim expired or changed
  owners. Keep the Promise<void> store interface and use WebhookError on failure.
- Apply the same active-lease check in MemoryStore, including expiry without
  takeover. Preserve owner-safe cleanup, heartbeat shutdown and original errors.
- Test expiry, takeover, repeated completion and cleanup failures, including real
  isolated Redis/PostgreSQL completion races in CI.

### Documentation

- Explain completion acknowledgement for custom stores and the risk of repeated
  side effects after a handler succeeds but recording completion fails.
- Update signing-secret rotation guidance to match the published 0.8.0 package.

Release preparation only: publication requires owner approval and the matching
v0.8.1 tag. This change does not update Cloud's installed dependency.

## 0.8.0 — 2026-10-21

### Added

- Optional signing-secret rotation for generic HMAC, Stripe, GitHub, Shopify and
  Slack verification and provider event parsers. Keep the existing current secret
  and accept up to two explicitly configured previous secrets during overlap.
- Reject oversized, empty, duplicate or malformed previous-secret configuration
  with a fixed error. Evaluate every configured key without returning its index.
- Preserve exact bytes, provider timestamp/signature checks, parser identity and
  existing single-secret calls. Rotation does not extend replay tolerance.
- Add usage/example guidance and all-provider overlap/removal/tamper/parser and
  duplicate-identity regression coverage.

The application removes previous secrets after its overlap window. This package
adds no secret storage, automatic expiration or provider-side key rotation.
Publication requires owner approval and the matching v0.8.0 tag. Cloud management
and encrypted secret storage remain a separate future feature.

## 0.7.4 — 2026-10-21

### Fixed

- Release processing claims when application handlers throw synchronously.
- Drain active lease renewals before completion/release; reject lost ownership
  rather than allowing a late handler completion. Preserve processing and release
  failures together as an AggregateError with the original failure as its cause.
- Preserve original Buffer bytes in generic, GitHub and Stripe signature checks.
- Reject malformed/ambiguous Stripe timestamps, non-finite clocks, empty signing
  secrets and malformed signature lengths; retain multiple-v1 support.
- Require canonical SHA-256 Base64 signatures for Shopify instead of accepting
  decorated headers through Node's permissive Base64 decoder.

Publication requires the matching v0.7.4 tag and owner approval. Cloud adoption is
separate; this release does not change hosted ingestion, delivery or retention.

## 0.7.3 — 2026-10-18

### Documentation

- Link to Webhook Safe Cloud from the README introduction so npm readers can
  find the hosted service at https://www.webhook-safe.com.
- No runtime API or dependency changes.

## 0.7.2 — 2026-10-18

### Documentation and discovery

- Shorten Slack usage documentation to match the other provider sections; move
  setup/troubleshooting to a focused example guide and remove obsolete version/install copy.
- Add provider navigation, Slack API reference entries and a clear library/Cloud distinction.
- Improve npm description and relevant keywords; use a public HTTPS repository URL.
- Prepare package and lockfile version 0.7.2; no runtime API or dependency changes.

Publication is pending the matching v0.7.2 release tag; merging this preparation
alone does not publish the package.


## 0.7.1 — 2026-10-18

### Documentation

- Align the Slack guide with the existing provider usage, signature-verification
  and event-parsing sections. Add HTTP setup, the Socket Mode requirement,
  mention testing, retry troubleshooting and the separate Cloud guide.

## 0.7.0 — 2026-10-17

### Added

- Slack v0 request signature verification using original body bytes, strict
  signature/timestamp headers and a maximum five-minute timestamp window.
- Signed Slack Events API callback parsing and URL-verification challenge results.
- Durable-queue acceptance example and retry/idempotency guidance.

This release adds the Slack helpers. Cloud support is implemented and released
separately. Publication is performed by GitHub Actions when the matching v0.7.0
tag is pushed; merging the version update alone does not publish the package.

Historical package versions are available on the
[npm versions page](https://www.npmjs.com/package/webhook-safe?activeTab=versions).
