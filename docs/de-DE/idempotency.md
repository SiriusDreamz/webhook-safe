# Idempotenz und Speicher

Ab Version 1.1.0 unterscheidet `handleWebhookWithOutcome` zwischen einem hier verarbeiteten Ereignis (`processed`), einem bereits abgeschlossenen Ereignis (`already_processed`) und einem nötigen Wiederholungsversuch (`retry`). Richte die Antwort bei `retry` nach den Zustellregeln des Anbieters. Siehe die [englische Referenz](../idempotency.md#distinguish-completed-events-from-retries).

[Deutsche Leitfäden](README.md) · [Vollständige englische Referenz](../idempotency.md)

Rufe nach der Signaturprüfung `handleWebhook` mit einem stabilen Schlüssel für das Ereignis auf. Sobald der Handler fertig ist und der Speicher den Abschluss vermerkt hat, liefert die Funktion `"processed"`. Ist ein Schlüssel bereits reserviert oder abgeschlossen, liefert sie `"duplicate"`. Wirft der Handler einen Fehler, versucht die Bibliothek, die Reservierung für einen späteren Zustellversuch freizugeben.

Die Reservierung gilt standardmäßig fünf Minuten und wird während der Verarbeitung verlängert. Schlägt die Verlängerung fehl, endet der Aufruf mit einem Fehler. Bereits begonnene Arbeit läuft möglicherweise weiter. Gestalte Seiteneffekte so, dass Wiederholungen sicher sind.

- `MemoryStore` hält Schlüssel im Arbeitsspeicher und eignet sich für Tests, Beispiele und einzelne Prozesse.
- `RedisStore` und `PostgresStore` teilen den Status zwischen Instanzen und speichern abgeschlossene Einträge standardmäßig 24 Stunden. Installiere je nach Speicher `redis` oder `pg`.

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

Seit Version 0.8.1 melden die integrierten Speicher einen Fehler, wenn sie eine gültige Reservierung oder den Abschluss nicht bestätigen können. Prüfe vor einem erneuten Versuch den fachlichen Zustand, falls der Handler bereits Seiteneffekte ausgelöst haben könnte.
