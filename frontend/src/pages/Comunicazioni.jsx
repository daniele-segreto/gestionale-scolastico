import { useMemo, useState } from "react";
import { FormComunicazione } from "../components/FormComunicazione";
import { IntestazionePagina } from "../components/IntestazionePagina";
import {
    ErroreCaricamento,
    ListaVuota,
    Loading,
} from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

function badgeClasseStatoLettura(stato) {
    return stato === "Da Leggere"
        ? "text-bg-primary"
        : "text-bg-light border text-secondary";
}

function badgeClasseTipologia(tipologia) {
    switch (tipologia) {
        case "Convocazione":
            return "text-bg-warning-subtle text-warning-emphasis border border-warning-subtle";
        case "Avviso":
            return "text-bg-info-subtle text-info-emphasis border border-info-subtle";
        default:
            return "text-bg-light border text-dark";
    }
}

// Pagina di gestione circolari e comunicazioni scolastiche con filtri e stato di lettura
export default function Comunicazioni() {
    const {
        comunicazioni,
        loading,
        error,
        ricaricaDati,
        aggiungiRecord,
        modificaRecord,
        rimuoviRecord,
    } = useGestionale();

    const [testoRicerca, setTestoRicerca] = useState("");
    const [filtroTipologia, setFiltroTipologia] = useState("TUTTE");
    const [filtroDestinatari, setFiltroDestinatari] = useState("TUTTI");
    const [filtroStato, setFiltroStato] = useState("TUTTI");

    const [mostraForm, setMostraForm] = useState(false);
    const [comunicazioneInModifica, setComunicazioneInModifica] = useState(null);
    const [comunicazioneDettaglio, setComunicazioneDettaglio] = useState(null);
    const [inSalvataggio, setInSalvataggio] = useState(false);
    const [messaggioEsito, setMessaggioEsito] = useState("");
    const [erroreAzione, setErroreAzione] = useState("");

    const tipologieDisponibili = useMemo(() => {
        const insieme = new Set(
            (comunicazioni || []).map((c) => c.tipologia).filter(Boolean),
        );
        return ["TUTTE", ...Array.from(insieme).sort()];
    }, [comunicazioni]);

    const destinatariDisponibili = useMemo(() => {
        const insieme = new Set(
            (comunicazioni || []).map((c) => c.destinatari).filter(Boolean),
        );
        return ["TUTTI", ...Array.from(insieme).sort()];
    }, [comunicazioni]);

    const comunicazioniFiltrate = useMemo(() => {
        const q = testoRicerca.trim().toLowerCase();

        return (comunicazioni || []).filter((item) => {
            const corrispondeTipologia =
                filtroTipologia === "TUTTE" || item.tipologia === filtroTipologia;
            const corrispondeDestinatari =
                filtroDestinatari === "TUTTI" || item.destinatari === filtroDestinatari;
            const corrispondeStato =
                filtroStato === "TUTTI" || item.stato === filtroStato;

            if (
                !corrispondeTipologia ||
                !corrispondeDestinatari ||
                !corrispondeStato
            ) {
                return false;
            }

            if (!q) return true;

            const campiRicerca = [
                item.id,
                item.data,
                item.tipologia,
                item.destinatari,
                item.oggetto,
                item.stato,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return campiRicerca.includes(q);
        });
    }, [
        comunicazioni,
        testoRicerca,
        filtroTipologia,
        filtroDestinatari,
        filtroStato,
    ]);

    const daLeggereCount = (comunicazioni || []).filter(
        (c) => c.stato === "Da Leggere",
    ).length;

    const apriNuovaComunicazione = () => {
        setComunicazioneInModifica(null);
        setMostraForm(true);
        setErroreAzione("");
    };

    const apriModificaComunicazione = (recordComunicazione) => {
        setComunicazioneInModifica(recordComunicazione);
        setMostraForm(true);
        setErroreAzione("");
    };

    const chiudiForm = () => {
        setMostraForm(false);
        setComunicazioneInModifica(null);
        setErroreAzione("");
    };

    const gestisciSalvataggioComunicazione = async (payload, isModifica) => {
        setInSalvataggio(true);
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            if (isModifica && comunicazioneInModifica?.id) {
                const campiAggiornati = {
                    data: payload.data,
                    tipologia: payload.tipologia,
                    destinatari: payload.destinatari,
                    oggetto: payload.oggetto,
                    stato: payload.stato,
                };
                await modificaRecord(
                    "comunicazioni",
                    comunicazioneInModifica.id,
                    campiAggiornati,
                );
                setMessaggioEsito(
                    `Comunicazione ${comunicazioneInModifica.id} aggiornata correttamente.`,
                );
                if (comunicazioneDettaglio?.id === comunicazioneInModifica.id) {
                    setComunicazioneDettaglio({
                        ...comunicazioneInModifica,
                        ...campiAggiornati,
                    });
                }
            } else {
                await aggiungiRecord("comunicazioni", payload);
                setMessaggioEsito(
                    `Nuova comunicazione ${payload.id} pubblicata correttamente.`,
                );
            }

            setMostraForm(false);
            setComunicazioneInModifica(null);
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile salvare la comunicazione selezionata.",
            );
        } finally {
            setInSalvataggio(false);
        }
    };

    const gestisciToggleStatoLettura = async (recordComunicazione) => {
        setErroreAzione("");
        setMessaggioEsito("");

        const nuovoStato =
            recordComunicazione.stato === "Letto" ? "Da Leggere" : "Letto";

        try {
            await modificaRecord("comunicazioni", recordComunicazione.id, {
                stato: nuovoStato,
            });
            if (comunicazioneDettaglio?.id === recordComunicazione.id) {
                setComunicazioneDettaglio({
                    ...comunicazioneDettaglio,
                    stato: nuovoStato,
                });
            }
            setMessaggioEsito(
                `Stato di ${recordComunicazione.id} aggiornato a "${nuovoStato}".`,
            );
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile aggiornare lo stato di lettura.",
            );
        }
    };

    const gestisciEliminazioneComunicazione = async (recordComunicazione) => {
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            await rimuoviRecord("comunicazioni", recordComunicazione.id);
            if (comunicazioneDettaglio?.id === recordComunicazione.id) {
                setComunicazioneDettaglio(null);
            }
            if (comunicazioneInModifica?.id === recordComunicazione.id) {
                setComunicazioneInModifica(null);
                setMostraForm(false);
            }
            setMessaggioEsito(
                `Comunicazione ${recordComunicazione.id} rimossa dall'archivio.`,
            );
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile eliminare la comunicazione selezionata.",
            );
        }
    };

    const reimpostaFiltri = () => {
        setTestoRicerca("");
        setFiltroTipologia("TUTTE");
        setFiltroDestinatari("TUTTI");
        setFiltroStato("TUTTI");
    };

    const ciSonoFiltriAttivi =
        Boolean(testoRicerca.trim()) ||
        filtroTipologia !== "TUTTE" ||
        filtroDestinatari !== "TUTTI" ||
        filtroStato !== "TUTTI";

    return (
        <section aria-label="Gestione comunicazioni e circolari">
            <IntestazionePagina
                titolo="Comunicazioni"
                sottotitolo="Circolari interne, avvisi alle classi, destinatari e stato di lettura"
                breadcrumb={[{ label: "Home", to: "/" }, { label: "Comunicazioni" }]}
                metaDescrizione="Gestione comunicazioni e circolari scolastiche con filtri per tipologia e destinatari, stato di lettura e pubblicazione avvisi."
                azionePrimaria={{
                    label: "+ Nuova Circolare",
                    onClick: apriNuovaComunicazione,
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
                            {comunicazioneInModifica
                                ? `Modifica Comunicazione · ${comunicazioneInModifica.id}`
                                : "Pubblica Nuova Circolare / Comunicazione"}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi modulo comunicazione"
                            onClick={chiudiForm}
                        />
                    </div>
                    <div className="card-body">
                        <FormComunicazione
                            comunicazioneIniziale={comunicazioneInModifica}
                            onSalva={gestisciSalvataggioComunicazione}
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
                                htmlFor="filtro-ricerca-comunicazioni"
                                className="form-label small fw-semibold"
                            >
                                Ricerca (oggetto, codice, destinatari)
                            </label>
                            <input
                                id="filtro-ricerca-comunicazioni"
                                type="search"
                                className="form-control form-control-sm"
                                placeholder="Cerca oggetto, codice o destinatari..."
                                value={testoRicerca}
                                onChange={(e) => setTestoRicerca(e.target.value)}
                            />
                        </div>

                        <div className="col-12 col-sm-4 col-md-2">
                            <label
                                htmlFor="filtro-tipologia-comunicazioni"
                                className="form-label small fw-semibold"
                            >
                                Tipologia
                            </label>
                            <select
                                id="filtro-tipologia-comunicazioni"
                                className="form-select form-select-sm"
                                value={filtroTipologia}
                                onChange={(e) => setFiltroTipologia(e.target.value)}
                            >
                                {tipologieDisponibili.map((tipologia) => (
                                    <option key={tipologia} value={tipologia}>
                                        {tipologia === "TUTTE" ? "Tutte" : tipologia}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-4 col-md-2">
                            <label
                                htmlFor="filtro-destinatari-comunicazioni"
                                className="form-label small fw-semibold"
                            >
                                Destinatari
                            </label>
                            <select
                                id="filtro-destinatari-comunicazioni"
                                className="form-select form-select-sm"
                                value={filtroDestinatari}
                                onChange={(e) => setFiltroDestinatari(e.target.value)}
                            >
                                {destinatariDisponibili.map((dest) => (
                                    <option key={dest} value={dest}>
                                        {dest === "TUTTI" ? "Tutti" : dest}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-4 col-md-2">
                            <label
                                htmlFor="filtro-stato-comunicazioni"
                                className="form-label small fw-semibold"
                            >
                                Stato Lettura
                            </label>
                            <select
                                id="filtro-stato-comunicazioni"
                                className="form-select form-select-sm"
                                value={filtroStato}
                                onChange={(e) => setFiltroStato(e.target.value)}
                            >
                                <option value="TUTTI">Tutti gli stati</option>
                                <option value="Da Leggere">Da Leggere</option>
                                <option value="Letto">Letto</option>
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
                <Loading messaggio="Caricamento comunicazioni e circolari..." />
            )}

            {!loading && error && (
                <ErroreCaricamento messaggio={error} onRiprova={ricaricaDati} />
            )}

            {!loading && !error && comunicazioniFiltrate.length === 0 && (
                <ListaVuota
                    titolo={
                        ciSonoFiltriAttivi
                            ? "Nessuna comunicazione corrisponde ai filtri"
                            : "Nessuna comunicazione disponibile"
                    }
                    descrizione={
                        ciSonoFiltriAttivi
                            ? "Provi a modificare i filtri selezionati o a reimpostarli."
                            : "Può pubblicare la prima circolare tramite il pulsante dedicato."
                    }
                    azione={
                        ciSonoFiltriAttivi
                            ? { label: "Reimposta filtri", onClick: reimpostaFiltri }
                            : {
                                label: "+ Nuova Circolare",
                                onClick: apriNuovaComunicazione,
                            }
                    }
                />
            )}

            {!loading && !error && comunicazioniFiltrate.length > 0 && (
                <div className="card border shadow-sm">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Elenco Comunicazioni ({comunicazioniFiltrate.length})
                        </h2>
                        <span className="text-secondary small">
                            Da leggere: {daLeggereCount} · Totale:{" "}
                            {(comunicazioni || []).length}
                        </span>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light small">
                                <tr>
                                    <th scope="col">Codice</th>
                                    <th scope="col">Data</th>
                                    <th scope="col">Tipologia</th>
                                    <th scope="col">Destinatari</th>
                                    <th scope="col">Oggetto</th>
                                    <th scope="col">Stato</th>
                                    <th scope="col" className="text-end">
                                        Azioni
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="small">
                                {comunicazioniFiltrate.map((recordComunicazione) => (
                                    <tr key={recordComunicazione.id}>
                                        <td className="fw-semibold text-secondary">
                                            {recordComunicazione.id}
                                        </td>
                                        <td className="text-nowrap">{recordComunicazione.data}</td>
                                        <td>
                                            <span
                                                className={`badge ${badgeClasseTipologia(recordComunicazione.tipologia)}`}
                                            >
                                                {recordComunicazione.tipologia}
                                            </span>
                                        </td>
                                        <td>{recordComunicazione.destinatari}</td>
                                        <td className="fw-semibold">
                                            {recordComunicazione.oggetto}
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className={`badge border-0 ${badgeClasseStatoLettura(recordComunicazione.stato)}`}
                                                onClick={() =>
                                                    gestisciToggleStatoLettura(recordComunicazione)
                                                }
                                                title="Clicchi per alternare Letto / Da Leggere"
                                            >
                                                {recordComunicazione.stato}
                                            </button>
                                        </td>
                                        <td className="text-end">
                                            <div className="d-inline-flex gap-1">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() =>
                                                        setComunicazioneDettaglio(recordComunicazione)
                                                    }
                                                >
                                                    Dettagli
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={() =>
                                                        apriModificaComunicazione(recordComunicazione)
                                                    }
                                                >
                                                    Modifica
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() =>
                                                        gestisciEliminazioneComunicazione(
                                                            recordComunicazione,
                                                        )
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

            {comunicazioneDettaglio && (
                <div
                    className="card border shadow-sm mt-4"
                    aria-label="Dettaglio comunicazione"
                >
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Dettaglio Comunicazione · {comunicazioneDettaglio.id}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi scheda dettaglio comunicazione"
                            onClick={() => setComunicazioneDettaglio(null)}
                        />
                    </div>
                    <div className="card-body small">
                        <div className="row g-3">
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Data</div>
                                <div className="fw-semibold">{comunicazioneDettaglio.data}</div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Tipologia</div>
                                <div className="fw-semibold">
                                    {comunicazioneDettaglio.tipologia}
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Destinatari</div>
                                <div className="fw-semibold">
                                    {comunicazioneDettaglio.destinatari}
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Stato</div>
                                <div>
                                    <span
                                        className={`badge ${badgeClasseStatoLettura(comunicazioneDettaglio.stato)}`}
                                    >
                                        {comunicazioneDettaglio.stato}
                                    </span>
                                </div>
                            </div>
                            <div className="col-12">
                                <div className="text-secondary">Oggetto</div>
                                <div className="fw-semibold">
                                    {comunicazioneDettaglio.oggetto}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
