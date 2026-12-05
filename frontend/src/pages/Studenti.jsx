import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FormStudente } from "../components/FormStudente";
import { IntestazionePagina } from "../components/IntestazionePagina";
import {
    ErroreCaricamento,
    ListaVuota,
    Loading,
} from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

// Restituisce una classe badge coerente con lo stato anagrafico dello studente
function badgeClasseStato(stato) {
    switch (stato) {
        case "Attivo":
            return "text-bg-success-subtle text-success border border-success-subtle";
        case "In Osservazione":
            return "text-bg-warning-subtle text-warning-emphasis border border-warning-subtle";
        default:
            return "text-bg-secondary-subtle text-secondary border";
    }
}

// Pagina di gestione anagrafica studenti con ricerca, filtri e operazioni CRUD
export default function Studenti() {
    const [searchParams, setSearchParams] = useSearchParams();
    const queryIniziale = searchParams.get("q") || "";

    const {
        studenti,
        loading,
        error,
        ricaricaDati,
        aggiungiRecord,
        modificaRecord,
        rimuoviRecord,
    } = useGestionale();

    const [queryUrlSincronizzata, setQueryUrlSincronizzata] =
        useState(queryIniziale);
    const [testoRicerca, setTestoRicerca] = useState(queryIniziale);
    const [filtroClasse, setFiltroClasse] = useState("TUTTE");
    const [filtroStato, setFiltroStato] = useState("TUTTI");

    // Stati per apertura form nuovo/modifica, scheda dettaglio ed esito operazioni
    const [mostraForm, setMostraForm] = useState(false);
    const [studenteInModifica, setStudenteInModifica] = useState(null);
    const [studenteDettaglio, setStudenteDettaglio] = useState(null);
    const [inSalvataggio, setInSalvataggio] = useState(false);
    const [messaggioEsito, setMessaggioEsito] = useState("");
    const [erroreAzione, setErroreAzione] = useState("");

    // Aggiorna il campo ricerca se cambia il parametro ?q= proveniente dalla BarraSuperiore
    if (queryUrlSincronizzata !== queryIniziale) {
        setQueryUrlSincronizzata(queryIniziale);
        setTestoRicerca(queryIniziale);
    }

    // Elenco ordinato delle classi presenti in anagrafica per popolare il filtro
    const classiDisponibili = useMemo(() => {
        const setClassi = new Set(
            (studenti || []).map((s) => s.classe).filter(Boolean),
        );
        return ["TUTTE", ...Array.from(setClassi).sort()];
    }, [studenti]);

    // Applica ricerca testuale (matricola, nome, email, classe) e filtri classe/stato
    const studentiFiltrati = useMemo(() => {
        const q = testoRicerca.trim().toLowerCase();

        return (studenti || []).filter((studente) => {
            const corrispondeClasse =
                filtroClasse === "TUTTE" || studente.classe === filtroClasse;
            const corrispondeStato =
                filtroStato === "TUTTI" || studente.stato === filtroStato;

            if (!corrispondeClasse || !corrispondeStato) {
                return false;
            }

            if (!q) return true;

            const campiRicerca = [
                studente.id,
                studente.nome,
                studente.classe,
                studente.email,
                studente.stato,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return campiRicerca.includes(q);
        });
    }, [studenti, testoRicerca, filtroClasse, filtroStato]);

    const apriNuovoStudente = () => {
        setStudenteInModifica(null);
        setMostraForm(true);
        setErroreAzione("");
    };

    const apriModificaStudente = (studente) => {
        setStudenteInModifica(studente);
        setMostraForm(true);
        setErroreAzione("");
    };

    const chiudiForm = () => {
        setMostraForm(false);
        setStudenteInModifica(null);
        setErroreAzione("");
    };

    const gestisciSalvataggioStudente = async (payload, isModifica) => {
        setInSalvataggio(true);
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            if (isModifica && studenteInModifica?.id) {
                const campiAggiornati = {
                    nome: payload.nome,
                    classe: payload.classe,
                    email: payload.email,
                    mediaVoti: payload.mediaVoti,
                    presenze: payload.presenze,
                    stato: payload.stato,
                };
                await modificaRecord(
                    "studenti",
                    studenteInModifica.id,
                    campiAggiornati,
                );
                setMessaggioEsito(
                    `Anagrafica di ${payload.nome} (${studenteInModifica.id}) aggiornata correttamente.`,
                );
                if (studenteDettaglio?.id === studenteInModifica.id) {
                    setStudenteDettaglio({ ...studenteInModifica, ...campiAggiornati });
                }
            } else {
                await aggiungiRecord("studenti", payload);
                setMessaggioEsito(
                    `Studente ${payload.nome} (${payload.id}) aggiunto all'anagrafica.`,
                );
            }

            setMostraForm(false);
            setStudenteInModifica(null);
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile salvare i dati dello studente.",
            );
        } finally {
            setInSalvataggio(false);
        }
    };

    const gestisciEliminazioneStudente = async (studente) => {
        setErroreAzione("");
        setMessaggioEsito("");

        try {
            await rimuoviRecord("studenti", studente.id);
            if (studenteDettaglio?.id === studente.id) {
                setStudenteDettaglio(null);
            }
            if (studenteInModifica?.id === studente.id) {
                setStudenteInModifica(null);
                setMostraForm(false);
            }
            setMessaggioEsito(
                `Record di ${studente.nome} (${studente.id}) rimosso dall'anagrafica.`,
            );
        } catch (err) {
            setErroreAzione(
                err?.message || "Impossibile eliminare il record selezionato.",
            );
        }
    };

    const reimpostaFiltri = () => {
        setTestoRicerca("");
        setQueryUrlSincronizzata("");
        setFiltroClasse("TUTTE");
        setFiltroStato("TUTTI");
        if (searchParams.has("q")) {
            const nuoviParametri = new URLSearchParams(searchParams);
            nuoviParametri.delete("q");
            setSearchParams(nuoviParametri, { replace: true });
        }
    };

    const ciSonoFiltriAttivi =
        Boolean(testoRicerca.trim()) ||
        filtroClasse !== "TUTTE" ||
        filtroStato !== "TUTTI";

    return (
        <section aria-label="Gestione anagrafica studenti">
            <IntestazionePagina
                titolo="Studenti"
                sottotitolo="Registro anagrafico, classi, media voti, presenze e stato scolastico"
                breadcrumb={[{ label: "Home", to: "/" }, { label: "Studenti" }]}
                metaDescrizione="Gestione anagrafica degli studenti con ricerca rapida, filtri per classe e stato e operazioni di inserimento, modifica ed eliminazione."
                azionePrimaria={{
                    label: "+ Nuovo Studente",
                    onClick: apriNuovoStudente,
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

            {/* Pannello form per inserimento o modifica */}
            {mostraForm && (
                <div className="card border shadow-sm mb-4">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            {studenteInModifica
                                ? `Modifica Studente · ${studenteInModifica.nome} (${studenteInModifica.id})`
                                : "Nuovo Studente"}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi modulo studente"
                            onClick={chiudiForm}
                        />
                    </div>
                    <div className="card-body">
                        <FormStudente
                            studenteIniziale={studenteInModifica}
                            onSalva={gestisciSalvataggioStudente}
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
                                htmlFor="filtro-ricerca-studenti"
                                className="form-label small fw-semibold"
                            >
                                Ricerca (matricola, nome, email)
                            </label>
                            <input
                                id="filtro-ricerca-studenti"
                                type="search"
                                className="form-control form-control-sm"
                                placeholder="Cerca per nome, matricola o email..."
                                value={testoRicerca}
                                onChange={(e) => setTestoRicerca(e.target.value)}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-3">
                            <label
                                htmlFor="filtro-classe-studenti"
                                className="form-label small fw-semibold"
                            >
                                Classe
                            </label>
                            <select
                                id="filtro-classe-studenti"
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
                                htmlFor="filtro-stato-studenti"
                                className="form-label small fw-semibold"
                            >
                                Stato
                            </label>
                            <select
                                id="filtro-stato-studenti"
                                className="form-select form-select-sm"
                                value={filtroStato}
                                onChange={(e) => setFiltroStato(e.target.value)}
                            >
                                <option value="TUTTI">Tutti gli stati</option>
                                <option value="Attivo">Attivo</option>
                                <option value="In Osservazione">In Osservazione</option>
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

            {/* Stati di caricamento, errore e lista vuota */}
            {loading && <Loading messaggio="Caricamento registro studenti..." />}

            {!loading && error && (
                <ErroreCaricamento messaggio={error} onRiprova={ricaricaDati} />
            )}

            {!loading && !error && studentiFiltrati.length === 0 && (
                <ListaVuota
                    titolo={
                        ciSonoFiltriAttivi
                            ? "Nessuno studente corrisponde ai filtri"
                            : "Nessuno studente registrato"
                    }
                    descrizione={
                        ciSonoFiltriAttivi
                            ? "Provi a modificare il testo di ricerca o a reimpostare i filtri attivi."
                            : "Può inserire il primo studente nell'anagrafica tramite il pulsante dedicato."
                    }
                    azione={
                        ciSonoFiltriAttivi
                            ? { label: "Reimposta filtri", onClick: reimpostaFiltri }
                            : { label: "+ Nuovo Studente", onClick: apriNuovoStudente }
                    }
                />
            )}

            {/* Tabella anagrafica studenti */}
            {!loading && !error && studentiFiltrati.length > 0 && (
                <div className="card border shadow-sm">
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Elenco Studenti ({studentiFiltrati.length})
                        </h2>
                        <span className="text-secondary small">
                            Totale in archivio: {studenti.length}
                        </span>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light small">
                                <tr>
                                    <th scope="col">Matricola</th>
                                    <th scope="col">Studente</th>
                                    <th scope="col">Classe</th>
                                    <th scope="col">Media Voti</th>
                                    <th scope="col">Presenze</th>
                                    <th scope="col">Stato</th>
                                    <th scope="col" className="text-end">
                                        Azioni
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="small">
                                {studentiFiltrati.map((studente) => (
                                    <tr key={studente.id}>
                                        <td className="fw-semibold text-secondary">
                                            {studente.id}
                                        </td>
                                        <td>
                                            <div className="fw-semibold">{studente.nome}</div>
                                            <div
                                                className="text-secondary"
                                                style={{ fontSize: "0.78rem" }}
                                            >
                                                {studente.email}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="badge text-bg-light border text-dark">
                                                {studente.classe}
                                            </span>
                                        </td>
                                        <td className="fw-semibold">
                                            {studente.mediaVoti !== undefined
                                                ? studente.mediaVoti
                                                : "—"}
                                        </td>
                                        <td>{studente.presenze || "—"}</td>
                                        <td>
                                            <span
                                                className={`badge ${badgeClasseStato(studente.stato)}`}
                                            >
                                                {studente.stato}
                                            </span>
                                        </td>
                                        <td className="text-end">
                                            <div className="d-inline-flex gap-1">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => setStudenteDettaglio(studente)}
                                                >
                                                    Dettagli
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={() => apriModificaStudente(studente)}
                                                >
                                                    Modifica
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() => gestisciEliminazioneStudente(studente)}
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

            {/* Scheda di dettaglio dello studente selezionato */}
            {studenteDettaglio && (
                <div
                    className="card border shadow-sm mt-4"
                    aria-label="Dettaglio studente"
                >
                    <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                        <h2 className="h6 fw-bold mb-0">
                            Scheda Studente · {studenteDettaglio.nome}
                        </h2>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Chiudi scheda dettaglio"
                            onClick={() => setStudenteDettaglio(null)}
                        />
                    </div>
                    <div className="card-body small">
                        <div className="row g-3">
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Matricola</div>
                                <div className="fw-semibold">{studenteDettaglio.id}</div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Classe</div>
                                <div className="fw-semibold">{studenteDettaglio.classe}</div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Media Voti</div>
                                <div className="fw-semibold">{studenteDettaglio.mediaVoti}</div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="text-secondary">Presenze</div>
                                <div className="fw-semibold">{studenteDettaglio.presenze}</div>
                            </div>
                            <div className="col-12 col-md-6">
                                <div className="text-secondary">Email Istituzionale</div>
                                <div className="fw-semibold">{studenteDettaglio.email}</div>
                            </div>
                            <div className="col-12 col-md-6">
                                <div className="text-secondary">Stato</div>
                                <div>
                                    <span
                                        className={`badge ${badgeClasseStato(studenteDettaglio.stato)}`}
                                    >
                                        {studenteDettaglio.stato}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
