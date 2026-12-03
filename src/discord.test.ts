import { generateKeyPairSync, sign } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyDiscordSignature, WebhookSignatureError, MemoryStore, handleWebhook } from "./index.js";

const pair = generateKeyPairSync("ed25519");
const publicKey = pair.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex");
const timestamp = "1760000000";
const now = Number(timestamp) * 1000;
const options = { publicKey, timestamp, now };
const body = Buffer.from('{"id":"1234","type":2}');
function signature(payload: Buffer, time = timestamp): string {
  return sign(null, Buffer.concat([Buffer.from(time), payload]), pair.privateKey).toString("hex");
}

describe("verifyDiscordSignature", () => {
  it("verifies a timestamp-prefixed raw body with the application public key", () => {
    expect(() => verifyDiscordSignature(body, signature(body), options)).not.toThrow();
    expect(() => verifyDiscordSignature(body.toString(), signature(body), options)).not.toThrow();
  });

  it("preserves non-UTF8 exact bytes and rejects modified bodies", () => {
    const bytes = Buffer.from([255, 0, 10, 128]);
    expect(() => verifyDiscordSignature(bytes, signature(bytes), options)).not.toThrow();
    expect(() => verifyDiscordSignature(bytes.toString(), signature(bytes), options)).toThrow(WebhookSignatureError);
    expect(() => verifyDiscordSignature(Buffer.concat([body, Buffer.from(" ")]), signature(body), options)).toThrow(WebhookSignatureError);
  });

  it("rejects wrong public keys, altered timestamp and malformed signature headers", () => {
    const other = generateKeyPairSync("ed25519").publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex");
    expect(() => verifyDiscordSignature(body, signature(body), { ...options, publicKey: other })).toThrow(WebhookSignatureError);
    expect(() => verifyDiscordSignature(body, signature(body), { ...options, timestamp: String(Number(timestamp) + 1) })).toThrow(WebhookSignatureError);
    for (const header of ["", "aa", "z".repeat(128), signature(body) + "00"]) {
      expect(() => verifyDiscordSignature(body, header, options)).toThrow(WebhookSignatureError);
    }
  });

  it("enforces freshness in both directions, including exact boundaries", () => {
    for (const skew of [-300_000, 300_000]) {
      expect(() => verifyDiscordSignature(body, signature(body), { ...options, now: now + skew })).not.toThrow();
    }
    for (const skew of [-300_001, 300_001]) {
      expect(() => verifyDiscordSignature(body, signature(body), { ...options, now: now + skew })).toThrow(WebhookSignatureError);
    }
    for (const value of ["", "1e9", "-1", `${timestamp}.0`, `0${timestamp}`]) {
      expect(() => verifyDiscordSignature(body, signature(body, value), { ...options, timestamp: value })).toThrow(WebhookSignatureError);
    }
  });

  it("rejects invalid configuration", () => {
    expect(() => verifyDiscordSignature(body, signature(body), { ...options, publicKey: "abc" })).toThrow("Discord public key");
    expect(() => verifyDiscordSignature(body, signature(body), { ...options, now: NaN })).toThrow("Discord now");
    expect(() => verifyDiscordSignature(body, signature(body), { ...options, toleranceSeconds: -1 })).toThrow("Discord toleranceSeconds");
  });

  it("deduplicates authenticated interaction IDs", async () => {
    const store = new MemoryStore();
    let runs = 0;
    for (const time of [timestamp, String(Number(timestamp) + 1)]) {
      verifyDiscordSignature(body, signature(body, time), { ...options, timestamp: time });
      await handleWebhook(JSON.parse(body.toString()) as { id: string }, {
        store, getKey: (event) => `discord:${event.id}`, handler: async () => { runs++; },
      });
    }
    expect(runs).toBe(1);
  });
});
