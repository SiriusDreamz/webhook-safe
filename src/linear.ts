import { createHmac, timingSafeEqual } from "node:crypto";
import { WebhookSignatureError } from "./errors.js";
import { signingSecrets, type SigningSecretRotationOptions } from "./signing-secrets.js";

export interface LinearSignatureOptions extends SigningSecretRotationOptions {
  secret: string;
  /** Maximum absolute timestamp skew in seconds. Defaults to 60. */
  toleranceSeconds?: number;
  /** Current time in milliseconds, primarily for deterministic tests. */
  now?: number;
}

/** Verify the Linear-Signature header and authenticated webhookTimestamp. */
export function verifyLinearSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: LinearSignatureOptions,
): void {
  if (typeof options.secret !== "string" || options.secret.length === 0) {
    throw new Error("Linear signing secret is required");
  }
  const toleranceSeconds = options.toleranceSeconds ?? 60;
  if (!Number.isFinite(toleranceSeconds) || toleranceSeconds < 0 ||
      !Number.isFinite(toleranceSeconds * 1000)) {
    throw new Error("Linear toleranceSeconds must be a finite non-negative number");
  }
  const now = options.now ?? Date.now();
  if (!Number.isFinite(now) || now < 0) {
    throw new Error("Linear now must be a finite non-negative timestamp");
  }
  const secrets = signingSecrets(options.secret, options);
  if (typeof signatureHeader !== "string" || !/^[0-9a-f]{64}$/.test(signatureHeader)) {
    throw new WebhookSignatureError();
  }
  const actual = Buffer.from(signatureHeader, "hex");
  let valid = false;
  for (const secret of secrets) {
    const expected = createHmac("sha256", secret).update(payload).digest();
    valid = timingSafeEqual(actual, expected) || valid;
  }
  if (!valid) throw new WebhookSignatureError();

  // The timestamp is part of the signed JSON, not a separate trusted header.
  // Decode and parse only after authenticating the exact original bytes.
  let event: unknown;
  try {
    event = JSON.parse(typeof payload === "string" ? payload :
      new TextDecoder("utf-8", { fatal: true }).decode(payload));
  } catch {
    throw new WebhookSignatureError();
  }
  if (typeof event !== "object" || event === null || Array.isArray(event) ||
      !Object.hasOwn(event, "webhookTimestamp")) {
    throw new WebhookSignatureError();
  }
  const timestamp = (event as Record<string, unknown>).webhookTimestamp;
  if (typeof timestamp !== "number" || !Number.isSafeInteger(timestamp) ||
      timestamp < 0 || Math.abs(now - timestamp) > toleranceSeconds * 1000) {
    throw new WebhookSignatureError();
  }
}
