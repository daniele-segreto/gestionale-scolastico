# Roadmap di Sviluppo — Gestionale Scolastico

Piano operativo incrementale (step by step, commit dopo commit) per lo sviluppo dell'applicazione **Gestionale Scolastico**.

---

## Fase 1 — Fondamenta, Servizi e Stato Globale (Completata)

1. [x] **Step 1 — Struttura radice e inizializzazione progetto**
    - Creazione delle cartelle `frontend/`, `backend/` (con `README.md` segnaposto) e `docs/` (`ARCHITETTURA.md`, `AVVIO_LOCALE.md`, `GUIDA_REPOMIX.md`, `PROMPT_INIZIALE.md`).
    - Inizializzazione progetto React con Vite in `frontend/`.
    - _Commit:_ `chore: imposta struttura cartelle, progetto React in frontend, backend segnaposto e docs`

2. [x] **Step 2 — Dipendenze, script npm e database fittizio**
    - Installazione di `bootstrap`, `axios`, `react-router-dom`, `json-server` e `repomix`.
    - Configurazione degli script `server` e `repomix` in `frontend/package.json`.
    - Creazione e popolamento di `frontend/src/databases/db.json`.
    - _Commit:_ `chore(frontend): installa dipendenze, configura script e crea db.json`

3. [x] **Step 3 — Layer API Axios, servizi e Context globale**
    - Configurazione di `frontend/.env` (`VITE_API_URL`) e dell'istanza condivisa `frontend/src/services/api.js`.
    - Creazione delle funzioni CRUD in `frontend/src/services/scuolaService.js`.
    - Implementazione di `frontend/src/context/GestionaleContext.jsx` e `frontend/src/context/useGestionale.js` con gestione stati UI (`loading`, `error`, `isRisorsaVuota`) e refactoring per ESLint / React Fast Refresh.
    - _Commit:_ `feat(frontend): aggiunge layer servizi Axios e GestionaleContext con stati UI` e `refactor(frontend): estrae useGestionale e aggiorna useEffect per ESLint`

---

## Fase 2 — Stili Base, Autenticazione e Layout Condiviso (Completata)

4. [x] **Step 4 — Configurazione Bootstrap 5, stili essenziali e cartelle `src/`**
    - Importazione del CSS e del JS di Bootstrap 5 in `frontend/src/main.jsx`.
    - Pulizia dei file template (`frontend/src/index.css` e `frontend/src/App.css`) e definizione delle variabili cromatiche coerenti con i mockup (sidebar `#132238`, sfondo `#F4F6F9`, accenti `#2563EB`).
    - Predisposizione delle cartelle `auth/`, `layouts/`, `components/` e `pages/` in `frontend/src/`.
    - _Commit:_ `chore(frontend): configura Bootstrap 5, stili base e struttura cartelle src`

5. [x] **Step 5 — Modulo Autenticazione Demo (`src/auth/`) e Pagina 404**
    - Creazione di `frontend/src/auth/AuthContext.jsx` e `frontend/src/auth/useAuth.js` (profilo docente attivo, login/logout simulato, gestione ruoli).
    - Creazione di `frontend/src/auth/RottaProtetta.jsx` per proteggere le aree riservate.
    - Creazione di `frontend/src/pages/Pagina404.jsx` con HTML semantico e meta/titolo dinamico.
    - _Commit:_ `feat(frontend): aggiunge contesto autenticazione demo, rotta protetta e pagina 404`

6. [x] **Step 6 — Layout Condiviso (`src/layouts/`) e Componenti UI Comuni (`src/components/`)**
    - Creazione di `frontend/src/layouts/LayoutGestionale.jsx` (struttura semantica con `<aside>`, `<header>`, `<main>`, `<footer>`).
    - Creazione di `frontend/src/components/BarraLaterale.jsx` (logo `SS` e voci di navigazione con `NavLink`).
    - Creazione di `frontend/src/components/BarraSuperiore.jsx` (barra `Search` globale, nome docente loggato, icone notifiche/impostazioni/profilo).
    - Creazione di `frontend/src/components/IntestazionePagina.jsx` (breadcrumb, pulsante azione primaria e aggiornamento dinamico di `<title>` e meta description) e `frontend/src/components/StatiInterfaccia.jsx` (`Loading`, `ErroreCaricamento`, `ListaVuota`).
    - _Commit:_ `feat(frontend): implementa layout condiviso, sidebar, topbar e componenti UI comuni`

---

## Fase 3 — Routing e Pagine Funzionali (con CRUD)

7. [x] **Step 7 — Configurazione React Router e Pagina `Dashboard.jsx`**
    - Collegamento di `AuthProvider`, `GestionaleProvider` e `BrowserRouter` in `frontend/src/App.jsx` con tutte le rotte applicative.
    - Implementazione di `frontend/src/pages/Dashboard.jsx` (4 schede KPI, lezioni recenti e comunicazioni).
    - _Commit:_ `feat(frontend): configura React Router e implementa pagina Dashboard`

8. [x] **Step 8 — Pagina `Studenti.jsx` e `FormStudente.jsx` (CRUD completo)**
    - Implementazione di `frontend/src/components/FormStudente.jsx` e `frontend/src/pages/Studenti.jsx` (ricerca, filtri Classe/Stato, tabella con badge stato, scheda dettaglio e CRUD completo).
    - _Commit:_ `feat(frontend): implementa pagina studenti con ricerca, filtri e CRUD`

9. [x] **Step 9 — Pagina `Docenti.jsx` e `FormDocente.jsx` (CRUD completo)**
    - Implementazione di `frontend/src/components/FormDocente.jsx` e `frontend/src/pages/Docenti.jsx` (ricerca, filtri Materia/Stato, tabella docenti, scheda dettaglio e CRUD completo).
    - _Commit:_ `feat(frontend): implementa pagina docenti con ricerca, filtri e CRUD`

10. [x] **Step 10 — Pagine `CorsiMaterie.jsx` e `CalendarioOrari.jsx`**
    - Implementazione di `frontend/src/pages/CorsiMaterie.jsx` (filtri, ricerca, tabella materie, ore settimanali e docenti responsabili con CRUD).
    - Implementazione di `frontend/src/pages/CalendarioOrari.jsx` (programmazione settimanale delle lezioni, filtri Classe/Aula e inserimento nuova lezione).
    - _Commit:_ `feat(frontend): implementa pagine Corsi e Materie e Calendario Orari`

11. [x] **Step 11 — Pagine `VotiPagelle.jsx` e `Comunicazioni.jsx`**
    - Implementazione di `frontend/src/pages/VotiPagelle.jsx` (KPI scrutini/debiti, registro prove scritte/orali/media/esito pagella con inserimento nuova valutazione).
    - Implementazione di `frontend/src/pages/Comunicazioni.jsx` (filtri per tipologia/destinatari, elenco comunicazioni con stato _Letto / Da Leggere_ e pubblicazione nuova circolare).
    - _Commit:_ `feat(frontend): implementa pagine Voti e Pagelle e Comunicazioni`

12. [x] **Step 12 — Pagine `Impostazioni.jsx` e `Supporto.jsx`**
    - Implementazione di `frontend/src/pages/Impostazioni.jsx` (form dati istituto e switch funzionalità collegati a `salvaImpostazioni`).
    - Implementazione di `frontend/src/pages/Supporto.jsx` (FAQ, tabella ticket con priorità/stato e apertura nuovo ticket).
    - _Commit:_ `feat(frontend): implementa pagine Impostazioni istituto e Supporto ticket`

---

## Fase 4 — Rifinitura Finale, Accessibilità e Documentazione

13. [x] **Step 13 — Accessibilità, Responsive Mobile, Verifica Build e Allineamento `docs/`**
    - Controllo semantico HTML5, gerarchia titoli, attributi `aria-*`, label associate agli input e contrasti visivi.
    - Verifica reattività su dispositivi mobili e tablet.
    - Esecuzione e verifica di `npm run lint` e `npm run build` senza errori o warning.
    - Aggiornamento finale dei file in `docs/` (`ARCHITETTURA.md`, `AVVIO_LOCALE.md`, `ROADMAP.md`).
    - _Commit:_ `chore(frontend): rifinisce accessibilita, responsive mobile e documentazione finale`
