# 提供方集成

[中文文档首页](README.md) · [完整英文参考](../providers/README.md)

以下是本库的集成索引，**不是 Cloud 支持范围**。所有示例须使用原始请求字节，先验证签名，再执行业务逻辑。完整英文指南包含参数、版本要求与错误行为。

## Generic HMAC

使用发送方的 HMAC 摘要及共享密钥。该验证器本身不校验时间戳。

[完整 Generic HMAC 指南（英文）](../providers/generic-hmac.md)

## Stripe

使用 Stripe-Signature 请求头；默认时间容差为 300 秒。使用已验证事件的 id 作为幂等键。

[完整 Stripe 指南（英文）](../providers/stripe.md)

## GitHub

传入 X-Hub-Signature-256、X-GitHub-Event 和 X-GitHub-Delivery；应结合应用自身的安全与幂等策略。

[完整 GitHub 指南（英文）](../providers/github.md)

## Shopify

使用 X-Shopify-Hmac-Sha256 对原始字节进行验证，并传入主题和 Webhook ID。

[完整 Shopify 指南（英文）](../providers/shopify.md)

## Slack Events API

使用 X-Slack-Signature 与 X-Slack-Request-Timestamp。HTTP 回调应区分 URL 验证和事件回调，及时完成确认。

[完整 Slack Events API 指南（英文）](../providers/slack-events-api.md)

## Standard Webhooks

0.10.0 起支持 v1 签名；使用完整的一组 Standard Webhooks 或 Svix 请求头，不混用。

[完整 Standard Webhooks 指南（英文）](../providers/standard-webhooks.md)

## Clerk

0.10.0 起使用相同的 Standard Webhooks 验证器配合 Clerk 的 Webhook 签名密钥。

[完整 Clerk 指南（英文）](../providers/clerk.md)

## Resend

使用 Svix 请求头与 Resend Webhook 签名密钥，而非 API 密钥。

[完整 Resend 指南（英文）](../providers/resend.md)

## Linear

0.11.0 起支持原始请求签名及已认证的毫秒时间戳，默认双向 60 秒容差。

[完整 Linear 指南（英文）](../providers/linear.md)

## Discord

0.11.0 起支持 Ed25519 签名验证，使用应用公钥而非共享 HMAC 密钥。

[完整 Discord 指南（英文）](../providers/discord.md)

## Paddle Billing

0.10.0 起支持 Paddle-Signature，默认双向 5 秒时间容差。

[完整 Paddle Billing 指南（英文）](../providers/paddle-billing.md)

## Lemon Squeezy

0.10.0 起支持 X-Signature；该签名本身没有时间戳，仍需独立的幂等策略。

[完整 Lemon Squeezy 指南（英文）](../providers/lemon-squeezy.md)
