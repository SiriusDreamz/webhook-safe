import { Hono } from "hono";
import {
  handleWebhook, isWebhookEvent, verifyHmacSignature, WebhookSignatureError,
  type IdempotencyStore, type WebhookEvent,
} from "../src/index.js";

const MAX_BODY_BYTES = 256 * 1024;

// Node.js Hono example; read the actual stream rather than trusting Content-Length.
async function readBody(request: Request): Promise<Buffer | null> {
  if (!request.body) return Buffer.alloc(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks, length);
      length += value.byteLength;
      if (length > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
}

export function createHonoWebhook(options: {
  secret: string; endpointScope: string; store: IdempotencyStore;
  handler: (event: WebhookEvent) => Promise<void>;
}): Hono {
  if (!options.secret || !options.endpointScope) throw new Error("Webhook configuration is required");
  const app = new Hono();
  app.post("/webhooks", async (c) => {
    const signature = c.req.header("x-signature") ?? "";
    if (!/^(?:sha256=)?[0-9a-f]{64}$/.test(signature)) return c.json({ error: "Invalid signature" }, 401);
    if (c.req.header("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return c.json({ error: "Expected raw JSON" }, 415);
    }
    const encoding = c.req.header("content-encoding");
    if (encoding && encoding.toLowerCase() !== "identity") return c.json({ error: "Unsupported encoding" }, 415);
    let raw: Buffer | null;
    try { raw = await readBody(c.req.raw); } catch { return c.json({ error: "Invalid body" }, 400); }
    if (raw === null) return c.json({ error: "Body too large" }, 413);
    try { verifyHmacSignature(raw, signature, options.secret); }
    catch (error) {
      if (error instanceof WebhookSignatureError) return c.json({ error: "Invalid signature" }, 401);
      throw error;
    }
    let event: unknown;
    try { event = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(raw)); }
    catch { return c.json({ error: "Invalid event" }, 400); }
    if (!isWebhookEvent(event) || !event.id || !event.type) return c.json({ error: "Invalid event" }, 400);
    try {
      const result = await handleWebhook(event, {
        store: options.store, getKey: (value) => JSON.stringify([options.endpointScope, value.id]),
        handler: options.handler,
      });
      return c.json({ result }, 200);
    } catch { return c.json({ error: "Processing failed" }, 500); }
  });
  return app;
}
