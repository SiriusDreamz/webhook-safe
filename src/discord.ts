import { createPublicKey, verify } from "node:crypto";
import { WebhookSignatureError } from "./errors.js";

export interface DiscordSignatureOptions {
  /** Hex-encoded 32-byte Ed25519 application public key from Discord. */
  publicKey: string;
  /** The original X-Signature-Timestamp header (Unix seconds). */
  timestamp: string;
  /** Maximum absolute timestamp skew in seconds. Defaults to 300. */
  toleranceSeconds?: number;
  /** Current time in milliseconds, primarily for deterministic tests. */
  now?: number;
}

// DER SubjectPublicKeyInfo prefix for a raw Ed25519 public key (RFC 8410).
const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

/** Verify the signed timestamp and raw body of a Discord HTTP request. */
export function verifyDiscordSignature(
  payload: string | Buffer,
  signatureHeader: string,
  options: DiscordSignatureOptions,
): void {
  if (typeof options.publicKey !== "string" || !/^[0-9a-fA-F]{64}$/.test(options.publicKey)) {
    throw new Error("Discord public key must be 32 bytes encoded as hex");
  }
  const toleranceSeconds = options.toleranceSeconds ?? 300;
  if (!Number.isFinite(toleranceSeconds) || toleranceSeconds < 0 || !Number.isFinite(toleranceSeconds * 1000)) {
    throw new Error("Discord toleranceSeconds must be a finite non-negative number");
  }
  const now = options.now ?? Date.now();
  if (!Number.isFinite(now) || now < 0) {
    throw new Error("Discord now must be a finite non-negative timestamp");
  }
  const key = createPublicKey({
    key: Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(options.publicKey, "hex")]),
    format: "der", type: "spki",
  });
  if (typeof signatureHeader !== "string" || !/^[0-9a-fA-F]{128}$/.test(signatureHeader) ||
      typeof options.timestamp !== "string" || !/^(0|[1-9][0-9]{0,15})$/.test(options.timestamp)) {
    throw new WebhookSignatureError();
  }
  const timestampMs = Number(options.timestamp) * 1000;
  if (!Number.isSafeInteger(timestampMs) || Math.abs(now - timestampMs) > toleranceSeconds * 1000) {
    throw new WebhookSignatureError();
  }
  const bytes = typeof payload === "string" ? Buffer.from(payload, "utf8") : payload;
  const message = Buffer.concat([Buffer.from(options.timestamp, "utf8"), bytes]);
  if (!verify(null, message, key, Buffer.from(signatureHeader, "hex"))) {
    throw new WebhookSignatureError();
  }
}
