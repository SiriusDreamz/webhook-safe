# Integraciones con frameworks

[Guías en español](README.md) · [Referencia completa en inglés](../frameworks/README.md)

La biblioteca funciona con cualquier framework que conserve los bytes originales de la solicitud. Configura la ruta de webhook para leer esos bytes antes de que intervenga el analizador de JSON. Verifica la firma antes de pasar el evento al código de la aplicación. Los ejemplos están en inglés y sus frameworks se instalan en la aplicación que los usa.

- [Express](../frameworks/express.md)
- [Next.js](../frameworks/nextjs.md)
- [Fastify](../frameworks/fastify.md)
- [Hono](../frameworks/hono.md)
- [NestJS (Express adapter)](../frameworks/nestjs.md)

Si usas Node.js sin framework, consulta el [inicio rápido](quickstart.md).
