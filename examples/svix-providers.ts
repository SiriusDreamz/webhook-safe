import { handleWebhook, verifyStandardWebhookSignature, type IdempotencyStore } from "../src/index.js";

// For Clerk or Resend, supply the exact raw Buffer and one value per Svix header.
// The HTTP adapter limits body/header sizes before calling this example.
export async function receiveSvixProvider(
  rawBody: Buffer,
  headers: { id: string; timestamp: string; signature: string },
  options: { provider: "clerk" | "resend"; endpointScope: string; secret: string;
    store: IdempotencyStore; handler: (body: Buffer) => Promise<void> },
): Promise<"processed" | "duplicate"> {
  verifyStandardWebhookSignature(rawBody, headers.signature, {
    secret: options.secret, id: headers.id, timestamp: headers.timestamp,
  });
  return handleWebhook(rawBody, {
    store: options.store,
    getKey: () => JSON.stringify([options.provider, options.endpointScope, headers.id]),
    handler: options.handler,
  });
}
