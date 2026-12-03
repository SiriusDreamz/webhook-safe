import type { FastifyInstance } from "fastify";
import {
  handleWebhook, isWebhookEvent, verifyHmacSignature, WebhookSignatureError,
  type IdempotencyStore, type WebhookEvent,
} from "../src/index.js";

/** Register an isolated raw-body webhook route without changing other routes. */
export function registerFastifyWebhook(
  app: FastifyInstance,
  options: { secret: string; store: IdempotencyStore; endpointScope: string;
    handler: (event: WebhookEvent) => Promise<void> },
): void {
  if (!options.secret || !options.endpointScope) throw new Error("Webhook configuration is required");
  app.register(async (webhooks) => {
    webhooks.removeContentTypeParser("application/json");
    webhooks.addContentTypeParser("application/json", { parseAs: "buffer", bodyLimit: 256 * 1024 },
      (_request, body, done) => done(null, body));

    webhooks.post("/webhooks", { bodyLimit: 256 * 1024 }, async (request, reply) => {
      if (!Buffer.isBuffer(request.body)) return reply.code(415).send({ error: "Expected raw JSON" });
      const signature = request.headers["x-signature"];
      let signatureCount = 0;
      for (let i = 0; i < request.raw.rawHeaders.length; i += 2) {
        if (request.raw.rawHeaders[i].toLowerCase() === "x-signature") signatureCount++;
      }
      if (typeof signature !== "string" || signatureCount !== 1) {
        return reply.code(401).send({ error: "Invalid signature" });
      }
      try {
        verifyHmacSignature(request.body, signature, options.secret);
      } catch (error) {
        if (error instanceof WebhookSignatureError) return reply.code(401).send({ error: "Invalid signature" });
        throw error;
      }

      let event: unknown;
      try {
        event = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(request.body));
      } catch {
        return reply.code(400).send({ error: "Invalid event" });
      }
      if (!isWebhookEvent(event) || !event.id || !event.type) {
        return reply.code(400).send({ error: "Invalid event" });
      }
      const result = await handleWebhook(event, {
        store: options.store,
        getKey: (value) => JSON.stringify([options.endpointScope, value.id]),
        handler: options.handler,
      });
      return reply.code(200).send({ result });
    });
  });
}
