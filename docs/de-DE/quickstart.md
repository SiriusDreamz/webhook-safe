# Schnellstart

[Deutsche Leitfäden](README.md) · [Vollständiger Leitfaden auf Englisch](../quickstart.md)

Installiere das Paket mit Node.js. Die CI prüft die Hauptversionen 22, 24 und 26. Verwende eine aktuelle Patchversion.

```bash
npm install webhook-safe
```

## In zwei Minuten lokal ausprobieren

Lege `demo.mjs` in dem Verzeichnis an, in dem das Paket installiert ist. Das Beispiel verwendet ein Testereignis und einen lokalen Schlüssel. Es läuft ohne Anbieterkonto, Server oder Datenbank.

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

Führe `node demo.mjs` aus. Die Ausgabe zeigt, dass der Handler nur einmal läuft:

```text
Handling: demo.created
processed
duplicate
```

In einer echten Integration erzeugt der Anbieter die Signatur. Verwende die passende Prüffunktion und übergib die ursprünglichen Bytes der Anfrage, bevor du das JSON einliest. Verwende den Demo-Schlüssel ausschließlich für lokale Tests. `MemoryStore` benötigt keine zusätzlichen Pakete. Bei mehreren Anwendungsinstanzen brauchst du einen [gemeinsam genutzten Speicher](idempotency.md).

Weiter zu den Leitfäden für [Anbieter](providers.md) und [Frameworks](frameworks.md).
