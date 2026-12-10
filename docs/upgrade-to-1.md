# Upgrade to Webhook Safe 1.0

[Documentation home](README.md) · [API reference](api.md)

This guide covers the upgrade from v0.11.5. Run the install command once npm lists v1.0.0.

## Check your project

- The package requires Node.js 22 or later. Use the latest patch of Node.js 22, 24 or 26, the lines covered by CI, including Redis and PostgreSQL integrations.
- Import the library from the package root with ESM `import`. In a TypeScript Node.js project, use ESM source files (for example, `.mts` or `.ts` in a package with `"type": "module"`) and NodeNext module resolution. The package exports ESM and TypeScript declarations.
- Keep the client dependency for the store your application uses. `RedisStore` uses `redis`. `PostgresStore` uses `pg`, with `@types/pg` in TypeScript projects. `MemoryStore` runs without either database client.

## Update the package

```bash
npm install webhook-safe@1.0.0
```

Existing v0.11.5 ESM imports, verifier and parser calls, and store configuration can stay as they are. Strict TypeScript projects using `MemoryStore` can compile without either database client. The Redis and PostgreSQL store constructors still accept their respective clients.

## Verify the upgrade

1. Run your project's type checker and tests.
2. Run the [quick-start demo](quickstart.md) in a Node.js project. Expect one handler invocation, then `processed` and `duplicate`.
3. Exercise your webhook route with a provider test event or a local fixture. Verify that the handler receives authenticated events, that a repeat delivery uses the same [idempotency key](idempotency.md), and that your application handles store errors as expected.

The [provider reference](providers/README.md) documents verification options and the [framework guides](frameworks/README.md) show how to read the original request body.
