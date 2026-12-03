# Guida Repomix — Esportazione del Codice

Lo script `npm run repomix` configurato in `frontend/package.json` consente di raggruppare il codice del frontend in un
unico file riepilogativo da condividere con Gemini per analisi, studio o revisione.

## Prerequisiti
- Aver installato le dipendenze del progetto dentro `frontend/` (`npm install`).
- Aver configurato lo script `"repomix"` in `frontend/package.json`.

## Come avviare e lanciare Repomix
1. Aprire il terminale e spostarsi nella cartella `frontend/`:
```bash
cd frontend
```
2. Lanciare lo script per generare l'esportazione del codice:
```bash
npm run repomix
```
3. Attendere il completamento dell'elaborazione: Repomix analizzerà i file del frontend e creerà un file riepilogativo
nella cartella `frontend/` (ad esempio `repomix-output.xml` o `repomix-output.txt`, a seconda della configurazione).
4. Allegare il file generato in chat quando desidera condividere l'intero codice del frontend per una revisione o un
controllo.

> **Nota:** I file generati da Repomix sono esclusi dal tracciamento Git tramite `.gitignore` per mantenere pulito il
repository.
