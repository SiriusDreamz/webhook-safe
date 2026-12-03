# Slack Events API

[Documentation home](../README.md)

Slack signs `v0:{timestamp}:{body}` with the app Signing Secret. Pass
`X-Slack-Signature` and `X-Slack-Request-Timestamp`. Turn Socket Mode off when
the app receives HTTP callbacks.

```ts
import { parseSlackWebhook } from "webhook-safe";

function acceptSlack(
  rawBody: Buffer,
  slackSignatureHeader: string,
  slackRequestTimestampHeader: string,
): string {
  const event = parseSlackWebhook(rawBody, slackSignatureHeader, {
    secret: process.env.SLACK_SIGNING_SECRET!,
    timestamp: slackRequestTimestampHeader,
  });

  if (event.type === "url_verification") {
    // Respond HTTP 200 with this JSON immediately.
    return JSON.stringify({ challenge: event.challenge });
  }

  const key = JSON.stringify([
    "slack",
    event.apiAppId,
    event.teamId,
    event.eventId,
  ]);
  // Durably enqueue `key` and `event`, then respond HTTP 200.
  return key;
}
```

```ts
type SlackWebhookEvent<T = Record<string, unknown>> =
  | { type: "url_verification"; challenge: string }
  | {
      type: "event_callback";
      eventId: string;
      teamId: string;
      apiAppId: string;
      event: T;
    };
```

`toleranceSeconds` narrows the window and must be from 0 through 300. The
default is 300. A timestamp more than that many seconds from `now`, in either
direction, throws `WebhookSignatureError`. `now` is milliseconds. The parser
accepts JSON `url_verification` and `event_callback` envelopes. It checks
`event.type`, not the rest of the event. Signed form bodies can be verified
with `verifySlackSignature`. They are not parsed. Socket Mode, OAuth,
slash-command parsing, and outbound notifications are outside this adapter.

Slack expects an acknowledgment within three seconds. Queue a callback durably
before responding, and do the business work in another consumer. An in-memory
claim is not durable acceptance. Deduplicate by the signed event identity.
Require one value for each signature and timestamp header.

See the [durable queue example](https://github.com/SiriusDreamz/webhook-safe/blob/master/examples/slack.ts)
and [Slack setup](https://github.com/SiriusDreamz/webhook-safe/blob/master/examples/slack.md).
