# Sicherheit

[Deutsche Leitfäden](README.md) · [Vollständige englische Referenz](../security.md)

- Prüfe die Signatur anhand der ursprünglichen Anfragebytes, bevor du das JSON einliest oder Anwendungslogik ausführst. Erneutes Serialisieren kann die Bytes verändern.
- Begrenze die Größe des Anfrageinhalts und prüfe die Ereignisfelder nach der Signaturprüfung. Signaturprüfung und Inhaltsvalidierung erfüllen unterschiedliche Aufgaben.
- Bewahre Signaturschlüssel auf dem Server auf und halte sie aus Protokollen und Browsern fern. Beachte die Zeitstempelregeln des [Anbieters](providers.md). Beim [Schlüsselwechsel (Englisch)](../signing-secret-rotation.md) bleibt das Zeitfenster unverändert.
- Verwende einen [stabilen Idempotenzschlüssel](idempotency.md), um Duplikate auch bei gültiger Signatur zu erkennen.
