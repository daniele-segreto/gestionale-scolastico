import { Link, useNavigate } from "react-router-dom";
import { Icone } from "../components/Icone";
import { IntestazionePagina } from "../components/IntestazionePagina";
import { ErroreCaricamento, Loading } from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

const KPI_STILI = [
  {
    accent: "#0f766e",
    soft: "rgba(15, 118, 110, 0.12)",
    Icona: Icone.Studenti,
  },
  {
    accent: "#0369a1",
    soft: "rgba(3, 105, 161, 0.12)",
    Icona: Icone.Docenti,
  },
  {
    accent: "#b45309",
    soft: "rgba(180, 83, 9, 0.12)",
    Icona: Icone.Corsi,
  },
  {
    accent: "#c2410c",
    soft: "rgba(194, 65, 12, 0.12)",
    Icona: Icone.Ticket,
  },
];

function KpiCard({ label, value, to, linkLabel, stile, delay }) {
  const Icona = stile.Icona;
  return (
    <div
      className="scuola-kpi"
      style={{
        "--scuola-kpi-accent": stile.accent,
        "--scuola-kpi-soft": stile.soft,
        animationDelay: `${delay}ms`,
      }}
    >
      <div className="scuola-kpi-icon" aria-hidden="true">
        <Icona />
      </div>
      <div className="scuola-kpi-label">{label}</div>
      <div className="scuola-kpi-value">{value}</div>
      <Link to={to} className="scuola-kpi-link">
        {linkLabel}
        <Icone.Freccia size={14} />
      </Link>
    </div>
  );
}

// Pagina principale di sintesi del Gestionale Scolastico
export default function Dashboard() {
  const navigate = useNavigate();
  const {
    studenti,
    docenti,
    corsi,
    lezioni,
    valutazioni,
    comunicazioni,
    ticketSupporto,
    impostazioni,
    loading,
    error,
    ricaricaDati,
  } = useGestionale();

  const mediaGeneraleVoti =
    Array.isArray(valutazioni) && valutazioni.length > 0
      ? (
          valutazioni.reduce(
            (somma, item) => somma + (Number(item.media) || 0),
            0,
          ) / valutazioni.length
        ).toFixed(1)
      : "—";

  const ticketAperti = Array.isArray(ticketSupporto)
    ? ticketSupporto.filter((t) => t.stato !== "Chiuso").length
    : 0;

  return (
    <section aria-label="Dashboard principale">
      <IntestazionePagina
        titolo="Dashboard"
        sottotitolo={
          impostazioni?.nomeScuola
            ? `${impostazioni.nomeScuola} (${impostazioni.codiceMeccanografico}) · Panoramica didattica e gestionale`
            : "Panoramica generale su studenti, docenti, corsi e attività quotidiane"
        }
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Dashboard" }]}
        metaDescrizione="Dashboard del Gestionale Scolastico con indicatori chiave, lezioni del giorno, comunicazioni e ticket di supporto."
        azionePrimaria={{
          label: "Nuova Comunicazione",
          onClick: () => navigate("/comunicazioni"),
        }}
      />

      {loading && (
        <Loading messaggio="Caricamento indicatori della dashboard..." />
      )}

      {!loading && error && (
        <ErroreCaricamento messaggio={error} onRiprova={ricaricaDati} />
      )}

      {!loading && !error && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <KpiCard
                label="Studenti Registrati"
                value={studenti.length}
                to="/studenti"
                linkLabel="Vai all'elenco studenti"
                stile={KPI_STILI[0]}
                delay={40}
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <KpiCard
                label="Docenti in Organico"
                value={docenti.length}
                to="/docenti"
                linkLabel="Gestisci docenti"
                stile={KPI_STILI[1]}
                delay={90}
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <KpiCard
                label="Corsi · Media Voti"
                value={
                  <>
                    {corsi.length}{" "}
                    <span
                      className="fs-6 fw-normal"
                      style={{ color: "var(--scuola-text-muted)" }}
                    >
                      (Media: {mediaGeneraleVoti})
                    </span>
                  </>
                }
                to="/corsi-materie"
                linkLabel="Visualizza corsi e materie"
                stile={KPI_STILI[2]}
                delay={140}
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <KpiCard
                label="Ticket Supporto Aperti"
                value={ticketAperti}
                to="/supporto"
                linkLabel="Apri centro supporto"
                stile={KPI_STILI[3]}
                delay={190}
              />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-7">
              <div
                className="card border shadow-sm h-100 scuola-panel"
                style={{ animationDelay: "220ms" }}
              >
                <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                  <h2 className="h6 fw-bold mb-0">Lezioni e Orari Recenti</h2>
                  <Link to="/calendario-orari" className="scuola-kpi-link small">
                    Calendario completo
                  </Link>
                </div>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light small">
                      <tr>
                        <th scope="col">Classe</th>
                        <th scope="col">Materia</th>
                        <th scope="col">Orario / Aula</th>
                        <th scope="col">Argomento</th>
                      </tr>
                    </thead>
                    <tbody className="small">
                      {lezioni.map((lezione) => (
                        <tr key={lezione.id}>
                          <td className="fw-semibold">{lezione.classe}</td>
                          <td>{lezione.materia}</td>
                          <td>
                            {lezione.fasciaOraria || lezione.data} ·{" "}
                            <span className="text-secondary">
                              {lezione.aula || "—"}
                            </span>
                          </td>
                          <td>{lezione.argomento}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <div
                className="card border shadow-sm h-100 scuola-panel"
                style={{ animationDelay: "280ms" }}
              >
                <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                  <h2 className="h6 fw-bold mb-0">Comunicazioni e Circolari</h2>
                  <Link to="/comunicazioni" className="scuola-kpi-link small">
                    Tutte le note
                  </Link>
                </div>
                <div className="list-group list-group-flush">
                  {comunicazioni.map((com) => (
                    <div key={com.id} className="list-group-item py-3">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                        <span className="fw-semibold small">{com.oggetto}</span>
                        <span
                          className={`badge ${
                            com.stato === "Da Leggere"
                              ? "text-bg-primary"
                              : "text-bg-light border text-secondary"
                          }`}
                          style={
                            com.stato === "Da Leggere"
                              ? {
                                  backgroundColor: "var(--scuola-primary)",
                                  color: "#fff",
                                }
                              : undefined
                          }
                        >
                          {com.stato}
                        </span>
                      </div>
                      <div
                        className="text-secondary"
                        style={{ fontSize: "0.78rem" }}
                      >
                        {com.data} · Destinatari: {com.destinatari}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
