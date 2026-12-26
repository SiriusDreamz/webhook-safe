# Idempotencia y almacenamiento

Desde la versión 1.1.0, `handleWebhookWithOutcome` distingue entre un evento procesado por esta llamada (`processed`), un evento ya completado (`already_processed`) y un evento que debe volver a intentarse (`retry`). Para `retry`, sigue la política de reintentos del proveedor. Consulta la [referencia en inglés](../idempotency.md#distinguish-completed-events-from-retries).

[Guías en español](README.md) · [Referencia completa en inglés](../idempotency.md)

Tras verificar la firma, llama a `handleWebhook` con una clave estable para el evento. Devuelve `"processed"` después de que el manejador termine y el almacén registre el resultado. Si la clave ya está en proceso o completada, devuelve `"duplicate"`. Si el manejador lanza un error, la biblioteca intenta liberar la reserva para permitir otro intento.

La reserva predeterminada dura cinco minutos y se renueva durante el procesamiento. Si la renovación falla, la llamada se rechaza. Perder la reserva no detiene operaciones ya iniciadas. Diseña los efectos secundarios para que puedan repetirse de forma segura.

- `MemoryStore` conserva las claves en memoria y sirve para pruebas, ejemplos y procesos individuales.
- `RedisStore` y `PostgresStore` comparten el estado entre instancias y conservan los registros completados durante 24 horas de forma predeterminada. Instala `redis` o `pg`, según corresponda.

```ts
import { createClient } from "redis";
import { RedisStore } from "webhook-safe";

const client = createClient({ url: process.env.REDIS_URL });
await client.connect();

const store = new RedisStore(client, "webhook-safe:", 24 * 60 * 60 * 1000);
```

```ts
import { Pool } from "pg";
import { POSTGRES_STORE_SCHEMA, PostgresStore } from "webhook-safe";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
await pool.query(POSTGRES_STORE_SCHEMA);

const store = new PostgresStore(pool, 24 * 60 * 60 * 1000);
```

Desde la versión 0.8.1, los almacenes integrados rechazan la operación cuando no pueden confirmar una reserva válida o registrar la finalización. Revisa el estado de la operación antes de reintentar si el manejador ya pudo haber causado efectos secundarios.
