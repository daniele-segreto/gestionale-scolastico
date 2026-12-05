// src/pages/Supporto.jsx
// Pagina dedicata alla gestione dei ticket di assistenza e alle FAQ operative del gestionale.

import { useMemo, useState } from "react";
import { FormTicket } from "../components/FormTicket";
import { IntestazionePagina } from "../components/IntestazionePagina";
import {
    ErroreCaricamento,
    ListaVuota,
    Loading,
} from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

// Domande frequenti di riferimento per docenti e segreteria
const FAQ_SUPPORTO = [
    {
        id: "faq-1",
        domanda: "Come si calcola la media nella sezione Voti e Pagelle?",
        risposta:
            "Nel modulo di valutazione può inserire i voti delle prove scritte e orali e utilizzare il pulsante 'Calc' per calcolare automaticamente la media (con arrotondamento a un decimale), oppure inserirla manualmente.",
    },
    {
        id: "faq-2",
        domanda: "Chi può accedere alla pagina Impostazioni dell'istituto?",
        risposta:
            "La sezione Impostazioni è riservata ai profili abilitati (Amministratore e Docente). In modalità demo può anche verificare il comportamento delle rotte protette dalla barra superiore.",
    },
    {
        id: "faq-3",
        domanda: "Come posso aggiornare rapidamente lo stato di un ticket?",
        risposta:
            "Può cliccare direttamente sul badge di stato nella tabella per farlo avanzare tra Aperto, In Lavorazione e Chiuso, oppure aprire 'Modifica' per cambiare priorità, oggetto o data.",
    },
];

function badgeClassePriorita(priorita) {
    switch (priorita) {
        case "Alta":
            return "text-bg-danger-subtle text-danger border border-danger-subtle";
        case "Bassa":
            return "text-bg-light border text-secondary";
        default:
            return "text-bg-warning-subtle text-warning-emphasis border border-warning-subtle";
    }
}

function badgeClasseStatoTicket(stato) {
    switch (stato) {
        case "Chiuso":
            return "text-bg-success-subtle text-success border border-success-subtle";
        case "In Lavorazione":
            return "text-bg-primary-subtle text-primary border border-primary-subtle";
        default:
            return "text-bg-primary";
    }
}

function calcolaProssimoStato(statoCorrente) {
    if (statoCorrente === "Aperto") return "In Lavorazione";
    if (statoCorrente === "In Lavorazione") return "Chiuso";
    return "Aperto";
}

export default function Supporto() {
    const {
        ticketSupporto,
        loading,
        error,
        ricaricaDati,
        aggiungiRecord,
        modificaRecord,
        rimuoviRecord,
    } = useGestionale();

    // Stati per filtri e ricerca testuale
    const [testoRicerca, setTestoRicerca] = useState("");
    const [filtroPriorita, setFiltroPriorita] = useState("TUTTE");
    const [filtroStato, setFiltroStato] = useState("TUTTI");

    // Stati per form di inserimento/modifica, pannello dettaglio e feedback UI
    const [mostraForm, setMostraForm] = useState(false);
    const [ticketInModifica, setTicketInModifica] = useState(null);
    const [ticketDettaglio, setTicketDettaglio] = useState(null);
    const [inSalvataggio, setInSalvataggio] = useState(false);
    const [messaggioEsito, setMessaggioEsito] = useState("");
    const [erroreAzione, setErroreAzione] = useState("");

    const ticketFiltrati = useMemo(() => {
        const q = testoRicerca.trim().toLowerCase();

        return (ticketSupporto || []).filter((item) => {
            const corrispondePriorita =
                filtroPriorita === "TUTTE" || item.priorita === filtroPriorita;
            const corrispondeStato =
                filtroStato === "TUTTI" || item.stato === filtroStato;

            if (!corrispondePriorita || !corrispondeStato) {
                return false;
            }

            if (!q) return true;

            const campiRicerca = [
                item.id,
                item.oggetto,
                item.data,
                item.priorita,
                item.stato,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return campiRicerca.includes(q);
        });
    }, [ticketSupporto, testoRicerca, filtroPriorita, filtroStato]);

    // Riepilogo numerico rapido sui ticket presenti
    const riepilogoTicket = useMemo(() => {
        const lista = ticketSupporto || [];
        return {
            totale: lista.length,
            aperti: lista.filter((t) => t.stato === "Aperto").length,
            inLavorazione: lista.filter((t) => t.stato === "In Lavorazione").length,
            chiusi: lista.filter((t) => t.stato === "Chiuso").length,
        };
    }, [ticketSupporto]);

    const apriNuovoTicket = () => {
        setTicketInModifica(null);
        setMostraForm(true);
        setErroreAzione("");
    };

    const apriModificaTicket = (recordTicket) => {
        setTicketInModifica(recordTicket);
        setMostraForm(true);
        setErroreAzione("");
    };

    const chiudiForm = () => {
        setMostraForm(false);
        setTicketInModifica(null);
        setErroreAzione("");
    };

    const gestisciSalvataggioTicket = async (payload, isModifica) => {
        setInSalvataggio(true);
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            if (isModifica && ticketInModifica?.id) {
                const campiAggiornati = {
                    oggetto: payload.oggetto,
                    data: payload.data,
                    priorita: payload.priorita,
                    stato: payload.stato,
                };
                await modificaRecord(
                    "ticketSupporto",
                    ticketInModifica.id,
                    campiAggiornati,
                );
                setMessaggioEsito(
                    `Ticket ${ticketInModifica.id} aggiornato correttamente.`,
                );
                if (ticketDettaglio?.id === ticketInModifica.id) {
                    setTicketDettaglio({ ...ticketInModifica, ...campiAggiornati });
                }
            } else {
                await aggiungiRecord("ticketSupporto", payload);
                setMessaggioEsito(
                    `Nuovo ticket ${payload.id} aperto e registrato correttamente.`,
                );
            }

            setMostraForm(false);
            setTicketInModifica(null);
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile salvare il ticket selezionato.",
            );
        } finally {
            setInSalvataggio(false);
        }
    };

    const gestisciCambioStatoRapido = async (recordTicket) => {
        setErroreAzione("");
        setMessaggioEsito("");

        const prossimoStato = calcolaProssimoStato(recordTicket.stato);

        try {
            await modificaRecord("ticketSupporto", recordTicket.id, {
                stato: prossimoStato,
            });
            if (ticketDettaglio?.id === recordTicket.id) {
                setTicketDettaglio({ ...ticketDettaglio, stato: prossimoStato });
            }
            setMessaggioEsito(
                `Stato del ticket ${recordTicket.id} aggiornato a "${prossimoStato}".`,
            );
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile aggiornare lo stato del ticket.",
            );
        }
    };

    const gestisciEliminazioneTicket = async (recordTicket) => {
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            await rimuoviRecord("ticketSupporto", recordTicket.id);
            if (ticketDettaglio?.id === recordTicket.id) {
                setTicketDettaglio(null);
            }
            if (ticketInModifica?.id === recordTicket.id) {
                setTicketInModifica(null);
                setMostraForm(false);
            }
            setMessaggioEsito(`Ticket ${recordTicket.id} eliminato dall'archivio.`);
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile eliminare il ticket selezionato.",
            );
        }
    };

    const reimpostaFiltri = () => {
        setTestoRicerca("");
        setFiltroPriorita("TUTTE");
        setFiltroStato("TUTTI");
    };

    const ciSonoFiltriAttivi =
        Boolean(testoRicerca.trim()) ||
        filtroPriorita !== "TUTTE" ||
        filtroStato !== "TUTTI";

    return (
        <section aria-label="Centro supporto e gestione ticket">
            <IntestazionePagina
                titolo="Supporto"
                sottotitolo="Segnalazioni tecniche e didattiche, priorità, avanzamento stato ticket e FAQ rapide"
                breadcrumb={[{ label: "Home", to: "/" }, { label: "Supporto" }]}
                metaDescrizione="Centro supporto del Gestionale Scolastico con gestione ticket, filtri per priorità e stato e domande frequenti."
                azionePrimaria={{
                    label: "+ Nuovo Ticket",
                    onClick: apriNuovoTicket,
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

            {/* Schede sintetiche di stato dei ticket */}
            {!loading && !error && (
                <div className="row g-3 mb-4">
                    <div className="col-6 col-xl-3">
                        <div className="card border shadow-sm h-100">
                            <div className="card-body">
                                <div className="text-secondary small fw-medium mb-1">
                                    Ticket Totali
                                </div>
                                <div className="h4 fw-bold mb-0">{riepilogoTicket.totale}</div>
                            </div>
                        </div>
                    </div>

                    <div className="col-6 col-xl-3">
                        <div className="card border shadow-sm h-100">
                            <div className="card-body">
                                <div className="text-secondary small fw-medium mb-1">
                                    Aperti
                                </div>
                                <div className="h4 fw-bold text-primary mb-0">
                                    {riepilogoTicket.aperti}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-6 col-xl-3">
                        <div className="card border shadow-sm h-100">
                            <div className="card-body">
                                <div className="text-secondary small fw-medium mb-1">
                                    In Lavorazione
                                </div>
                                <div className="h4 fw-bold text-warning-emphasis mb-0">
                                    {riepilogoTicket.inLavorazione}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-6 col-xl-3">
                        <div className="card border shadow-sm h-100">
                            <div className="card-body">
                                <div className="text-secondary small fw-medium mb-1">
                                    Chiusi
                                </div>
                                <div className="h4 fw-bold text-success mb-0">
                                    {riepilogoTicket.chiusi}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Pannello per apertura o modifica ticket */}
            {mostraForm && (
                <div className="card border shadow-sm mb-4">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            {ticketInModifica
                                ? `Modifica Ticket · ${ticketInModifica.id}`
                                : "Apri Nuovo Ticket di Supporto"}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi modulo ticket"
                            onClick={chiudiForm}
                        />
                    </div>
                    <div className="card-body">
                        <FormTicket
                            ticketIniziale={ticketInModifica}
                            onSalva={gestisciSalvataggioTicket}
                            onAnnulla={chiudiForm}
                            inSalvataggio={inSalvataggio}
                        />
                    </div>
                </div>
            )}

            {/* Barra ricerca e filtri */}
            <div className="card border shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3 align-items-end">
                        <div className="col-12 col-md-5">
                            <label
                                htmlFor="filtro-ricerca-ticket"
                                className="form-label small fw-semibold"
                            >
                                Ricerca (codice, oggetto, data)
                            </label>
                            <input
                                id="filtro-ricerca-ticket"
                                type="search"
                                className="form-control form-control-sm"
                                placeholder="Cerca per codice o oggetto del ticket..."
                                value={testoRicerca}
                                onChange={(e) => setTestoRicerca(e.target.value)}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-3">
                            <label
                                htmlFor="filtro-priorita-ticket"
                                className="form-label small fw-semibold"
                            >
                                Priorità
                            </label>
                            <select
                                id="filtro-priorita-ticket"
                                className="form-select form-select-sm"
                                value={filtroPriorita}
                                onChange={(e) => setFiltroPriorita(e.target.value)}
                            >
                                <option value="TUTTE">Tutte le priorità</option>
                                <option value="Alta">Alta</option>
                                <option value="Media">Media</option>
                                <option value="Bassa">Bassa</option>
                            </select>
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="filtro-stato-ticket"
                                className="form-label small fw-semibold"
                            >
                                Stato
                            </label>
                            <select
                                id="filtro-stato-ticket"
                                className="form-select form-select-sm"
                                value={filtroStato}
                                onChange={(e) => setFiltroStato(e.target.value)}
                            >
                                <option value="TUTTI">Tutti gli stati</option>
                                <option value="Aperto">Aperto</option>
                                <option value="In Lavorazione">In Lavorazione</option>
                                <option value="Chiuso">Chiuso</option>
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

            {loading && <Loading messaggio="Caricamento ticket di supporto..." />}

            {!loading && error && (
                <ErroreCaricamento messaggio={error} onRiprova={ricaricaDati} />
            )}

            {!loading && !error && ticketFiltrati.length === 0 && (
                <ListaVuota
                    titolo={
                        ciSonoFiltriAttivi
                            ? "Nessun ticket corrisponde ai filtri"
                            : "Nessun ticket registrato"
                    }
                    descrizione={
                        ciSonoFiltriAttivi
                            ? "Provi a modificare i filtri selezionati o a reimpostarli."
                            : "Può aprire una nuova segnalazione tramite il pulsante '+ Nuovo Ticket'."
                    }
                    azione={
                        ciSonoFiltriAttivi
                            ? { label: "Reimposta filtri", onClick: reimpostaFiltri }
                            : { label: "+ Nuovo Ticket", onClick: apriNuovoTicket }
                    }
                />
            )}

            {!loading && !error && ticketFiltrati.length > 0 && (
                <div className="card border shadow-sm mb-4">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Elenco Ticket ({ticketFiltrati.length})
                        </h2>
                        <span className="text-secondary small">
                            Clicchi sullo stato per farlo avanzare · Totale:{" "}
                            {(ticketSupporto || []).length}
                        </span>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light small">
                                <tr>
                                    <th scope="col">Codice</th>
                                    <th scope="col">Oggetto</th>
                                    <th scope="col">Data</th>
                                    <th scope="col">Priorità</th>
                                    <th scope="col">Stato</th>
                                    <th scope="col" className="text-end">
                                        Azioni
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="small">
                                {ticketFiltrati.map((recordTicket) => (
                                    <tr key={recordTicket.id}>
                                        <td className="fw-semibold text-secondary">
                                            {recordTicket.id}
                                        </td>
                                        <td className="fw-semibold">{recordTicket.oggetto}</td>
                                        <td className="text-nowrap">{recordTicket.data}</td>
                                        <td>
                                            <span
                                                className={`badge ${badgeClassePriorita(recordTicket.priorita)}`}
                                            >
                                                {recordTicket.priorita}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className={`badge border-0 ${badgeClasseStatoTicket(recordTicket.stato)}`}
                                                onClick={() => gestisciCambioStatoRapido(recordTicket)}
                                                title="Clicchi per passare allo stato successivo"
                                            >
                                                {recordTicket.stato}
                                            </button>
                                        </td>
                                        <td className="text-end">
                                            <div className="d-inline-flex gap-1">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => setTicketDettaglio(recordTicket)}
                                                >
                                                    Dettagli
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={() => apriModificaTicket(recordTicket)}
                                                >
                                                    Modifica
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() =>
                                                        gestisciEliminazioneTicket(recordTicket)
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

            {/* Scheda dettaglio del ticket selezionato */}
            {ticketDettaglio && (
                <div
                    className="card border shadow-sm mb-4"
                    aria-label="Dettaglio ticket di supporto"
                >
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Dettaglio Ticket · {ticketDettaglio.id}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi dettaglio ticket"
                            onClick={() => setTicketDettaglio(null)}
                        />
                    </div>
                    <div className="card-body small">
                        <div className="row g-3">
                            <div className="col-6 col-md-4">
                                <div className="text-secondary">Data Apertura</div>
                                <div className="fw-semibold">{ticketDettaglio.data}</div>
                            </div>
                            <div className="col-6 col-md-4">
                                <div className="text-secondary">Priorità</div>
                                <div>
                                    <span
                                        className={`badge ${badgeClassePriorita(ticketDettaglio.priorita)}`}
                                    >
                                        {ticketDettaglio.priorita}
                                    </span>
                                </div>
                            </div>
                            <div className="col-12 col-md-4">
                                <div className="text-secondary">Stato Attuale</div>
                                <div>
                                    <span
                                        className={`badge ${badgeClasseStatoTicket(ticketDettaglio.stato)}`}
                                    >
                                        {ticketDettaglio.stato}
                                    </span>
                                </div>
                            </div>
                            <div className="col-12">
                                <div className="text-secondary">Oggetto</div>
                                <div className="fw-semibold">{ticketDettaglio.oggetto}</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Sezione FAQ rapide */}
            <div
                className="card border shadow-sm"
                aria-labelledby="titolo-faq-supporto"
            >
                <div className="card-header bg-white py-3">
                    <h2 id="titolo-faq-supporto" className="h6 fw-bold mb-0">
                        Domande Frequenti (FAQ)
                    </h2>
                </div>
                <div className="list-group list-group-flush small">
                    {FAQ_SUPPORTO.map((faq) => (
                        <div key={faq.id} className="list-group-item py-3">
                            <div className="fw-semibold mb-1">{faq.domanda}</div>
                            <p className="text-secondary mb-0">{faq.risposta}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
