# Webhook Safe 1.0 readiness

This audit uses v0.11.5 as the compatibility baseline. The proposed 1.x contract is the documented API exposed by the package root, including runtime exports and TypeScript types. See the [API reference](docs/api.md) and [package entry point](src/index.ts).

| Area | Current behavior to review for 1.0 |
| --- | --- |
| Packaging | The package root has an ESM import and a TypeScript declaration entry. CI covers Node.js 22, 24 and 26. The package has no `engines.node` field. Keep ESM as the supported entry point and settle the minimum Node.js version before release. |
| Signatures and parsers | Verifiers take the original body bytes. `verifyStripeSignature` returns `false` for an invalid signature with valid configuration. Other verifiers typically throw `WebhookSignatureError` for invalid signatures. Parsers authenticate before decoding JSON. Preserve these conventions and document provider-specific options. |
| Idempotency | `handleWebhook` returns `processed` after completion is recorded and `duplicate` for a key already claimed or completed. Handler errors permit retries when claim cleanup succeeds. Lease loss can leave work running, so downstream effects need their own idempotency. |
| Stores | `MemoryStore` is process-local. `RedisStore` and `PostgresStore` coordinate claims across instances. Existing isolated integration tests cover claim ownership, expiry, renewal and completion races for both stores. |
| TypeScript and optional peers | The JavaScript quick start runs without either database client. The root declaration graph references `redis` and `pg` through the public store constructors. Strict TypeScript consumers using only `MemoryStore` need those declarations today. |

## Release gates

- [ ] Resolve the optional-peer declaration issue and make strict type checking pass in a fresh `MemoryStore` consumer with only the package and Node.js types. Keep real Redis and PostgreSQL constructor calls type-safe.
- [ ] Review the supported Node.js and ESM policy and align the compatibility documentation and package metadata where needed.
- [ ] Run the tarball check and existing CI matrix on the release commit. The tarball check runs the documented demo with only the library installed, then compiles a strict TypeScript consumer with both database clients.
- [ ] Write the v0.11.5 upgrade guide and update affected reference and starter guides.
- [ ] After approval, publish `1.0.0` directly, verify the default npm install, and synchronize the public documentation snapshot.
