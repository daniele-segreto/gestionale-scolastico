# Avvio Locale — Gestionale Scolastico

Guida rapida per avviare l'applicazione React e il database fittizio (`json-server`) in locale.

## Prerequisiti
- **Node.js** e **npm** installati nel sistema.

## 1. Installazione dipendenze frontend
Entrare nella cartella `frontend/` e installare i pacchetti:

```bash
cd frontend
npm install
```

## 2. Configurazione variabili d'ambiente
Creare o verificare il file `.env` dentro `frontend/` con l'URL base del server API locale:

```env
VITE_API_URL=http://localhost:3001
```

## 3. Avvio del database fittizio (`npm run server`)
Aprire un terminale nella cartella `frontend/` e avviare `json-server`:

```bash
cd frontend
npm run server
```

Il server fittizio si avvierà su `http://localhost:3001` esponendo i dati presenti in `src/databases/db.json`.

## 4. Avvio dell'applicazione React (`npm run dev`)
Aprire un **secondo terminale** nella cartella `frontend/` e avviare Vite:

```bash
cd frontend
npm run dev
```

Vite avvierà l'interfaccia web in locale e mostrerà l'indirizzo (solitamente `http://localhost:5173`) da aprire nel browser.