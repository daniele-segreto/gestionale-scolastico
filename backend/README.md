# Backend — Gestionale Scolastico

Questa cartella è predisposta come segnaposto per ospitare in futuro un backend dedicato (ad esempio sviluppato con **Laravel**, **Node.js** o altre tecnologie).

## Stato attuale
In questa fase iniziale l'applicazione React in `frontend/` utilizza `json-server` come database/API fittizia in locale.

## Evoluzione futura
Grazie alla centralizzazione delle chiamate in `frontend/src/services/` e alla configurazione tramite `.env` (`VITE_API_URL`), sarà possibile collegare in futuro un backend autonomo in questa cartella oppure una piattaforma BaaS come **Supabase**, **Firebase** o simili, riducendo l'impatto sui componenti UI.