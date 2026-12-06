# 快速开始

[中文文档首页](README.md) · [完整英文指南](../quickstart.md)

安装软件包，读取原始请求字节，验证签名，再将已验证的事件交给 `handleWebhook`。CI 覆盖 Node.js 22、24 和 26 LTS，请使用所在版本线的最新补丁版本。

## 安装

```bash
npm install webhook-safe
```

`MemoryStore` 不需要其他软件包。若使用 Redis 或 PostgreSQL，请分别安装对应驱动：

```bash
npm install redis
```

```bash
npm install pg
```

`redis` 和 `pg` 是可选的 peer dependencies，仅供对应存储使用。

## 两分钟本地体验

在已安装 `webhook-safe` 的目录中创建 `demo.mjs`。示例使用本地模拟事件和演示密钥，不需要提供方账户、服务器、数据库或外部请求。

```js
import { createHmac } from "node:crypto";
import { handleWebhook, MemoryStore, verifyHmacSignature } from "webhook-safe";

const secret = "local-demo-secret";
const rawBody = Buffer.from(JSON.stringify({ id: "demo-1", type: "demo.created" }));
const signature = createHmac("sha256", secret).update(rawBody).digest("hex");
verifyHmacSignature(rawBody, signature, secret);
const event = JSON.parse(rawBody.toString("utf8"));

const options = {
  store: new MemoryStore(),
  getKey: (value) => value.id,
  handler: async (value) => console.log("Handling:", value.type),
};

console.log(await handleWebhook(event, options));
console.log(await handleWebhook(event, options));
```

运行 `node demo.mjs`，预期输出如下：

```text
Handling: demo.created
processed
duplicate
```

真实提供方会生成签名，请勿在生产环境使用演示密钥。接入应用时请参考[提供方集成](providers.md)和[框架集成](frameworks.md)，多实例应使用共享存储。

签名或时间戳无效时，验证函数通常抛出 `WebhookSignatureError`；`verifyStripeSignature` 则返回 `false`。无效配置会抛出 `Error`；解析辅助函数会在签名、JSON 或事件外层结构不合法时抛出 `Error`。

## Node.js

```ts
import { handleWebhook, MemoryStore, verifyHmacSignature } from "webhook-safe";

const store = new MemoryStore();

async function receive(rawBody: Buffer, signatureHeader: string) {
  verifyHmacSignature(rawBody, signatureHeader, process.env.WEBHOOK_SECRET!);
  const event = JSON.parse(rawBody.toString("utf8")) as {
    id: string;
    type: string;
    payload: unknown;
  };

  return handleWebhook(event, {
    store,
    getKey: (value) => value.id,
    handler: async (value) => {
      console.log(value.type);
    },
  });
}
```

该函数返回 `"processed"` 或 `"duplicate"`。示例使用通用 HMAC 和内存存储，适用于本地开发。生产环境应验证已认证事件的业务字段，多个实例应使用共享存储，并确保下游副作用可幂等执行。

签名必须针对原始请求字节进行验证，不能将已解析的 JSON 重新序列化后再验证。

继续阅读：[提供方集成](providers.md)、[框架集成](frameworks.md)、[幂等处理](idempotency.md)。
