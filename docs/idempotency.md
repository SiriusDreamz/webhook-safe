# Idempotency

[Documentation home](README.md)

`handleWebhook` claims an event, runs the handler, and marks it completed.

```ts
import { handleWebhook, type IdempotencyStore, type WebhookEvent } from "webhook-safe";

declare const store: IdempotencyStore;
declare const event: WebhookEvent;

const result = await handleWebhook(event, {
  store,
  getKey: (value) => value.id,
  handler: async () => {
    // Process the event.
  },
  leaseMs: 5 * 60 * 1000,
});
```

```ts
import type { IdempotencyStore } from "webhook-safe";

interface WebhookHandlerOptions<T> {
  store: IdempotencyStore;
  getKey: (event: T) => string;
  handler: (event: T) => Promise<void>;
  leaseMs?: number;
}
```

The return type is `Promise<"processed" | "duplicate">`. A new claim is
processed once. A key that is already claimed or completed returns `"duplicate"`.
If the handler throws, the claim is released so a later delivery can retry.

## Distinguish completed events from retries

From 1.1.0, use `handleWebhookWithOutcome(event, options)` when the response
depends on whether the work finished. It accepts the same options.

| Outcome | Meaning |
| --- | --- |
| `processed` | This call ran the handler and the store acknowledged completion. |
| `already_processed` | The claim was declined and a subsequent store read observed completion. |
| `retry` | The claim was declined and completion could not be confirmed. Ask the sender to retry according to its delivery policy. |

The status read runs only on a declined claim. If the record disappears
between claim and read, the result stays `retry`. Handler and store failures
reject the promise. Keep the event key stable across retries and use a shared
store across processes. For quick acknowledgement after durable acceptance,
see the [PostgreSQL inbox pattern](stripe-postgres-inbox.md).

```text
webhook received -> claim -> handler -> completed
webhook received -> already claimed or completed -> "duplicate"
webhook received -> claim -> handler throws -> release -> provider can retry
```

`isWebhookEvent` checks the generic shape used with a handler you parse yourself:

```ts
interface WebhookEvent {
  id: string;
  type: string;
  payload: unknown;
}
```

`id` and `type` must be strings, and `payload` must be present. The helper does
not require those strings to be nonempty.

## Leases and retries

The default `leaseMs` is 300000 (5 minutes). It must be a finite number greater
than 0. While the handler is running, the library renews the claim. Renewal
succeeds only for the current owner. If renewal fails, `handleWebhook` rejects
and does not report `"processed"`.

A worker that disappears without completing or releasing the claim can be
retried after the lease expires. A synchronous throw and a rejected handler
promise both release the claim. An in-flight renewal settles before completion
or release. If processing and release both fail, an `AggregateError` contains
both failures and sets the processing failure as `cause`. A failed release can
leave the claim held until expiry. Bound store operations with timeouts in your
application.

Lease loss does not cancel work the handler has already started, and a late
handler does not mark the event completed through that call. Downstream side
effects still need their own idempotency. This library does not provide a
durable queue.

For more than one application instance, use `RedisStore` or `PostgresStore`.
Verify the signature before `handleWebhook`. Keep the idempotency key stable
across the keys in a rotation overlap. The provider sections name the id to use.

## MemoryStore

```ts
import { MemoryStore } from "webhook-safe";

const store = new MemoryStore();
```

Completed keys stay in the `MemoryStore` instance until that object is
discarded. Use it for development, tests, examples, and a single process.

## RedisStore

```ts
import { createClient } from "redis";
import { RedisStore } from "webhook-safe";

const client = createClient({ url: process.env.REDIS_URL });
await client.connect();

const store = new RedisStore(client, "webhook-safe:", 24 * 60 * 60 * 1000);
```

Arguments are the Redis client, the key prefix, and the completed-event
retention in milliseconds. The prefix defaults to `"webhook-safe:"`. Retention
defaults to 86400000 milliseconds (24 hours). Passing
`7 * 24 * 60 * 60 * 1000` keeps completed keys for 7 days. That value is an
argument, not a second default.

Processing claims use Redis expiration. Claim, renew, release, and complete use
atomic commands and ownership-checked Lua scripts. The integration tests call a
Redis server when `REDIS_URL` is set.

## PostgresStore

```ts
import { Pool } from "pg";
import { POSTGRES_STORE_SCHEMA, PostgresStore } from "webhook-safe";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
await pool.query(POSTGRES_STORE_SCHEMA);

const store = new PostgresStore(pool, 24 * 60 * 60 * 1000);
```

`POSTGRES_STORE_SCHEMA` is:

```sql
CREATE TABLE IF NOT EXISTS webhook_safe_events (
  key TEXT PRIMARY KEY,
  token TEXT NOT NULL,
  status TEXT NOT NULL CHECK (
    status IN ('processing', 'completed')
  ),
  expires_at TIMESTAMPTZ NOT NULL
);
```

The constructor takes a `pg` client or pool and the completed-event retention in
milliseconds. The default retention is 86400000 milliseconds (24 hours). Claim,
renew, release, and complete use `INSERT ... ON CONFLICT` and ownership-checked
`UPDATE` and `DELETE`. An expired row does not have to be deleted before its key
can be claimed again. The integration tests call PostgreSQL when `POSTGRES_URL`
is set.

## Custom stores

```ts
import type {
  EventStatus,
  IdempotencyClaim,
  IdempotencyStore,
} from "webhook-safe";

class CustomStore implements IdempotencyStore {
  async get(_key: string): Promise<EventStatus | null> {
    return null;
  }

  async claim(_key: string, _leaseMs: number): Promise<IdempotencyClaim | null> {
    return null;
  }

  async renew(
    _key: string,
    _claim: IdempotencyClaim,
    _leaseMs: number,
  ): Promise<boolean> {
    return false;
  }

  async release(_key: string, _claim: IdempotencyClaim): Promise<void> {}

  async setCompleted(_key: string, _claim: IdempotencyClaim): Promise<void> {}
}
```

Use atomic ownership checks where the datastore supports them. `setCompleted`
resolves only after recording completion for an unexpired claim owned by that
token. Reject when the claim is missing, expired, or owned by someone else, and
on a store error. `handleWebhook` cannot see a store that skips the write and
still resolves.

## Completion acknowledgement (0.8.1+)

Since 0.8.1, `MemoryStore`, `RedisStore`, and `PostgresStore` reject
`setCompleted` with `WebhookError` when the processing claim is missing,
expired, already completed, or owned by another worker. `handleWebhook`
propagates that failure instead of returning `"processed"`. Cleanup checks
ownership and does not release a replacement worker's claim. Store and network
errors also propagate. A failed write can have an uncertain outcome.

The handler may already have performed its side effects. This error does not
roll those effects back. Do not turn it into a success response without
reviewing them. This behavior is not part of 0.8.0.
