# Personal Dashboard v1

Dieses Dashboard ist ein rein statisches Frontend (Next.js) für das VitalityAI Backend. Es speichert keine Daten lokal (kein Dexie, keine IndexedDB, kein Prisma). Sämtliche Anfragen werden über einen internen Proxy (`/api/backend/*`) an das Backend weitergeleitet.

## Betrieb (Docker)

Ein Multi-Stage Dockerfile ist vorhanden. Der Container läuft als non-root User auf Port 3000.

```bash
docker build -t personal-dashboard .
docker run -p 3000:3000 \
  -e API_URL="http://host.docker.internal:8100" \
  -e VITALITYAI_WEBHOOK_TOKEN="dein-token" \
  personal-dashboard
```

## Lokale Entwicklung

```bash
npm install
npm run dev
```

Stelle sicher, dass das VitalityAI Backend lokal läuft (z.B. auf `http://127.0.0.1:8100`) und die `.env` Datei (`cp .env.example .env`) korrekt konfiguriert ist.

## Env-Variablen

- `API_URL`: Die URL des VitalityAI Backends (z.B. `http://127.0.0.1:8100`).
- `VITALITYAI_WEBHOOK_TOKEN`: Das Token zur Authentifizierung am Backend.
- `NEXT_PUBLIC_APP_NAME`: Der Name der App (optional).
- `NEXT_PUBLIC_USER_NAME`: Der angezeigte Name des Users (optional).
