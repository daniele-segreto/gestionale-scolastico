import { useMemo, useState } from "react";
import { FormCorso } from "../components/FormCorso";
import { IntestazionePagina } from "../components/IntestazionePagina";
import {
    ErroreCaricamento,
    ListaVuota,
    Loading,
} from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

function badgeClasseStatoCorso(stato) {
    switch (stato) {
        case "Attivo":
            return "text-bg-success-subtle text-success border border-success-subtle";
        case "In Programmazione":
            return "text-bg-warning-subtle text-warning-emphasis border border-warning-subtle";
        default:
            return "text-bg-secondary-subtle text-secondary border";
    }
}

// Pagina di gestione corsi e materie con ricerca, filtri e CRUD completo
export default function CorsiMaterie() {
    const {
        corsi,
        loading,
        error,
        ricaricaDati,
        aggiungiRecord,
        modificaRecord,
        rimuoviRecord,
    } = useGestionale();

    const [testoRicerca, setTestoRicerca] = useState("");
    const [filtroDocente, setFiltroDocente] = useState("TUTTI");
    const [filtroStato, setFiltroStato] = useState("TUTTI");

    const [mostraForm, setMostraForm] = useState(false);
    const [corsoInModifica, setCorsoInModifica] = useState(null);
    const [corsoDettaglio, setCorsoDettaglio] = useState(null);
    const [inSalvataggio, setInSalvataggio] = useState(false);
    const [messaggioEsito, setMessaggioEsito] = useState("");
    const [erroreAzione, setErroreAzione] = useState("");

    const docentiDisponibili = useMemo(() => {
        const insiemeDocenti = new Set(
            (corsi || []).map((c) => c.docenteResponsabile).filter(Boolean),
        );
        return ["TUTTI", ...Array.from(insiemeDocenti).sort()];
    }, [corsi]);

    const corsiFiltrati = useMemo(() => {
        const q = testoRicerca.trim().toLowerCase();

        return (corsi || []).filter((item) => {
            const corrispondeDocente =
                filtroDocente === "TUTTI" || item.docenteResponsabile === filtroDocente;
            const corrispondeStato =
                filtroStato === "TUTTI" || item.stato === filtroStato;

            if (!corrispondeDocente || !corrispondeStato) {
                return false;
            }

            if (!q) return true;

            const campiRicerca = [
                item.id,
                item.materia,
                item.classiAssociate,
                item.docenteResponsabile,
                item.oreSettimanali,
                item.stato,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return campiRicerca.includes(q);
        });
    }, [corsi, testoRicerca, filtroDocente, filtroStato]);

    const apriNuovoCorso = () => {
        setCorsoInModifica(null);
        setMostraForm(true);
        setErroreAzione("");
    };

    const apriModificaCorso = (recordCorso) => {
        setCorsoInModifica(recordCorso);
        setMostraForm(true);
        setErroreAzione("");
    };

    const chiudiForm = () => {
        setMostraForm(false);
        setCorsoInModifica(null);
        setErroreAzione("");
    };

    const gestisciSalvataggioCorso = async (payload, isModifica) => {
        setInSalvataggio(true);
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            if (isModifica && corsoInModifica?.id) {
                const campiAggiornati = {
                    materia: payload.materia,
                    classiAssociate: payload.classiAssociate,
                    docenteResponsabile: payload.docenteResponsabile,
                    oreSettimanali: payload.oreSettimanali,
                    stato: payload.stato,
                };
                await modificaRecord("corsi", corsoInModifica.id, campiAggiornati);
                setMessaggioEsito(
                    `Corso ${payload.materia} (${corsoInModifica.id}) aggiornato correttamente.`,
                );
                if (corsoDettaglio?.id === corsoInModifica.id) {
                    setCorsoDettaglio({ ...corsoInModifica, ...campiAggiornati });
                }
            } else {
                await aggiungiRecord("corsi", payload);
                setMessaggioEsito(
                    `Corso ${payload.materia} (${payload.id}) aggiunto al piano didattico.`,
                );
            }

            setMostraForm(false);
            setCorsoInModifica(null);
        } catch (err) {
            setErroreAzione(err?.message || "Impossibile salvare i dati del corso.");
        } finally {
            setInSalvataggio(false);
        }
    };

    const gestisciEliminazioneCorso = async (recordCorso) => {
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            await rimuoviRecord("corsi", recordCorso.id);
            if (corsoDettaglio?.id === recordCorso.id) {
                setCorsoDettaglio(null);
            }
            if (corsoInModifica?.id === recordCorso.id) {
                setCorsoInModifica(null);
                setMostraForm(false);
            }
            setMessaggioEsito(
                `Corso ${recordCorso.materia} (${recordCorso.id}) rimosso dall'elenco.`,
            );
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile eliminare il corso selezionato.",
            );
        }
    };

    const reimpostaFiltri = () => {
        setTestoRicerca("");
        setFiltroDocente("TUTTI");
        setFiltroStato("TUTTI");
    };

    const ciSonoFiltriAttivi =
        Boolean(testoRicerca.trim()) ||
        filtroDocente !== "TUTTI" ||
        filtroStato !== "TUTTI";

    const corsiAttiviCount = (corsi || []).filter(
        (c) => c.stato === "Attivo",
    ).length;

    return (
        <section aria-label="Gestione corsi e materie">
            <IntestazionePagina
                titolo="Corsi e Materie"
                sottotitolo="Piano di studi, materie attive, classi associate, monte ore settimanale e docenti responsabili"
                breadcrumb={[{ label: "Home", to: "/" }, { label: "Corsi e Materie" }]}
                metaDescrizione="Gestione corsi e materie scolastiche con ricerca, filtri per docente e stato e operazioni CRUD."
                azionePrimaria={{
                    label: "+ Nuovo Corso",
                    onClick: apriNuovoCorso,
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
                            {corsoInModifica
                                ? `Modifica Corso · ${corsoInModifica.materia} (${corsoInModifica.id})`
                                : "Nuovo Corso / Materia"}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi modulo corso"
                            onClick={chiudiForm}
                        />
                    </div>
                    <div className="card-body">
                        <FormCorso
                            corsoIniziale={corsoInModifica}
                            onSalva={gestisciSalvataggioCorso}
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
                                htmlFor="filtro-ricerca-corsi"
                                className="form-label small fw-semibold"
                            >
                                Ricerca (codice, materia, classi, docente)
                            </label>
                            <input
                                id="filtro-ricerca-corsi"
                                type="search"
                                className="form-control form-control-sm"
                                placeholder="Cerca per materia, codice o classi..."
                                value={testoRicerca}
                                onChange={(e) => setTestoRicerca(e.target.value)}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-3">
                            <label
                                htmlFor="filtro-docente-corsi"
                                className="form-label small fw-semibold"
                            >
                                Docente Responsabile
                            </label>
                            <select
                                id="filtro-docente-corsi"
                                className="form-select form-select-sm"
                                value={filtroDocente}
                                onChange={(e) => setFiltroDocente(e.target.value)}
                            >
                                {docentiDisponibili.map((docente) => (
                                    <option key={docente} value={docente}>
                                        {docente === "TUTTI" ? "Tutti i docenti" : docente}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="filtro-stato-corsi"
                                className="form-label small fw-semibold"
                            >
                                Stato
                            </label>
                            <select
                                id="filtro-stato-corsi"
                                className="form-select form-select-sm"
                                value={filtroStato}
                                onChange={(e) => setFiltroStato(e.target.value)}
                            >
                                <option value="TUTTI">Tutti gli stati</option>
                                <option value="Attivo">Attivo</option>
                                <option value="In Programmazione">In Programmazione</option>
                                <option value="Sospeso">Sospeso</option>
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

            {loading && <Loading messaggio="Caricamento corsi e materie..." />}

            {!loading && error && (
                <ErroreCaricamento messaggio={error} onRiprova={ricaricaDati} />
            )}

            {!loading && !error && corsiFiltrati.length === 0 && (
                <ListaVuota
                    titolo={
                        ciSonoFiltriAttivi
                            ? "Nessun corso corrisponde ai filtri"
                            : "Nessun corso registrato"
                    }
                    descrizione={
                        ciSonoFiltriAttivi
                            ? "Provi a modificare la ricerca o a reimpostare i filtri."
                            : "Può aggiungere il primo corso tramite il pulsante dedicato."
                    }
                    azione={
                        ciSonoFiltriAttivi
                            ? { label: "Reimposta filtri", onClick: reimpostaFiltri }
                            : { label: "+ Nuovo Corso", onClick: apriNuovoCorso }
                    }
                />
            )}

            {!loading && !error && corsiFiltrati.length > 0 && (
                <div className="card border shadow-sm">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Elenco Corsi e Materie ({corsiFiltrati.length})
                        </h2>
                        <span className="text-secondary small">
                            Attivi: {corsiAttiviCount} · Totale: {(corsi || []).length}
                        </span>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light small">
                                <tr>
                                    <th scope="col">Codice</th>
                                    <th scope="col">Materia</th>
                                    <th scope="col">Classi Associate</th>
                                    <th scope="col">Docente Responsabile</th>
                                    <th scope="col">Ore / Sett.</th>
                                    <th scope="col">Stato</th>
                                    <th scope="col" className="text-end">
                                        Azioni
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="small">
                                {corsiFiltrati.map((recordCorso) => (
                                    <tr key={recordCorso.id}>
                                        <td className="fw-semibold text-secondary">
                                            {recordCorso.id}
                                        </td>
                                        <td className="fw-semibold">{recordCorso.materia}</td>
                                        <td>{recordCorso.classiAssociate}</td>
                                        <td>{recordCorso.docenteResponsabile}</td>
                                        <td className="fw-semibold">
                                            {recordCorso.oreSettimanali}
                                        </td>
                                        <td>
                                            <span
                                                className={`badge ${badgeClasseStatoCorso(recordCorso.stato)}`}
                                            >
                                                {recordCorso.stato}
                                            </span>
                                        </td>
                                        <td className="text-end">
                                            <div className="d-inline-flex gap-1">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => setCorsoDettaglio(recordCorso)}
                                                >
                                                    Dettagli
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={() => apriModificaCorso(recordCorso)}
                                                >
                                                    Modifica
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() => gestisciEliminazioneCorso(recordCorso)}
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

            {corsoDettaglio && (
                <div
                    className="card border shadow-sm mt-4"
                    aria-label="Dettaglio corso"
                >
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Scheda Corso · {corsoDettaglio.materia}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi scheda dettaglio"
                            onClick={() => setCorsoDettaglio(null)}
                        />
                    </div>
                    <div className="card-body small">
                        <div className="row g-3">
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Codice</div>
                                <div className="fw-semibold">{corsoDettaglio.id}</div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Materia</div>
                                <div className="fw-semibold">{corsoDettaglio.materia}</div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Ore Settimanali</div>
                                <div className="fw-semibold">
                                    {corsoDettaglio.oreSettimanali}
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Stato</div>
                                <div>
                                    <span
                                        className={`badge ${badgeClasseStatoCorso(corsoDettaglio.stato)}`}
                                    >
                                        {corsoDettaglio.stato}
                                    </span>
                                </div>
                            </div>
                            <div className="col-12 col-md-6">
                                <div className="text-secondary">Docente Responsabile</div>
                                <div className="fw-semibold">
                                    {corsoDettaglio.docenteResponsabile}
                                </div>
                            </div>
                            <div className="col-12 col-md-6">
                                <div className="text-secondary">Classi Associate</div>
                                <div className="fw-semibold">
                                    {corsoDettaglio.classiAssociate}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
