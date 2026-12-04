import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createNestWebhookApp } from '../examples/nestjs.js';
import { MemoryStore } from './index.js';

const secret = 'example-test-secret';
const body = '{ "id": "evt_test", "type": "example", "payload": {} }\n';
const sign = (raw: string) => createHmac('sha256', secret).update(raw).digest('hex');

describe('NestJS Express receiver example', () => {
  it('verifies original bytes, deduplicates and permits failed processing to retry', async () => {
    let attempts = 0;
    const app = await createNestWebhookApp({ secret, endpointScope: 'example', store: new MemoryStore(), handler: async () => {
      if (++attempts === 1) throw new Error('Synthetic processing failure');
    } });
    try {
      await app.listen(0, '127.0.0.1');
      const url = `${await app.getUrl()}/webhooks`;
      const request = (payload: string, signature = sign(payload)) => fetch(url, { method: 'POST', body: payload,
        headers: { 'content-type': 'application/json', 'x-signature': signature } });
      expect((await request(body)).status).toBe(500);
      expect(await (await request(body)).json()).toEqual({ result: 'processed' });
      expect(await (await request(body)).json()).toEqual({ result: 'duplicate' });
      expect((await request(JSON.stringify(JSON.parse(body)), sign(body))).status).toBe(401);
      expect(attempts).toBe(2);
    } finally { await app.close(); }
  });

  it('rejects invalid signatures, malformed authenticated events and oversized bodies', async () => {
    let calls = 0;
    const app = await createNestWebhookApp({ secret, endpointScope: 'example', store: new MemoryStore(), handler: async () => { calls++; } });
    try {
      await app.listen(0, '127.0.0.1');
      const url = `${await app.getUrl()}/webhooks`;
      const request = (payload: string, signature?: string, contentType = 'application/json') => fetch(url, { method: 'POST', body: payload,
        headers: { 'content-type': contentType, ...(signature ? { 'x-signature': signature } : {}) } });
      expect((await request(body)).status).toBe(401);
      expect((await request('not JSON', 'invalid')).status).toBe(401);
      expect((await request('not JSON', sign('not JSON'))).status).toBe(400);
      expect((await request('{}', sign('{}'))).status).toBe(400);
      expect((await request(body, sign(body), 'text/plain')).status).toBe(415);
      const large = 'x'.repeat(256 * 1024 + 1);
      expect((await request(large, sign(large))).status).toBe(413);
      expect(calls).toBe(0);
    } finally { await app.close(); }
  });
});
