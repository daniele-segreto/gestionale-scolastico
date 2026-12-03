# Prompt Iniziale del Progetto

Crea la struttura iniziale di un progetto Full Stack dedicato a un Gestionale Scolastico, suddiviso fin dall'inizio nella radice in due cartelle principali: `frontend/` (sviluppato ora con React e progettato per poter essere collegato in futuro sia a un backend autonomo sia a piattaforme BaaS come Supabase, Firebase o simili) e `backend/` (al momento solo predisposta con un breve README segnaposto, pronta qualora si scegliesse in futuro di sviluppare un backend dedicato con Laravel, Node.js o altre tecnologie).

Metodo di lavoro guidato (passo passo, commit dopo commit):
- Non generare tutto il progetto in un unico blocco senza controllo: guidami fin dall'inizio, partendo dalla radice del progetto per creare la cartella `frontend/` direttamente tramite il comando di creazione del progetto React (es. `npm create vite@latest frontend -- --template react`), creando `backend/` (con un breve README segnaposto) e proseguendo poi con l'installazione delle librerie (Bootstrap, Axios, React Router, json-server, repomix) e la configurazione iniziale.
- Procedi a step chiari e incrementali, indicando per ciascuno cosa fare, in quale cartella eseguire i comandi e quali file creare o modificare. Al termine di ogni step, forniscimi i comandi completi da eseguire nel terminale (git add e git commit -m "...") con un messaggio coerente e ordinato, e attendi la mia conferma prima di passare allo step successivo.

Pagine e risorse visive:
- Immagini e riferimenti visivi: Ho allegato in chat degli screenshot che ti mostrano un possibile Mockup. 

Requisiti tecnici e di stile (dentro `frontend/`):
- Stile visivo e coerenza: cura l'interfaccia affinché sia moderna, accattivante e coerente con il contesto e l'identità di un Getionale Scolastico (palette, tono visivo, tipografia e impostazione dei contenuti).
- Layout e responsive: utilizza principalmente Bootstrap per la griglia, i componenti e la reattività, riducendo al minimo i file CSS per mantenere il codice pulito; usa CSS standard solo per piccole rifiniture o personalizzazioni non gestibili tramite Bootstrap.
- Semantica, accessibilità e SEO di base: usa HTML5 semantico (header, nav, main, section, footer), gerarchia corretta dei titoli, attributi alt, label collegate ai form, contrasti leggibili, attributi ARIA quando utili e titoli/meta tag dinamici per ogni pagina.
- Navigazione e layout condiviso: configura React Router con una struttura di navigazione condivisa (es. barra di navigazione e layout comune) e una pagina 404.
- Stato globale e stati UI: utilizza la Context API di React, gestendo in modo pulito anche gli stati di caricamento (loading), errore e lista/risultato vuoto.
- Chiamate API e variabili d'ambiente: centralizza tutte le chiamate dati dentro `frontend/src/services/` utilizzando Axios e leggendo la base URL da file `.env` (es. `VITE_API_URL`), così da facilitare in futuro il passaggio da `json-server` al backend in `backend/` oppure a Supabase, Firebase o altre API.
- Database fittizio e script npm: configura `json-server` con il file `db.json` all'interno di `frontend/src/databases/`, popolalo con dati realistici in italiano coerenti con un Gestionale Scolastico (predisponendo esempi utili alle operazioni CRUD) e aggiungi nel `package.json` di `frontend/` gli script per avviare l'app (`npm run dev`), il server fittizio (`npm run server`) e repomix (`npm run repomix`).
- Struttura delle cartelle: usa cartelle con nomi in inglese all'interno di `frontend/src/` (includendo almeno `services/`, `pages/`, `components/`, `context/`, `layouts/`, `auth/` e `databases/`), mentre i nomi dei file possono essere in italiano per facilitarne lo studio e la consultazione rapida.
- Commenti nel codice: inserisci commenti chiari e puntuali all'interno di ogni file per spiegare il ruolo delle sezioni, dei componenti, del Context e delle funzioni, così da facilitarne lo studio e la manutenzione.
- Esportazione del codice: configura lo script `npm run repomix` nel `package.json` di `frontend/` per raggruppare il codice in un unico file da condividere con Gemini.

Documentazione:
Crea una cartella `docs/` nella radice del progetto (allo stesso livello di `frontend/` e `backend/`) con questi file:
- `ARCHITETTURA.md`: panoramica della struttura a due cartelle (`frontend/` e `backend/`), dell'organizzazione interna di `src/`, del Context, dell'uso di Axios con `.env` e del layer `services/` pensato per la futura integrazione con un backend dedicato o con servizi come Supabase e Firebase.
- `AVVIO_LOCALE.md`: istruzioni passo passo per avviare l'app (`cd frontend` -> `npm run dev`) e il database fittizio con `json-server` (`npm run server`).
- `GUIDA_REPOMIX.md`: istruzioni su come generare il file riepilogativo tramite `npm run repomix`.
- `PROMPT_INIZIALE.md`: il prompt di partenza utilizzato per impostare il progetto.