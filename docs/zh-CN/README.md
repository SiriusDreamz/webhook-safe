# Webhook Safe 中文文档（简体）

[English reference](../README.md) · [npm 软件包](https://www.npmjs.com/package/webhook-safe)

`webhook-safe` 是面向 Node.js 和 TypeScript 的开源 Webhook 签名验证与幂等处理库。它能够验证原始请求的签名，并协助应用协调重复事件处理，不依赖特定 Web 框架。

- [快速开始](quickstart.md)：安装与运行第一个示例。
- [提供方集成](providers.md)：Stripe、GitHub、Shopify、Slack 等。
- [框架集成](frameworks.md)：Express、Next.js、Fastify、Hono、NestJS。
- [幂等处理与存储](idempotency.md)：处理租约、重试与共享存储。
- [安全指南](security.md)：签名、时间戳和密钥安全。
- [完整 API 参考（英文）](../api.md)
- [签名密钥轮换（英文）](../signing-secret-rotation.md)
- [Cloud 投递签名（英文）](../cloud-delivery-verification.md)

当前中文文档为入门及关键概念指南；完整英文参考仍是最新 API、参数及边界行为的依据。代码、标识符、请求头和版本号保持原样。

本库免费开源，在你自己的应用中运行。若希望使用托管接收、转发、重试和事件查看，可了解独立的 [Webhook Safe Cloud](https://www.webhook-safe.com/zh) 服务；Cloud 与本库的支持范围及 API 并不相同。
