import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { MemoryStore, WebhookSignatureError } from "./index.js";
import { receiveSvixProvider } from "../examples/svix-providers.js";

describe("Clerk and Resend receiver example", () => {
  it("verifies before processing and scopes duplicate IDs by provider and endpoint", async () => {
    const body = Buffer.from('{"type":"example"}');
    const key = Buffer.from("example-only-key-material");
    const id = "msg_example";
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = "v1," + createHmac("sha256", key).update(`${id}.${timestamp}.`).update(body).digest("base64");
    const headers = { id, timestamp, signature };
    let calls = 0;
    const options = { provider: "clerk" as const, endpointScope: "example", store: new MemoryStore(),
      secret: `whsec_${key.toString("base64")}`, handler: async () => { calls++; } };
    await expect(receiveSvixProvider(body, headers, options)).resolves.toBe("processed");
    await expect(receiveSvixProvider(body, headers, options)).resolves.toBe("duplicate");
    await expect(receiveSvixProvider(body, headers, { ...options, provider: "resend" })).resolves.toBe("processed");
    await expect(receiveSvixProvider(body, headers, { ...options, endpointScope: "another" })).resolves.toBe("processed");
    await expect(receiveSvixProvider(Buffer.from("modified"), headers, options)).rejects.toThrow(WebhookSignatureError);
    expect(calls).toBe(3);
  });
});
