import { useMemo, useState } from "react";
import { FormValutazione } from "../components/FormValutazione";
import { IntestazionePagina } from "../components/IntestazionePagina";
import {
    ErroreCaricamento,
    ListaVuota,
    Loading,
} from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

function badgeClasseEsito(esito) {
    switch (esito) {
        case "Promosso":
            return "text-bg-success-subtle text-success border border-success-subtle";
        case "Con Debito":
            return "text-bg-warning-subtle text-warning-emphasis border border-warning-subtle";
        default:
            return "text-bg-secondary-subtle text-secondary border";
    }
}

// Pagina di gestione valutazioni, medie, debiti formativi ed esito pagella
export default function VotiPagelle() {
    const {
        valutazioni,
        loading,
        error,
        ricaricaDati,
        aggiungiRecord,
        modificaRecord,
        rimuoviRecord,
    } = useGestionale();

    const [testoRicerca, setTestoRicerca] = useState("");
    const [filtroClasse, setFiltroClasse] = useState("TUTTE");
    const [filtroEsito, setFiltroEsito] = useState("TUTTI");

    const [mostraForm, setMostraForm] = useState(false);
    const [valutazioneInModifica, setValutazioneInModifica] = useState(null);
    const [valutazioneDettaglio, setValutazioneDettaglio] = useState(null);
    const [inSalvataggio, setInSalvataggio] = useState(false);
    const [messaggioEsito, setMessaggioEsito] = useState("");
    const [erroreAzione, setErroreAzione] = useState("");

    const classiDisponibili = useMemo(() => {
        const insiemeClassi = new Set(
            (valutazioni || []).map((v) => v.classe).filter(Boolean),
        );
        return ["TUTTE", ...Array.from(insiemeClassi).sort()];
    }, [valutazioni]);

    const valutazioniFiltrate = useMemo(() => {
        const q = testoRicerca.trim().toLowerCase();

        return (valutazioni || []).filter((item) => {
            const corrispondeClasse =
                filtroClasse === "TUTTE" || item.classe === filtroClasse;
            const corrispondeEsito =
                filtroEsito === "TUTTI" || item.esitoPagella === filtroEsito;

            if (!corrispondeClasse || !corrispondeEsito) {
                return false;
            }

            if (!q) return true;

            const campiRicerca = [
                item.id,
                item.studente,
                item.classe,
                item.materia,
                item.proveScritte,
                item.proveOrali,
                item.esitoPagella,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return campiRicerca.includes(q);
        });
    }, [valutazioni, testoRicerca, filtroClasse, filtroEsito]);

    // Indicatori sintetici di scrutinio sulle valutazioni archiviate
    const statisticheScrutinio = useMemo(() => {
        const lista = valutazioni || [];
        if (lista.length === 0) {
            return {
                totale: 0,
                mediaGenerale: "—",
                promossi: 0,
                conDebito: 0,
            };
        }

        const sommaMedie = lista.reduce(
            (acc, item) => acc + (Number(item.media) || 0),
            0,
        );
        const promossi = lista.filter(
            (item) => item.esitoPagella === "Promosso",
        ).length;
        const conDebito = lista.filter(
            (item) => item.esitoPagella === "Con Debito",
        ).length;

        return {
            totale: lista.length,
            mediaGenerale: (sommaMedie / lista.length).toFixed(1),
            promossi,
            conDebito,
        };
    }, [valutazioni]);

    const apriNuovaValutazione = () => {
        setValutazioneInModifica(null);
        setMostraForm(true);
        setErroreAzione("");
    };

    const apriModificaValutazione = (recordValutazione) => {
        setValutazioneInModifica(recordValutazione);
        setMostraForm(true);
        setErroreAzione("");
    };

    const chiudiForm = () => {
        setMostraForm(false);
        setValutazioneInModifica(null);
        setErroreAzione("");
    };

    const gestisciSalvataggioValutazione = async (payload, isModifica) => {
        setInSalvataggio(true);
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            if (isModifica && valutazioneInModifica?.id) {
                const campiAggiornati = {
                    studente: payload.studente,
                    classe: payload.classe,
                    materia: payload.materia,
                    proveScritte: payload.proveScritte,
                    proveOrali: payload.proveOrali,
                    media: payload.media,
                    esitoPagella: payload.esitoPagella,
                };
                await modificaRecord(
                    "valutazioni",
                    valutazioneInModifica.id,
                    campiAggiornati,
                );
                setMessaggioEsito(
                    `Valutazione di ${payload.studente} (${valutazioneInModifica.id}) aggiornata correttamente.`,
                );
                if (valutazioneDettaglio?.id === valutazioneInModifica.id) {
                    setValutazioneDettaglio({
                        ...valutazioneInModifica,
                        ...campiAggiornati,
                    });
                }
            } else {
                await aggiungiRecord("valutazioni", payload);
                setMessaggioEsito(
                    `Valutazione di ${payload.studente} (${payload.id}) aggiunta al registro.`,
                );
            }

            setMostraForm(false);
            setValutazioneInModifica(null);
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile salvare la valutazione selezionata.",
            );
        } finally {
            setInSalvataggio(false);
        }
    };

    const gestisciEliminazioneValutazione = async (recordValutazione) => {
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            await rimuoviRecord("valutazioni", recordValutazione.id);
            if (valutazioneDettaglio?.id === recordValutazione.id) {
                setValutazioneDettaglio(null);
            }
            if (valutazioneInModifica?.id === recordValutazione.id) {
                setValutazioneInModifica(null);
                setMostraForm(false);
            }
            setMessaggioEsito(
                `Scheda ${recordValutazione.id} (${recordValutazione.studente}) rimossa dal registro.`,
            );
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile eliminare la valutazione selezionata.",
            );
        }
    };

    const reimpostaFiltri = () => {
        setTestoRicerca("");
        setFiltroClasse("TUTTE");
        setFiltroEsito("TUTTI");
    };

    const ciSonoFiltriAttivi =
        Boolean(testoRicerca.trim()) ||
        filtroClasse !== "TUTTE" ||
        filtroEsito !== "TUTTI";

    return (
        <section aria-label="Gestione voti e pagelle">
            <IntestazionePagina
                titolo="Voti e Pagelle"
                sottotitolo="Registro prove scritte e orali, calcolo medie, debiti formativi ed esiti di scrutinio"
                breadcrumb={[{ label: "Home", to: "/" }, { label: "Voti e Pagelle" }]}
                metaDescrizione="Registro voti e pagelle del Gestionale Scolastico con indicatori di scrutinio, filtri e gestione valutazioni."
                azionePrimaria={{
                    label: "+ Nuova Valutazione",
                    onClick: apriNuovaValutazione,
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

            {/* Schede KPI di sintesi scrutini */}
            {!loading && !error && (
                <div className="row g-3 mb-4">
                    <div className="col-12 col-sm-6 col-xl-3">
                        <div className="card border shadow-sm h-100">
                            <div className="card-body">
                                <div className="text-secondary small fw-medium mb-1">
                                    Schede Valutazione
                                </div>
                                <div className="h4 fw-bold mb-0">
                                    {statisticheScrutinio.totale}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-sm-6 col-xl-3">
                        <div className="card border shadow-sm h-100">
                            <div className="card-body">
                                <div className="text-secondary small fw-medium mb-1">
                                    Media Generale
                                </div>
                                <div className="h4 fw-bold mb-0">
                                    {statisticheScrutinio.mediaGenerale}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-sm-6 col-xl-3">
                        <div className="card border shadow-sm h-100">
                            <div className="card-body">
                                <div className="text-secondary small fw-medium mb-1">
                                    Esiti Promossi
                                </div>
                                <div className="h4 fw-bold text-success mb-0">
                                    {statisticheScrutinio.promossi}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-sm-6 col-xl-3">
                        <div className="card border shadow-sm h-100">
                            <div className="card-body">
                                <div className="text-secondary small fw-medium mb-1">
                                    Con Debito Formativo
                                </div>
                                <div className="h4 fw-bold text-warning-emphasis mb-0">
                                    {statisticheScrutinio.conDebito}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {mostraForm && (
                <div className="card border shadow-sm mb-4">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            {valutazioneInModifica
                                ? `Modifica Valutazione · ${valutazioneInModifica.studente} (${valutazioneInModifica.id})`
                                : "Nuova Scheda di Valutazione"}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi modulo valutazione"
                            onClick={chiudiForm}
                        />
                    </div>
                    <div className="card-body">
                        <FormValutazione
                            valutazioneIniziale={valutazioneInModifica}
                            onSalva={gestisciSalvataggioValutazione}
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
                        <div className="col-12 col-md-5">
                            <label
                                htmlFor="filtro-ricerca-valutazioni"
                                className="form-label small fw-semibold"
                            >
                                Ricerca (studente, materia, codice)
                            </label>
                            <input
                                id="filtro-ricerca-valutazioni"
                                type="search"
                                className="form-control form-control-sm"
                                placeholder="Cerca studente, materia o codice..."
                                value={testoRicerca}
                                onChange={(e) => setTestoRicerca(e.target.value)}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-3">
                            <label
                                htmlFor="filtro-classe-valutazioni"
                                className="form-label small fw-semibold"
                            >
                                Classe
                            </label>
                            <select
                                id="filtro-classe-valutazioni"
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

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="filtro-esito-valutazioni"
                                className="form-label small fw-semibold"
                            >
                                Esito Pagella
                            </label>
                            <select
                                id="filtro-esito-valutazioni"
                                className="form-select form-select-sm"
                                value={filtroEsito}
                                onChange={(e) => setFiltroEsito(e.target.value)}
                            >
                                <option value="TUTTI">Tutti gli esiti</option>
                                <option value="Promosso">Promosso</option>
                                <option value="Con Debito">Con Debito</option>
                                <option value="Da Scrutinare">Da Scrutinare</option>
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

            {loading && (
                <Loading messaggio="Caricamento registro voti e pagelle..." />
            )}

            {!loading && error && (
                <ErroreCaricamento messaggio={error} onRiprova={ricaricaDati} />
            )}

            {!loading && !error && valutazioniFiltrate.length === 0 && (
                <ListaVuota
                    titolo={
                        ciSonoFiltriAttivi
                            ? "Nessuna valutazione corrisponde ai filtri"
                            : "Nessuna valutazione registrata"
                    }
                    descrizione={
                        ciSonoFiltriAttivi
                            ? "Provi a modificare i filtri attivi o a reimpostarli."
                            : "Può inserire la prima valutazione tramite il pulsante dedicato."
                    }
                    azione={
                        ciSonoFiltriAttivi
                            ? { label: "Reimposta filtri", onClick: reimpostaFiltri }
                            : {
                                label: "+ Nuova Valutazione",
                                onClick: apriNuovaValutazione,
                            }
                    }
                />
            )}

            {!loading && !error && valutazioniFiltrate.length > 0 && (
                <div className="card border shadow-sm">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Registro Valutazioni ({valutazioniFiltrate.length})
                        </h2>
                        <span className="text-secondary small">
                            Totale in archivio: {(valutazioni || []).length}
                        </span>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light small">
                                <tr>
                                    <th scope="col">Codice</th>
                                    <th scope="col">Studente</th>
                                    <th scope="col">Classe</th>
                                    <th scope="col">Materia</th>
                                    <th scope="col">Prove Scritte</th>
                                    <th scope="col">Prove Orali</th>
                                    <th scope="col">Media</th>
                                    <th scope="col">Esito Pagella</th>
                                    <th scope="col" className="text-end">
                                        Azioni
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="small">
                                {valutazioniFiltrate.map((recordValutazione) => (
                                    <tr key={recordValutazione.id}>
                                        <td className="fw-semibold text-secondary">
                                            {recordValutazione.id}
                                        </td>
                                        <td className="fw-semibold">
                                            {recordValutazione.studente}
                                        </td>
                                        <td>
                                            <span className="badge text-bg-light border text-dark">
                                                {recordValutazione.classe}
                                            </span>
                                        </td>
                                        <td>{recordValutazione.materia}</td>
                                        <td>{recordValutazione.proveScritte || "—"}</td>
                                        <td>{recordValutazione.proveOrali || "—"}</td>
                                        <td className="fw-bold">{recordValutazione.media}</td>
                                        <td>
                                            <span
                                                className={`badge ${badgeClasseEsito(recordValutazione.esitoPagella)}`}
                                            >
                                                {recordValutazione.esitoPagella}
                                            </span>
                                        </td>
                                        <td className="text-end">
                                            <div className="d-inline-flex gap-1">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() =>
                                                        setValutazioneDettaglio(recordValutazione)
                                                    }
                                                >
                                                    Dettagli
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={() =>
                                                        apriModificaValutazione(recordValutazione)
                                                    }
                                                >
                                                    Modifica
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() =>
                                                        gestisciEliminazioneValutazione(recordValutazione)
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

            {valutazioneDettaglio && (
                <div
                    className="card border shadow-sm mt-4"
                    aria-label="Dettaglio valutazione"
                >
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Scheda Scrutinio · {valutazioneDettaglio.studente} (
                            {valutazioneDettaglio.id})
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi scheda dettaglio valutazione"
                            onClick={() => setValutazioneDettaglio(null)}
                        />
                    </div>
                    <div className="card-body small">
                        <div className="row g-3">
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Studente e Classe</div>
                                <div className="fw-semibold">
                                    {valutazioneDettaglio.studente} ·{" "}
                                    {valutazioneDettaglio.classe}
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Materia</div>
                                <div className="fw-semibold">
                                    {valutazioneDettaglio.materia}
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Media Calcolata</div>
                                <div className="fw-semibold">{valutazioneDettaglio.media}</div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Esito Pagella</div>
                                <div>
                                    <span
                                        className={`badge ${badgeClasseEsito(valutazioneDettaglio.esitoPagella)}`}
                                    >
                                        {valutazioneDettaglio.esitoPagella}
                                    </span>
                                </div>
                            </div>
                            <div className="col-12 col-md-6">
                                <div className="text-secondary">Prove Scritte</div>
                                <div className="fw-semibold">
                                    {valutazioneDettaglio.proveScritte || "—"}
                                </div>
                            </div>
                            <div className="col-12 col-md-6">
                                <div className="text-secondary">Prove Orali</div>
                                <div className="fw-semibold">
                                    {valutazioneDettaglio.proveOrali || "—"}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
