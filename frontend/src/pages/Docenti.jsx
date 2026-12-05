import { useMemo, useState } from "react";
import { FormDocente } from "../components/FormDocente";
import { IntestazionePagina } from "../components/IntestazionePagina";
import {
    ErroreCaricamento,
    ListaVuota,
    Loading,
} from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

function badgeClasseStatoDocente(stato) {
    switch (stato) {
        case "Attivo":
            return "text-bg-success-subtle text-success border border-success-subtle";
        case "In Congedo":
            return "text-bg-warning-subtle text-warning-emphasis border border-warning-subtle";
        default:
            return "text-bg-secondary-subtle text-secondary border";
    }
}

// Pagina di gestione organico docenti con ricerca, filtri e operazioni CRUD
export default function Docenti() {
    const {
        docenti,
        loading,
        error,
        ricaricaDati,
        aggiungiRecord,
        modificaRecord,
        rimuoviRecord,
    } = useGestionale();

    const [testoRicerca, setTestoRicerca] = useState("");
    const [filtroMateria, setFiltroMateria] = useState("TUTTE");
    const [filtroStato, setFiltroStato] = useState("TUTTI");

    const [mostraForm, setMostraForm] = useState(false);
    const [docenteInModifica, setDocenteInModifica] = useState(null);
    const [docenteDettaglio, setDocenteDettaglio] = useState(null);
    const [inSalvataggio, setInSalvataggio] = useState(false);
    const [messaggioEsito, setMessaggioEsito] = useState("");
    const [erroreAzione, setErroreAzione] = useState("");

    const materieDisponibili = useMemo(() => {
        const insiemeMaterie = new Set(
            (docenti || []).map((d) => d.materiaPrincipale).filter(Boolean),
        );
        return ["TUTTE", ...Array.from(insiemeMaterie).sort()];
    }, [docenti]);

    const docentiFiltrati = useMemo(() => {
        const q = testoRicerca.trim().toLowerCase();

        return (docenti || []).filter((item) => {
            const corrispondeMateria =
                filtroMateria === "TUTTE" || item.materiaPrincipale === filtroMateria;
            const corrispondeStato =
                filtroStato === "TUTTI" || item.stato === filtroStato;

            if (!corrispondeMateria || !corrispondeStato) {
                return false;
            }

            if (!q) return true;

            const campiRicerca = [
                item.id,
                item.docente,
                item.materiaPrincipale,
                item.classiAssegnate,
                item.stato,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return campiRicerca.includes(q);
        });
    }, [docenti, testoRicerca, filtroMateria, filtroStato]);

    const apriNuovoDocente = () => {
        setDocenteInModifica(null);
        setMostraForm(true);
        setErroreAzione("");
    };

    const apriModificaDocente = (recordDocente) => {
        setDocenteInModifica(recordDocente);
        setMostraForm(true);
        setErroreAzione("");
    };

    const chiudiForm = () => {
        setMostraForm(false);
        setDocenteInModifica(null);
        setErroreAzione("");
    };

    const gestisciSalvataggioDocente = async (payload, isModifica) => {
        setInSalvataggio(true);
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            if (isModifica && docenteInModifica?.id) {
                const campiAggiornati = {
                    docente: payload.docente,
                    materiaPrincipale: payload.materiaPrincipale,
                    classiAssegnate: payload.classiAssegnate,
                    oreSettimanali: payload.oreSettimanali,
                    stato: payload.stato,
                };
                await modificaRecord("docenti", docenteInModifica.id, campiAggiornati);
                setMessaggioEsito(
                    `Scheda di ${payload.docente} (${docenteInModifica.id}) aggiornata correttamente.`,
                );
                if (docenteDettaglio?.id === docenteInModifica.id) {
                    setDocenteDettaglio({ ...docenteInModifica, ...campiAggiornati });
                }
            } else {
                await aggiungiRecord("docenti", payload);
                setMessaggioEsito(
                    `Docente ${payload.docente} (${payload.id}) aggiunto all'organico.`,
                );
            }

            setMostraForm(false);
            setDocenteInModifica(null);
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile salvare i dati del docente.",
            );
        } finally {
            setInSalvataggio(false);
        }
    };

    const gestisciEliminazioneDocente = async (recordDocente) => {
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            await rimuoviRecord("docenti", recordDocente.id);
            if (docenteDettaglio?.id === recordDocente.id) {
                setDocenteDettaglio(null);
            }
            if (docenteInModifica?.id === recordDocente.id) {
                setDocenteInModifica(null);
                setMostraForm(false);
            }
            setMessaggioEsito(
                `Record di ${recordDocente.docente} (${recordDocente.id}) rimosso dall'organico.`,
            );
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile eliminare il record del docente.",
            );
        }
    };

    const reimpostaFiltri = () => {
        setTestoRicerca("");
        setFiltroMateria("TUTTE");
        setFiltroStato("TUTTI");
    };

    const ciSonoFiltriAttivi =
        Boolean(testoRicerca.trim()) ||
        filtroMateria !== "TUTTE" ||
        filtroStato !== "TUTTI";

    return (
        <section aria-label="Gestione organico docenti">
            <IntestazionePagina
                titolo="Docenti"
                sottotitolo="Organico docenti, cattedre principali, classi assegnate, ore settimanali e stato servizio"
                breadcrumb={[{ label: "Home", to: "/" }, { label: "Docenti" }]}
                metaDescrizione="Gestione dell'organico docenti con ricerca, filtri per materia e stato e operazioni di inserimento, modifica ed eliminazione."
                azionePrimaria={{
                    label: "+ Nuovo Docente",
                    onClick: apriNuovoDocente,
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
                            {docenteInModifica
                                ? `Modifica Docente · ${docenteInModifica.docente} (${docenteInModifica.id})`
                                : "Nuovo Docente"}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi modulo docente"
                            onClick={chiudiForm}
                        />
                    </div>
                    <div className="card-body">
                        <FormDocente
                            docenteIniziale={docenteInModifica}
                            onSalva={gestisciSalvataggioDocente}
                            onAnnulla={chiudiForm}
                            inSalvataggio={inSalvataggio}
                        />
                    </div>
                </div>
            )}

            <div className="card border shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3 align-items-end">
                        <div className="col-12 col-md-5">
                            <label
                                htmlFor="filtro-ricerca-docenti"
                                className="form-label small fw-semibold"
                            >
                                Ricerca (codice, docente, classi)
                            </label>
                            <input
                                id="filtro-ricerca-docenti"
                                type="search"
                                className="form-control form-control-sm"
                                placeholder="Cerca per nome, codice o classi assegnate..."
                                value={testoRicerca}
                                onChange={(e) => setTestoRicerca(e.target.value)}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-3">
                            <label
                                htmlFor="filtro-materia-docenti"
                                className="form-label small fw-semibold"
                            >
                                Materia Principale
                            </label>
                            <select
                                id="filtro-materia-docenti"
                                className="form-select form-select-sm"
                                value={filtroMateria}
                                onChange={(e) => setFiltroMateria(e.target.value)}
                            >
                                {materieDisponibili.map((materia) => (
                                    <option key={materia} value={materia}>
                                        {materia === "TUTTE" ? "Tutte le materie" : materia}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="filtro-stato-docenti"
                                className="form-label small fw-semibold"
                            >
                                Stato
                            </label>
                            <select
                                id="filtro-stato-docenti"
                                className="form-select form-select-sm"
                                value={filtroStato}
                                onChange={(e) => setFiltroStato(e.target.value)}
                            >
                                <option value="TUTTI">Tutti gli stati</option>
                                <option value="Attivo">Attivo</option>
                                <option value="In Congedo">In Congedo</option>
                                <option value="Supplenza">Supplenza</option>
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

            {loading && <Loading messaggio="Caricamento organico docenti..." />}

            {!loading && error && (
                <ErroreCaricamento messaggio={error} onRiprova={ricaricaDati} />
            )}

            {!loading && !error && docentiFiltrati.length === 0 && (
                <ListaVuota
                    titolo={
                        ciSonoFiltriAttivi
                            ? "Nessun docente corrisponde ai filtri"
                            : "Nessun docente in organico"
                    }
                    descrizione={
                        ciSonoFiltriAttivi
                            ? "Provi a modificare i criteri di ricerca o a reimpostare i filtri."
                            : "Può aggiungere il primo docente tramite il pulsante dedicato."
                    }
                    azione={
                        ciSonoFiltriAttivi
                            ? { label: "Reimposta filtri", onClick: reimpostaFiltri }
                            : { label: "+ Nuovo Docente", onClick: apriNuovoDocente }
                    }
                />
            )}

            {!loading && !error && docentiFiltrati.length > 0 && (
                <div className="card border shadow-sm">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Elenco Docenti ({docentiFiltrati.length})
                        </h2>
                        <span className="text-secondary small">
                            Totale in organico: {docenti.length}
                        </span>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light small">
                                <tr>
                                    <th scope="col">Codice</th>
                                    <th scope="col">Docente</th>
                                    <th scope="col">Materia Principale</th>
                                    <th scope="col">Classi Assegnate</th>
                                    <th scope="col">Ore / Sett.</th>
                                    <th scope="col">Stato</th>
                                    <th scope="col" className="text-end">
                                        Azioni
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="small">
                                {docentiFiltrati.map((recordDocente) => (
                                    <tr key={recordDocente.id}>
                                        <td className="fw-semibold text-secondary">
                                            {recordDocente.id}
                                        </td>
                                        <td className="fw-semibold">{recordDocente.docente}</td>
                                        <td>{recordDocente.materiaPrincipale}</td>
                                        <td>{recordDocente.classiAssegnate}</td>
                                        <td className="fw-semibold">
                                            {recordDocente.oreSettimanali}h
                                        </td>
                                        <td>
                                            <span
                                                className={`badge ${badgeClasseStatoDocente(recordDocente.stato)}`}
                                            >
                                                {recordDocente.stato}
                                            </span>
                                        </td>
                                        <td className="text-end">
                                            <div className="d-inline-flex gap-1">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => setDocenteDettaglio(recordDocente)}
                                                >
                                                    Dettagli
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={() => apriModificaDocente(recordDocente)}
                                                >
                                                    Modifica
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() =>
                                                        gestisciEliminazioneDocente(recordDocente)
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
            )}

            {docenteDettaglio && (
                <div
                    className="card border shadow-sm mt-4"
                    aria-label="Dettaglio docente"
                >
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Scheda Docente · {docenteDettaglio.docente}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi scheda dettaglio"
                            onClick={() => setDocenteDettaglio(null)}
                        />
                    </div>
                    <div className="card-body small">
                        <div className="row g-3">
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Codice</div>
                                <div className="fw-semibold">{docenteDettaglio.id}</div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Materia Principale</div>
                                <div className="fw-semibold">
                                    {docenteDettaglio.materiaPrincipale}
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Ore Settimanali</div>
                                <div className="fw-semibold">
                                    {docenteDettaglio.oreSettimanali} ore
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Stato Servizio</div>
                                <div>
                                    <span
                                        className={`badge ${badgeClasseStatoDocente(docenteDettaglio.stato)}`}
                                    >
                                        {docenteDettaglio.stato}
                                    </span>
                                </div>
                            </div>
                            <div className="col-12">
                                <div className="text-secondary">Classi Assegnate</div>
                                <div className="fw-semibold">
                                    {docenteDettaglio.classiAssegnate}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
