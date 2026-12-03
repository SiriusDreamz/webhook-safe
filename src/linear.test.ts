import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyLinearSignature, WebhookSignatureError, handleWebhook, MemoryStore } from "./index.js";

const secret = "test-linear-signing-key";
const now = 1760000000000;
const payload = `{"webhookTimestamp":${now},"type":"Issue","data":{"id":"example"}}`;
const sign = (body: string | Buffer, key = secret) => createHmac("sha256", key).update(body).digest("hex");
const options = { secret, now };

describe("verifyLinearSignature", () => {
  it("accepts exact string and Buffer bodies", () => {
    expect(() => verifyLinearSignature(payload, sign(payload), options)).not.toThrow();
    const body = Buffer.from(payload);
    expect(() => verifyLinearSignature(body, sign(body), options)).not.toThrow();
  });

  it("rejects modified bytes, wrong keys and malformed signatures", () => {
    expect(() => verifyLinearSignature(payload + " ", sign(payload), options)).toThrow(WebhookSignatureError);
    expect(() => verifyLinearSignature(payload, sign(payload, "wrong"), options)).toThrow(WebhookSignatureError);
    for (const header of ["", "aa", "x".repeat(64), sign(payload).toUpperCase(), `sha256=${sign(payload)}`]) {
      expect(() => verifyLinearSignature(payload, header, options)).toThrow(WebhookSignatureError);
    }
  });

  it("enforces the inclusive timestamp window in both directions", () => {
    for (const skew of [-60_000, 60_000]) {
      expect(() => verifyLinearSignature(payload, sign(payload), { ...options, now: now + skew })).not.toThrow();
    }
    for (const skew of [-60_001, 60_001]) {
      expect(() => verifyLinearSignature(payload, sign(payload), { ...options, now: now + skew })).toThrow(WebhookSignatureError);
    }
    expect(() => verifyLinearSignature(payload, sign(payload), { ...options, now: now + 1001, toleranceSeconds: 1 })).toThrow(WebhookSignatureError);
  });

  it("rejects malformed or missing authenticated JSON timestamps", () => {
    for (const body of ["not json", "null", "[]", "{}", '{"webhookTimestamp":"1760000000000"}', '{"webhookTimestamp":1.5}', '{"webhookTimestamp":-1}']) {
      expect(() => verifyLinearSignature(body, sign(body), options)).toThrow(WebhookSignatureError);
    }
  });

  it("accepts prior keys only during configured overlap", () => {
    const old = "old-test-key";
    const header = sign(payload, old);
    expect(() => verifyLinearSignature(payload, header, { ...options, previousSecrets: [old] })).not.toThrow();
    expect(() => verifyLinearSignature(payload, header, options)).toThrow(WebhookSignatureError);
  });

  it("rejects invalid configuration", () => {
    for (const toleranceSeconds of [-1, NaN, Infinity]) {
      expect(() => verifyLinearSignature(payload, sign(payload), { ...options, toleranceSeconds })).toThrow("Linear toleranceSeconds");
    }
    expect(() => verifyLinearSignature(payload, sign(payload), { ...options, now: NaN })).toThrow("Linear now");
    expect(() => verifyLinearSignature(payload, sign(payload), { ...options, secret: "" })).toThrow("Linear signing secret");
    expect(() => verifyLinearSignature(payload, sign(payload), { ...options, previousSecrets: [secret] })).toThrow("Invalid signing secret rotation configuration");
  });

  it("allows authenticated retries to be deduplicated with an application operation key", async () => {
    const store = new MemoryStore();
    let calls = 0;
    for (const timestamp of [now, now + 100]) {
      const body = JSON.stringify({ webhookTimestamp: timestamp, operation: "demo-operation" });
      verifyLinearSignature(body, sign(body), { secret, now: timestamp });
      await handleWebhook(JSON.parse(body) as { operation: string }, {
        store, getKey: (event) => event.operation, handler: async () => { calls++; },
      });
    }
    expect(calls).toBe(1);
  });
});
