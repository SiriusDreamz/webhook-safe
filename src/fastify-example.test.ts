import { createHmac } from "node:crypto";
import Fastify from "fastify";
import { describe, expect, it } from "vitest";
import { registerFastifyWebhook } from "../examples/fastify.js";
import { MemoryStore } from "./index.js";

const secret = "example-test-secret";
const body = '{ "id": "evt_test", "type": "example", "payload": {} }\n';
const sign = (raw: string) => createHmac("sha256", secret).update(raw).digest("hex");

describe("Fastify integration example", () => {
  it("preserves signed bytes, deduplicates, and leaves normal JSON parsing intact", async () => {
    const app = Fastify();
    let calls = 0;
    app.post("/normal", async (request) => request.body);
    registerFastifyWebhook(app, { secret, endpointScope: "example", store: new MemoryStore(), handler: async () => { calls++; } });
    try {
      const request = { method: "POST" as const, url: "/webhooks", payload: body,
        headers: { "content-type": "application/json", "x-signature": sign(body) } };
      expect((await app.inject(request)).json()).toEqual({ result: "processed" });
      expect((await app.inject(request)).json()).toEqual({ result: "duplicate" });
      expect((await app.inject({ ...request, payload: JSON.stringify(JSON.parse(body)) })).statusCode).toBe(401);
      expect((await app.inject({ ...request, url: "/normal" })).json()).toEqual(JSON.parse(body));
      expect(calls).toBe(1);
    } finally { await app.close(); }
  });

  it("rejects invalid signatures, authenticated malformed events and oversized bodies", async () => {
    const app = Fastify();
    let calls = 0;
    registerFastifyWebhook(app, { secret, endpointScope: "example", store: new MemoryStore(), handler: async () => { calls++; } });
    const request = (payload: string, signature?: string) => app.inject({ method: "POST", url: "/webhooks", payload,
      headers: { "content-type": "application/json", ...(signature ? { "x-signature": signature } : {}) } });
    try {
      expect((await request(body)).statusCode).toBe(401);
      expect((await request("not JSON", "bad")).statusCode).toBe(401);
      expect((await request("not JSON", sign("not JSON"))).statusCode).toBe(400);
      expect((await request("{}", sign("{}"))).statusCode).toBe(400);
      const large = "x".repeat(256 * 1024 + 1);
      expect((await request(large, sign(large))).statusCode).toBe(413);
      expect(calls).toBe(0);
    } finally { await app.close(); }
  });

  it("does not acknowledge failed processing and permits a retry", async () => {
    const app = Fastify();
    let attempts = 0;
    registerFastifyWebhook(app, { secret, endpointScope: "example", store: new MemoryStore(),
      handler: async () => { if (++attempts === 1) throw new Error("Example failure"); } });
    try {
      const request = { method: "POST" as const, url: "/webhooks", payload: body,
        headers: { "content-type": "application/json", "x-signature": sign(body) } };
      expect((await app.inject(request)).statusCode).toBe(500);
      expect((await app.inject(request)).json()).toEqual({ result: "processed" });
      expect(attempts).toBe(2);
    } finally { await app.close(); }
  });
});
