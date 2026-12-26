# 幂等处理与存储

从 1.1.0 起，`handleWebhookWithOutcome` 区分本次已处理（`processed`）、先前已完成（`already_processed`）以及需要重试（`retry`）。收到 `retry` 时，请根据发送方的重投策略响应。参数与 `handleWebhook` 相同。详见[英文参考](../idempotency.md#distinguish-completed-events-from-retries)。

[中文文档首页](README.md) · [完整英文参考](../idempotency.md)

`handleWebhook` 获取事件处理权，运行处理函数，并记录完成状态。它返回 `"processed"` 或 `"duplicate"`。处理函数抛出错误时会释放处理权，允许后续投递重试；若释放失败，处理权可能持续到租约到期。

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

## 处理租约

默认租约为 5 分钟。处理期间库会尝试续租；续租失败时，调用会拒绝且不会返回 `"processed"`。租约丢失不会取消已开始的工作；下游业务仍需自己的幂等保障。本库不是持久化队列。

## 存储选择

- `MemoryStore`：本地开发、测试和单进程示例，完成记录随对象消失。
- `RedisStore`：跨实例共享；完成记录默认保留 24 小时。
- `PostgresStore`：跨实例共享；完成记录默认保留 24 小时。

```ts
import { createClient } from "redis";
import { RedisStore } from "webhook-safe";

const client = createClient({ url: process.env.REDIS_URL });
await client.connect();

const store = new RedisStore(client, "webhook-safe:", 24 * 60 * 60 * 1000);
```

```ts
import { Pool } from "pg";
import { POSTGRES_STORE_SCHEMA, PostgresStore } from "webhook-safe";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
await pool.query(POSTGRES_STORE_SCHEMA);

const store = new PostgresStore(pool, 24 * 60 * 60 * 1000);
```

自 0.8.1 起，内置存储在无法确认有效处理权或写入完成记录失败时会拒绝，而不是报告处理成功。失败前业务操作可能已产生副作用；应用需根据业务状态协调恢复。完整存储契约、数据库结构、续租和完成语义见[英文参考](../idempotency.md)。
