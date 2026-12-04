
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { RottaProtetta } from "./auth/RottaProtetta";
import { IntestazionePagina } from "./components/IntestazionePagina";
import { GestionaleProvider } from "./context/GestionaleContext";
import { LayoutGestionale } from "./layouts/LayoutGestionale";
import Dashboard from "./pages/Dashboard";
import Pagina404 from "./pages/Pagina404";

// Vista provvisoria per le sezioni pianificate negli step successivi della roadmap
function SezioneInArrivo({ titolo, descrizione, percorso }) {
  return (
    <section aria-label={titolo}>
      <IntestazionePagina
        titolo={titolo}
        sottotitolo={descrizione}
        breadcrumb={[{ label: "Home", to: "/" }, { label: titolo }]}
        metaDescrizione={`${titolo} — Modulo del Gestionale Scolastico in fase di completamento.`}
      />
      <div className="card border shadow-sm p-4">
        <p className="text-secondary mb-0">
          Il modulo per <strong>{titolo}</strong> (<code>{percorso}</code>)
          verrà implementato nel relativo step della roadmap.
        </p>
      </div>
    </section>
  );
}

// Wrapper dedicato alla Pagina404 con navigazione tramite React Router
function Vista404ConRouter() {
  const navigate = useNavigate();
  return <Pagina404 onTornaDashboard={() => navigate("/")} />;
}

export function App() {
  return (
    <AuthProvider>
      <GestionaleProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LayoutGestionale />}>
              <Route index element={<Dashboard />} />
              <Route path="dashboard" element={<Navigate to="/" replace />} />

              <Route
                path="studenti"
                element={
                  <SezioneInArrivo
                    titolo="Studenti"
                    descrizione="Registro anagrafico, classi, presenze e rendimento"
                    percorso="/studenti"
                  />
                }
              />
              <Route
                path="docenti"
                element={
                  <SezioneInArrivo
                    titolo="Docenti"
                    descrizione="Organico docenti, cattedre, classi assegnate e stato servizio"
                    percorso="/docenti"
                  />
                }
              />
              <Route
                path="corsi-materie"
                element={
                  <SezioneInArrivo
                    titolo="Corsi e Materie"
                    descrizione="Piano di studi, materie attive, ore settimanali e docenti responsabili"
                    percorso="/corsi-materie"
                  />
                }
              />
              <Route
                path="calendario-orari"
                element={
                  <SezioneInArrivo
                    titolo="Calendario Orari"
                    descrizione="Programmazione settimanale delle lezioni, aule e presenze"
                    percorso="/calendario-orari"
                  />
                }
              />
              <Route
                path="voti-pagelle"
                element={
                  <SezioneInArrivo
                    titolo="Voti e Pagelle"
                    descrizione="Valutazioni scritte e orali, medie e orientamento scrutinio"
                    percorso="/voti-pagelle"
                  />
                }
              />
              <Route
                path="comunicazioni"
                element={
                  <SezioneInArrivo
                    titolo="Comunicazioni"
                    descrizione="Circolari interne, avvisi alle classi e stato di lettura"
                    percorso="/comunicazioni"
                  />
                }
              />
              <Route
                path="impostazioni"
                element={
                  <RottaProtetta
                    ruoliConsentiti={["Amministratore", "Docente"]}
                  >
                    <SezioneInArrivo
                      titolo="Impostazioni"
                      descrizione="Dati dell'istituto e configurazione dei servizi attivi"
                      percorso="/impostazioni"
                    />
                  </RottaProtetta>
                }
              />
              <Route
                path="supporto"
                element={
                  <SezioneInArrivo
                    titolo="Supporto"
                    descrizione="Gestione ticket di assistenza tecnica e didattica"
                    percorso="/supporto"
                  />
                }
              />
            </Route>

            <Route path="*" element={<Vista404ConRouter />} />
          </Routes>
        </BrowserRouter>
      </GestionaleProvider>
    </AuthProvider>
  );
}

export default App;
