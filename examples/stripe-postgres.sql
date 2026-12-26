CREATE TABLE stripe_webhook_inbox (
  source text NOT NULL,
  event_id text NOT NULL,
  payment_intent_id text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  PRIMARY KEY (source, event_id)
);

CREATE INDEX stripe_webhook_inbox_pending
  ON stripe_webhook_inbox (received_at) WHERE processed_at IS NULL;
