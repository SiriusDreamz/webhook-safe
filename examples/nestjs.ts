import 'reflect-metadata';
import { Controller, HttpCode, HttpException, Module, Post, Req } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import express, { type Request } from 'express';
import {
  handleWebhook, isWebhookEvent, verifyHmacSignature, WebhookSignatureError,
  type IdempotencyStore, type WebhookEvent,
} from '../src/index.js';

/** A dedicated NestJS Express receiver, with raw parsing scoped to its webhook route. */
export async function createNestWebhookApp(options: {
  secret: string; store: IdempotencyStore; endpointScope: string;
  handler: (event: WebhookEvent) => Promise<void>;
}): Promise<NestExpressApplication> {
  if (!options.secret || !options.endpointScope) throw new Error('Webhook configuration is required');

  @Controller()
  class WebhookController {
    @Post('webhooks')
    @HttpCode(200)
    async receive(@Req() request: Request) {
      if (!Buffer.isBuffer(request.body)) throw new HttpException('Expected raw JSON', 415);
      const signature = request.headers['x-signature'];
      let signatureCount = 0;
      for (let i = 0; i < request.rawHeaders.length; i += 2) {
        if (request.rawHeaders[i].toLowerCase() === 'x-signature') signatureCount++;
      }
      if (typeof signature !== 'string' || signatureCount !== 1) throw new HttpException('Invalid signature', 401);
      try {
        verifyHmacSignature(request.body, signature, options.secret);
      } catch (error) {
        if (error instanceof WebhookSignatureError) throw new HttpException('Invalid signature', 401);
        throw error;
      }
      let event: unknown;
      try { event = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(request.body)); }
      catch { throw new HttpException('Invalid event', 400); }
      if (!isWebhookEvent(event) || !event.id || !event.type) throw new HttpException('Invalid event', 400);

      const result = await handleWebhook(event, {
        store: options.store,
        getKey: value => JSON.stringify([options.endpointScope, value.id]),
        handler: options.handler,
      });
      return { result };
    }
  }

  @Module({ controllers: [WebhookController] })
  class WebhookModule {}

  const app = await NestFactory.create<NestExpressApplication>(WebhookModule, { bodyParser: false, logger: false, abortOnError: false });
  // Disable the default global parser in this dedicated app, then install the
  // bounded raw parser before any normal JSON middleware on the webhook path.
  app.use('/webhooks', express.raw({ type: 'application/json', limit: 256 * 1024, inflate: false }));
  return app;
}
