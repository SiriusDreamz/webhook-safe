# Framework-Integrationen

[Deutsche Leitfäden](README.md) · [Vollständige englische Referenz](../frameworks/README.md)

Die Bibliothek funktioniert mit jedem Framework, das die ursprünglichen Anfragebytes bereitstellt. Richte die Webhook-Route so ein, dass sie diese Bytes vor dem JSON-Parser liest. Prüfe die Signatur, bevor du das Ereignis an deine Anwendungslogik weitergibst. Die Beispiele sind auf Englisch. Die jeweiligen Frameworks installierst du in der Anwendung, die sie nutzt.

- [Express](../frameworks/express.md)
- [Next.js](../frameworks/nextjs.md)
- [Fastify](../frameworks/fastify.md)
- [Hono](../frameworks/hono.md)
- [NestJS (Express adapter)](../frameworks/nestjs.md)

Für Node.js ohne Framework gibt es den [Schnellstart](quickstart.md).
