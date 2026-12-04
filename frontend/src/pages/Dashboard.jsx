import { Link, useNavigate } from "react-router-dom";
import { IntestazionePagina } from "../components/IntestazionePagina";
import { ErroreCaricamento, Loading } from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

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

    // Calcola una media indicativa dei voti quando presenti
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
                    {/* Riga KPI principali */}
                    <div className="row g-3 mb-4">
                        <div className="col-12 col-sm-6 col-xl-3">
                            <div className="card border shadow-sm h-100">
                                <div className="card-body">
                                    <div className="text-secondary small fw-medium mb-1">
                                        Studenti Registrati
                                    </div>
                                    <div className="h3 fw-bold mb-2">{studenti.length}</div>
                                    <Link
                                        to="/studenti"
                                        className="small text-decoration-none fw-medium"
                                        style={{ color: "#2563EB" }}
                                    >
                                        Vai all&apos;elenco studenti →
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className="col-12 col-sm-6 col-xl-3">
                            <div className="card border shadow-sm h-100">
                                <div className="card-body">
                                    <div className="text-secondary small fw-medium mb-1">
                                        Docenti in Organico
                                    </div>
                                    <div className="h3 fw-bold mb-2">{docenti.length}</div>
                                    <Link
                                        to="/docenti"
                                        className="small text-decoration-none fw-medium"
                                        style={{ color: "#2563EB" }}
                                    >
                                        Gestisci docenti →
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className="col-12 col-sm-6 col-xl-3">
                            <div className="card border shadow-sm h-100">
                                <div className="card-body">
                                    <div className="text-secondary small fw-medium mb-1">
                                        Corsi Attivi · Media Voti
                                    </div>
                                    <div className="h3 fw-bold mb-2">
                                        {corsi.length}{" "}
                                        <span className="fs-6 fw-normal text-secondary">
                                            (Media: {mediaGeneraleVoti})
                                        </span>
                                    </div>
                                    <Link
                                        to="/corsi-materie"
                                        className="small text-decoration-none fw-medium"
                                        style={{ color: "#2563EB" }}
                                    >
                                        Visualizza corsi e materie →
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className="col-12 col-sm-6 col-xl-3">
                            <div className="card border shadow-sm h-100">
                                <div className="card-body">
                                    <div className="text-secondary small fw-medium mb-1">
                                        Ticket Supporto Aperti
                                    </div>
                                    <div className="h3 fw-bold mb-2">{ticketAperti}</div>
                                    <Link
                                        to="/supporto"
                                        className="small text-decoration-none fw-medium"
                                        style={{ color: "#2563EB" }}
                                    >
                                        Apri centro supporto →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sezione centrale: Lezioni in programma e Comunicazioni recenti */}
                    <div className="row g-4">
                        <div className="col-12 col-lg-7">
                            <div className="card border shadow-sm h-100">
                                <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                                    <h2 className="h6 fw-bold mb-0">Lezioni e Orari Recenti</h2>
                                    <Link
                                        to="/calendario-orari"
                                        className="small text-decoration-none fw-medium"
                                        style={{ color: "#2563EB" }}
                                    >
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
                            <div className="card border shadow-sm h-100">
                                <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                                    <h2 className="h6 fw-bold mb-0">Comunicazioni e Circolari</h2>
                                    <Link
                                        to="/comunicazioni"
                                        className="small text-decoration-none fw-medium"
                                        style={{ color: "#2563EB" }}
                                    >
                                        Tutte le note
                                    </Link>
                                </div>
                                <div className="list-group list-group-flush">
                                    {comunicazioni.map((com) => (
                                        <div key={com.id} className="list-group-item py-3">
                                            <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                                                <span className="fw-semibold small">{com.oggetto}</span>
                                                <span
                                                    className={`badge ${com.stato === "Da Leggere"
                                                            ? "text-bg-primary"
                                                            : "text-bg-light border text-secondary"
                                                        }`}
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
