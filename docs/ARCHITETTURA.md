# Architettura del Progetto — Gestionale Scolastico

## Struttura a due cartelle principali nella radice
Il progetto è suddiviso fin dall'inizio in due directory principali nella radice:
- **`frontend/`**: Applicazione web in React (con Vite, Bootstrap 5, React Router e Axios), strutturata per lavorare in locale con `json-server` e predisposta per collegarsi in futuro sia a un backend autonomo sia a piattaforme BaaS come **Supabase**, **Firebase** o simili.
- **`backend/`**: Cartella segnaposto con un breve `README.md`, pronta qualora si scegliesse in futuro di sviluppare un backend dedicato con **Laravel**, **Node.js** o altre tecnologie.

## Alberatura delle cartelle
```text
gestionale-scolastico/
├── .gitignore
├── backend/
│   └── README.md                  # Segnaposto per futuro backend (Laravel, Node.js, ecc.)
├── docs/
│   ├── ARCHITETTURA.md            # Panoramica architetturale, cartelle, Context, services e .env
│   ├── AVVIO_LOCALE.md            # Guida per avviare React (npm run dev) e json-server (npm run server)
│   ├── GUIDA_REPOMIX.md           # Guida per generare l'esportazione del codice (npm run repomix)
│   └── PROMPT_INIZIALE.md         # Prompt iniziale di riferimento del progetto
└── frontend/                      # Applicazione React (creata con Vite)
    ├── .env                       # Variabili d'ambiente (es. VITE_API_URL)
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── auth/                  # Autenticazione, stato utente e protezione rotte
        ├── components/            # Componenti UI riutilizzabili (KPI, tabelle, filtri, modali, stati UI)
        ├── context/               # Stato globale con Context API (loading, errore, vuoto, dati)
        ├── databases/             # Database fittizio locale (db.json) per json-server
        ├── layouts/               # Layout condivisi (sidebar, topbar, area principale semantica)
        ├── pages/                 # Pagine del gestionale + 404
        ├── services/              # Chiamate API centralizzate con Axios e base URL da .env
        ├── App.jsx
        └── main.jsx
```

## Organizzazione interna di `frontend/src/`
All'interno di `frontend/src/` le cartelle hanno nomi in inglese per uniformità tecnica:
- `services/`: Chiamate HTTP centralizzate tramite Axios con base URL letta da file `.env` (`VITE_API_URL`).
- `pages/`: Le pagine principali del gestionale (*Dashboard, Studenti, Docenti, Corsi & Materie, Calendario & Orari, Voti & Pagelle, Comunicazioni, Impostazioni, Supporto*) e la pagina *404*.
- `components/`: Componenti UI riutilizzabili (schede KPI, tabelle, filtri, badge, modali, stati di caricamento, errore e lista/risultato vuoto).
- `context/`: Stato globale condiviso tramite React Context API, inclusa la gestione ordinata degli stati UI (`loading`, `error`, `empty`).
- `layouts/`: Strutture di layout condivise e navigazione comune (sidebar, topbar, area principale semantica).
- `auth/`: Gestione dell'autenticazione, stato utente e protezione delle rotte.
- `databases/`: Database fittizio `db.json` utilizzato da `json-server`.

## Centralizzazione delle API e variabili d'ambiente
Centralizzando tutte le chiamate dati in `frontend/src/services/` e leggendo la base URL dal file `.env` (es. `VITE_API_URL`), il passaggio futuro da `json-server` al backend in `backend/` oppure a piattaforme BaaS come Supabase o Firebase risulta pulito e localizzato nel layer dei servizi.