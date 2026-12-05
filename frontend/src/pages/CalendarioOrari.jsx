import { useMemo, useState } from "react";
import { FormLezione } from "../components/FormLezione";
import { IntestazionePagina } from "../components/IntestazionePagina";
import {
    ErroreCaricamento,
    ListaVuota,
    Loading,
} from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

const GIORNI_SETTIMANA = [
    "Lunedì",
    "Martedì",
    "Mercoledì",
    "Giovedì",
    "Venerdì",
];

const FASCE_ORARIE = [
    "08:00 - 09:00",
    "09:00 - 10:00",
    "10:00 - 11:00",
    "11:00 - 12:00",
    "12:00 - 13:00",
    "13:00 - 14:00",
];

// Pagina di programmazione settimanale delle lezioni con filtri Classe/Aula, griglia e CRUD
export default function CalendarioOrari() {
    const {
        lezioni,
        loading,
        error,
        ricaricaDati,
        aggiungiRecord,
        modificaRecord,
        rimuoviRecord,
    } = useGestionale();

    const [testoRicerca, setTestoRicerca] = useState("");
    const [filtroClasse, setFiltroClasse] = useState("TUTTE");
    const [filtroAula, setFiltroAula] = useState("TUTTE");
    const [filtroGiorno, setFiltroGiorno] = useState("TUTTI");

    const [mostraForm, setMostraForm] = useState(false);
    const [lezioneInModifica, setLezioneInModifica] = useState(null);
    const [lezioneDettaglio, setLezioneDettaglio] = useState(null);
    const [inSalvataggio, setInSalvataggio] = useState(false);
    const [messaggioEsito, setMessaggioEsito] = useState("");
    const [erroreAzione, setErroreAzione] = useState("");

    const classiDisponibili = useMemo(() => {
        const insiemeClassi = new Set(
            (lezioni || []).map((l) => l.classe).filter(Boolean),
        );
        return ["TUTTE", ...Array.from(insiemeClassi).sort()];
    }, [lezioni]);

    const auleDisponibili = useMemo(() => {
        const insiemeAule = new Set(
            (lezioni || []).map((l) => l.aula).filter(Boolean),
        );
        return ["TUTTE", ...Array.from(insiemeAule).sort()];
    }, [lezioni]);

    const lezioniFiltrate = useMemo(() => {
        const q = testoRicerca.trim().toLowerCase();

        return (lezioni || []).filter((item) => {
            const corrispondeClasse =
                filtroClasse === "TUTTE" || item.classe === filtroClasse;
            const corrispondeAula =
                filtroAula === "TUTTE" || item.aula === filtroAula;
            const corrispondeGiorno =
                filtroGiorno === "TUTTI" || (item.giorno || "Lunedì") === filtroGiorno;

            if (!corrispondeClasse || !corrispondeAula || !corrispondeGiorno) {
                return false;
            }

            if (!q) return true;

            const campiRicerca = [
                item.id,
                item.data,
                item.giorno,
                item.fasciaOraria,
                item.classe,
                item.materia,
                item.aula,
                item.argomento,
                item.presenze,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return campiRicerca.includes(q);
        });
    }, [lezioni, testoRicerca, filtroClasse, filtroAula, filtroGiorno]);

    // Mappa le lezioni filtrate per chiave "Giorno|FasciaOraria" per la griglia settimanale
    const mappaGrigliaSettimanale = useMemo(() => {
        const mappa = new Map();
        for (const lezione of lezioniFiltrate) {
            const giorno = lezione.giorno || "Lunedì";
            const fascia = lezione.fasciaOraria || "08:00 - 09:00";
            const chiave = `${giorno}|${fascia}`;
            const elencoEsistente = mappa.get(chiave) || [];
            mappa.set(chiave, [...elencoEsistente, lezione]);
        }
        return mappa;
    }, [lezioniFiltrate]);

    const apriNuovaLezione = () => {
        setLezioneInModifica(null);
        setMostraForm(true);
        setErroreAzione("");
    };

    const apriModificaLezione = (recordLezione) => {
        setLezioneInModifica(recordLezione);
        setMostraForm(true);
        setErroreAzione("");
    };

    const chiudiForm = () => {
        setMostraForm(false);
        setLezioneInModifica(null);
        setErroreAzione("");
    };

    const gestisciSalvataggioLezione = async (payload, isModifica) => {
        setInSalvataggio(true);
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            if (isModifica && lezioneInModifica?.id) {
                const campiAggiornati = {
                    data: payload.data,
                    giorno: payload.giorno,
                    fasciaOraria: payload.fasciaOraria,
                    classe: payload.classe,
                    materia: payload.materia,
                    aula: payload.aula,
                    argomento: payload.argomento,
                    presenze: payload.presenze,
                };
                await modificaRecord("lezioni", lezioneInModifica.id, campiAggiornati);
                setMessaggioEsito(
                    `Lezione di ${payload.materia} (${lezioneInModifica.id}) aggiornata correttamente.`,
                );
                if (lezioneDettaglio?.id === lezioneInModifica.id) {
                    setLezioneDettaglio({ ...lezioneInModifica, ...campiAggiornati });
                }
            } else {
                await aggiungiRecord("lezioni", payload);
                setMessaggioEsito(
                    `Lezione di ${payload.materia} (${payload.id}) aggiunta al calendario.`,
                );
            }

            setMostraForm(false);
            setLezioneInModifica(null);
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile salvare la lezione selezionata.",
            );
        } finally {
            setInSalvataggio(false);
        }
    };

    const gestisciEliminazioneLezione = async (recordLezione) => {
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            await rimuoviRecord("lezioni", recordLezione.id);
            if (lezioneDettaglio?.id === recordLezione.id) {
                setLezioneDettaglio(null);
            }
            if (lezioneInModifica?.id === recordLezione.id) {
                setLezioneInModifica(null);
                setMostraForm(false);
            }
            setMessaggioEsito(
                `Lezione ${recordLezione.id} (${recordLezione.materia}) rimossa dall'orario.`,
            );
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile eliminare la lezione selezionata.",
            );
        }
    };

    const reimpostaFiltri = () => {
        setTestoRicerca("");
        setFiltroClasse("TUTTE");
        setFiltroAula("TUTTE");
        setFiltroGiorno("TUTTI");
    };

    const ciSonoFiltriAttivi =
        Boolean(testoRicerca.trim()) ||
        filtroClasse !== "TUTTE" ||
        filtroAula !== "TUTTE" ||
        filtroGiorno !== "TUTTI";

    return (
        <section aria-label="Calendario orari e programmazione lezioni">
            <IntestazionePagina
                titolo="Calendario Orari"
                sottotitolo="Programmazione settimanale delle lezioni, aule assegnate, argomenti e presenze"
                breadcrumb={[{ label: "Home", to: "/" }, { label: "Calendario Orari" }]}
                metaDescrizione="Calendario orari settimanale del Gestionale Scolastico con filtri per classe, aula e giorno e gestione lezioni."
                azionePrimaria={{
                    label: "+ Nuova Lezione",
                    onClick: apriNuovaLezione,
                }}
            />

            {messaggioEsito && (
                <div
                    role="status"
                    aria-live="polite"
                    className="alert alert-success alert-dismissible fade show py-2 small"
                >
                    {messaggioEsito}
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Chiudi avviso"
                        onClick={() => setMessaggioEsito("")}
                    />
                </div>
            )}

            {erroreAzione && (
                <div role="alert" className="alert alert-danger py-2 small">
                    {erroreAzione}
                </div>
            )}

            {mostraForm && (
                <div className="card border shadow-sm mb-4">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            {lezioneInModifica
                                ? `Modifica Lezione · ${lezioneInModifica.materia} (${lezioneInModifica.id})`
                                : "Nuova Lezione in Calendario"}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi modulo lezione"
                            onClick={chiudiForm}
                        />
                    </div>
                    <div className="card-body">
                        <FormLezione
                            lezioneIniziale={lezioneInModifica}
                            onSalva={gestisciSalvataggioLezione}
                            onAnnulla={chiudiForm}
                            inSalvataggio={inSalvataggio}
                        />
                    </div>
                </div>
            )}

            {/* Barra filtri e ricerca */}
            <div className="card border shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3 align-items-end">
                        <div className="col-12 col-md-4">
                            <label
                                htmlFor="filtro-ricerca-lezioni"
                                className="form-label small fw-semibold"
                            >
                                Ricerca (materia, argomento, codice)
                            </label>
                            <input
                                id="filtro-ricerca-lezioni"
                                type="search"
                                className="form-control form-control-sm"
                                placeholder="Cerca materia, argomento o codice..."
                                value={testoRicerca}
                                onChange={(e) => setTestoRicerca(e.target.value)}
                            />
                        </div>

                        <div className="col-12 col-sm-4 col-md-2">
                            <label
                                htmlFor="filtro-classe-lezioni"
                                className="form-label small fw-semibold"
                            >
                                Classe
                            </label>
                            <select
                                id="filtro-classe-lezioni"
                                className="form-select form-select-sm"
                                value={filtroClasse}
                                onChange={(e) => setFiltroClasse(e.target.value)}
                            >
                                {classiDisponibili.map((classe) => (
                                    <option key={classe} value={classe}>
                                        {classe === "TUTTE"
                                            ? "Tutte le classi"
                                            : `Classe ${classe}`}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-4 col-md-2">
                            <label
                                htmlFor="filtro-aula-lezioni"
                                className="form-label small fw-semibold"
                            >
                                Aula
                            </label>
                            <select
                                id="filtro-aula-lezioni"
                                className="form-select form-select-sm"
                                value={filtroAula}
                                onChange={(e) => setFiltroAula(e.target.value)}
                            >
                                {auleDisponibili.map((aula) => (
                                    <option key={aula} value={aula}>
                                        {aula === "TUTTE" ? "Tutte le aule" : aula}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-4 col-md-2">
                            <label
                                htmlFor="filtro-giorno-lezioni"
                                className="form-label small fw-semibold"
                            >
                                Giorno
                            </label>
                            <select
                                id="filtro-giorno-lezioni"
                                className="form-select form-select-sm"
                                value={filtroGiorno}
                                onChange={(e) => setFiltroGiorno(e.target.value)}
                            >
                                <option value="TUTTI">Tutti i giorni</option>
                                {GIORNI_SETTIMANA.map((giorno) => (
                                    <option key={giorno} value={giorno}>
                                        {giorno}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-md-2 d-flex justify-content-md-end">
                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm w-100"
                                onClick={reimpostaFiltri}
                                disabled={!ciSonoFiltriAttivi}
                            >
                                Reset filtri
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {loading && <Loading messaggio="Caricamento calendario orari..." />}

            {!loading && error && (
                <ErroreCaricamento messaggio={error} onRiprova={ricaricaDati} />
            )}

            {!loading && !error && lezioniFiltrate.length === 0 && (
                <ListaVuota
                    titolo={
                        ciSonoFiltriAttivi
                            ? "Nessuna lezione corrisponde ai filtri"
                            : "Nessuna lezione programmata"
                    }
                    descrizione={
                        ciSonoFiltriAttivi
                            ? "Provi a modificare i filtri selezionati o a reimpostarli."
                            : "Può aggiungere la prima lezione tramite il pulsante dedicato."
                    }
                    azione={
                        ciSonoFiltriAttivi
                            ? { label: "Reimposta filtri", onClick: reimpostaFiltri }
                            : { label: "+ Nuova Lezione", onClick: apriNuovaLezione }
                    }
                />
            )}

            {!loading && !error && lezioniFiltrate.length > 0 && (
                <>
                    {/* Griglia settimanale Lunedì-Venerdì */}
                    <div className="card border shadow-sm mb-4">
                        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                            <h2 className="h6 fw-bold mb-0">
                                Griglia Oraria Settimanale (08:00 – 14:00)
                            </h2>
                            <span className="text-secondary small">
                                Lezioni visualizzate: {lezioniFiltrate.length}
                            </span>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-bordered align-top mb-0">
                                <thead className="table-light small">
                                    <tr>
                                        <th scope="col" style={{ width: "120px" }}>
                                            Fascia Oraria
                                        </th>
                                        {GIORNI_SETTIMANA.map((giorno) => (
                                            <th key={giorno} scope="col">
                                                {giorno}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="small">
                                    {FASCE_ORARIE.map((fascia) => (
                                        <tr key={fascia}>
                                            <td className="fw-semibold text-secondary text-nowrap">
                                                {fascia}
                                            </td>
                                            {GIORNI_SETTIMANA.map((giorno) => {
                                                const celleLezioni =
                                                    mappaGrigliaSettimanale.get(`${giorno}|${fascia}`) ||
                                                    [];

                                                return (
                                                    <td
                                                        key={`${giorno}-${fascia}`}
                                                        style={{ minWidth: "150px" }}
                                                    >
                                                        {celleLezioni.length === 0 ? (
                                                            <span className="text-secondary text-opacity-50">
                                                                —
                                                            </span>
                                                        ) : (
                                                            <div className="d-flex flex-column gap-2">
                                                                {celleLezioni.map((lez) => (
                                                                    <div
                                                                        key={lez.id}
                                                                        className="p-2 rounded border bg-primary-subtle border-primary-subtle"
                                                                    >
                                                                        <div className="d-flex justify-content-between align-items-center gap-1 mb-1">
                                                                            <span className="fw-bold text-primary">
                                                                                {lez.materia}
                                                                            </span>
                                                                            <span className="badge text-bg-light border text-dark">
                                                                                {lez.classe}
                                                                            </span>
                                                                        </div>
                                                                        <div
                                                                            className="text-dark mb-1"
                                                                            style={{ fontSize: "0.78rem" }}
                                                                        >
                                                                            {lez.argomento}
                                                                        </div>
                                                                        <div
                                                                            className="text-secondary d-flex justify-content-between align-items-center"
                                                                            style={{ fontSize: "0.74rem" }}
                                                                        >
                                                                            <span>{lez.aula || "Aula n.d."}</span>
                                                                            <button
                                                                                type="button"
                                                                                className="btn btn-link btn-sm p-0 text-decoration-none"
                                                                                onClick={() => setLezioneDettaglio(lez)}
                                                                            >
                                                                                Dettagli
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Registro tabellare dettagliato per azioni rapide CRUD */}
                    <div className="card border shadow-sm">
                        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                            <h2 className="h6 fw-bold mb-0">
                                Elenco Lezioni Programmate ({lezioniFiltrate.length})
                            </h2>
                            <span className="text-secondary small">
                                Totale in archivio: {(lezioni || []).length}
                            </span>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light small">
                                    <tr>
                                        <th scope="col">Codice</th>
                                        <th scope="col">Giorno / Orario</th>
                                        <th scope="col">Classe</th>
                                        <th scope="col">Materia</th>
                                        <th scope="col">Aula</th>
                                        <th scope="col">Argomento</th>
                                        <th scope="col" className="text-end">
                                            Azioni
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="small">
                                    {lezioniFiltrate.map((recordLezione) => (
                                        <tr key={recordLezione.id}>
                                            <td className="fw-semibold text-secondary">
                                                {recordLezione.id}
                                            </td>
                                            <td>
                                                <div className="fw-semibold">
                                                    {recordLezione.giorno || "Lunedì"}
                                                </div>
                                                <div
                                                    className="text-secondary"
                                                    style={{ fontSize: "0.78rem" }}
                                                >
                                                    {recordLezione.fasciaOraria || recordLezione.data}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="badge text-bg-light border text-dark">
                                                    {recordLezione.classe}
                                                </span>
                                            </td>
                                            <td className="fw-semibold">{recordLezione.materia}</td>
                                            <td>{recordLezione.aula || "—"}</td>
                                            <td>{recordLezione.argomento}</td>
                                            <td className="text-end">
                                                <div className="d-inline-flex gap-1">
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-secondary btn-sm"
                                                        onClick={() => setLezioneDettaglio(recordLezione)}
                                                    >
                                                        Dettagli
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-primary btn-sm"
                                                        onClick={() => apriModificaLezione(recordLezione)}
                                                    >
                                                        Modifica
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-danger btn-sm"
                                                        onClick={() =>
                                                            gestisciEliminazioneLezione(recordLezione)
                                                        }
                                                    >
                                                        Elimina
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {lezioneDettaglio && (
                <div
                    className="card border shadow-sm mt-4"
                    aria-label="Dettaglio lezione"
                >
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Dettaglio Lezione · {lezioneDettaglio.materia} (
                            {lezioneDettaglio.id})
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi scheda dettaglio lezione"
                            onClick={() => setLezioneDettaglio(null)}
                        />
                    </div>
                    <div className="card-body small">
                        <div className="row g-3">
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Giorno e Orario</div>
                                <div className="fw-semibold">
                                    {lezioneDettaglio.giorno || "Lunedì"} ·{" "}
                                    {lezioneDettaglio.fasciaOraria || "—"}
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Classe e Aula</div>
                                <div className="fw-semibold">
                                    {lezioneDettaglio.classe} · {lezioneDettaglio.aula || "—"}
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Data Riferimento</div>
                                <div className="fw-semibold">
                                    {lezioneDettaglio.data || "—"}
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Presenze</div>
                                <div className="fw-semibold">
                                    {lezioneDettaglio.presenze || "—"}
                                </div>
                            </div>
                            <div className="col-12">
                                <div className="text-secondary">Argomento</div>
                                <div className="fw-semibold">{lezioneDettaglio.argomento}</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
