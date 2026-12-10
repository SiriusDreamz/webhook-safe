# Inicio rápido

[Guías en español](README.md) · [Guía completa en inglés](../quickstart.md)

Instala el paquete con Node.js. Las pruebas de integración continua cubren las versiones principales 22, 24 y 26. Usa una versión de parche actual.

```bash
npm install webhook-safe
```

## Prueba local en dos minutos

Crea `demo.mjs` en la carpeta donde instalaste el paquete. El ejemplo usa un evento de prueba y una clave local. Puedes ejecutarlo sin cuenta de proveedor, servidor ni base de datos.

```js
import { createHmac } from "node:crypto";
import { handleWebhook, MemoryStore, verifyHmacSignature } from "webhook-safe";

const secret = "local-demo-secret";
const rawBody = Buffer.from(JSON.stringify({ id: "demo-1", type: "demo.created" }));
const signature = createHmac("sha256", secret).update(rawBody).digest("hex");
verifyHmacSignature(rawBody, signature, secret);
const event = JSON.parse(rawBody.toString("utf8"));

const options = {
  store: new MemoryStore(),
  getKey: (value) => value.id,
  handler: async (value) => console.log("Handling:", value.type),
};

console.log(await handleWebhook(event, options));
console.log(await handleWebhook(event, options));
```

Ejecuta `node demo.mjs`. Verás que el manejador se ejecuta una sola vez:

```text
Handling: demo.created
processed
duplicate
```

En una integración real, el proveedor genera la firma. Usa su verificador y pasa los bytes originales de la solicitud antes de interpretar el JSON. Reserva la clave de demostración para pruebas locales. `MemoryStore` funciona sin dependencias adicionales. Para varias instancias de la aplicación, usa [almacenamiento compartido](idempotency.md).

Sigue con las guías de [proveedores](providers.md) y [frameworks](frameworks.md).
