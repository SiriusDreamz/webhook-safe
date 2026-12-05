# 框架集成

[中文文档首页](README.md) · [完整英文参考](../frameworks/README.md)

本库不依赖任何 Web 框架。根据实际使用的框架选择相应的原始请求体读取方式，并在 JSON 解码和业务处理前进行签名验证。

| 框架 | 示例 |
| --- | --- |
| Express | [原始请求体接收示例](../frameworks/express.md) |
| Next.js | [路由处理示例](../frameworks/nextjs.md) |
| Fastify 5 | [独立原始请求体解析器示例](../frameworks/fastify.md) |
| Hono 4 | [有大小限制的请求体读取示例](../frameworks/hono.md) |
| NestJS 11 | [Express 适配器示例](../frameworks/nestjs.md) |

框架示例的依赖仅用于相关应用及本仓库的开发测试，并不会作为本库的运行时依赖安装。
