# RAG Pipeline Designer (Mocked)

Ein sofort lauffähiges Frontend zur Definition von Chunking- und Gliederungsstrategien für Business-Dokumente. Das Backend ist vollständig gemockt und kann später gegen eine echte API (z. B. FastAPI) ausgetauscht werden.

## Setup

```bash
npm install
npm run dev
```

Die App läuft anschließend standardmäßig auf `http://localhost:5173`.

## Architektur

```
UI (React)
  ↕
ApiClient Interface
  ↕
Mock Adapter (src/mocks/api.ts)
```

* **UI**: React + TypeScript, single-page Wizard in `src/App.tsx`.
* **ApiClient Interface**: Typen in `src/types/types.ts` definieren die erwarteten Endpunkte.
* **Mock Adapter**: `src/mocks/api.ts` simuliert Latenz und generiert Analyse & Python-Code.

## Mock-Erklärung

Die Datei `src/mocks/api.ts` enthält realistische Heuristiken (Outline-Erkennung via Markdown/Nummerierung/ALL CAPS) sowie ein vollständiges Python-Skript-Template. Latenz wird per `setTimeout` simuliert.

## Backend später ersetzen

1. Implementiere ein neues Modul, z. B. `src/api/client.ts`, das das `ApiClient`-Interface implementiert.
2. Tausche in `src/App.tsx` den Import von `mockApiClient` gegen den echten Client aus.
3. Halte die Methoden-Signaturen identisch (`analyzeDocument`, `generatePythonCode`).

## Annahmen

* Token-Schätzung: `tokens ≈ words * 1.3`.
* Embeddings sind bewusst Stub-Funktionen ohne API-Key.
* JSONL Output ist upsert-fähig durch stabile `id` pro Chunk.
