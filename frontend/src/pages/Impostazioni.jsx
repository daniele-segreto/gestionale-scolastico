// src/pages/Impostazioni.jsx
// Pagina dedicata alla configurazione dell'istituto e all'attivazione/disattivazione dei servizi principali.

import { useEffect, useState } from "react";
import { IntestazionePagina } from "../components/IntestazionePagina";
import { ErroreCaricamento, Loading } from "../components/StatiInterfaccia";
import { useGestionale } from "../context/useGestionale";

// Stato iniziale di sicurezza nel caso impostazioni non sia ancora presente nello stato globale
const IMPOSTAZIONI_VUOTE = {
    nomeScuola: "",
    codiceMeccanografico: "",
    emailContatto: "",
    telefono: "",
    iscrizioniOnline: false,
    registroElettronico: false,
    notificheSms: false,
    doppiaAutenticazione: false,
};

export default function Impostazioni() {
    // Recuperiamo stato globale e funzioni dal Context del gestionale
    const { impostazioni, loading, error, salvaImpostazioni, ricaricaDati } =
        useGestionale();

    // Stato locale del form per la modifica controllata prima del salvataggio
    const [formData, setFormData] = useState(IMPOSTAZIONI_VUOTE);

    // Stati locali per il feedback visivo durante il salvataggio
    const [salvando, setSalvando] = useState(false);
    const [messaggioEsito, setMessaggioEsito] = useState("");
    const [erroreSalvataggio, setErroreSalvataggio] = useState("");

    // Sincronizza il form locale quando arrivano o cambiano le impostazioni dal Context
    useEffect(() => {
        if (impostazioni && typeof impostazioni === "object") {
            setFormData({
                ...IMPOSTAZIONI_VUOTE,
                ...impostazioni,
            });
        }
    }, [impostazioni]);

    // Gestisce la modifica dei campi testuali, email e telefono
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (messaggioEsito) setMessaggioEsito("");
        if (erroreSalvataggio) setErroreSalvataggio("");

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Gestisce gli interruttori booleani relativi ai servizi dell'istituto
    const handleToggleChange = (e) => {
        const { name, checked } = e.target;

        if (messaggioEsito) setMessaggioEsito("");
        if (erroreSalvataggio) setErroreSalvataggio("");

        setFormData((prev) => ({
            ...prev,
            [name]: checked,
        }));
    };

    // Ripristina i valori attualmente presenti nello stato globale
    const handleRipristina = () => {
        setFormData({
            ...IMPOSTAZIONI_VUOTE,
            ...(impostazioni || {}),
        });
        setMessaggioEsito("");
        setErroreSalvataggio("");
    };

    // Invio del form: validazione minima, chiamata a salvaImpostazioni e gestione esito
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessaggioEsito("");
        setErroreSalvataggio("");

        const payload = {
            nomeScuola: formData.nomeScuola.trim(),
            codiceMeccanografico: formData.codiceMeccanografico.trim(),
            emailContatto: formData.emailContatto.trim(),
            telefono: formData.telefono.trim(),
            iscrizioniOnline: Boolean(formData.iscrizioniOnline),
            registroElettronico: Boolean(formData.registroElettronico),
            notificheSms: Boolean(formData.notificheSms),
            doppiaAutenticazione: Boolean(formData.doppiaAutenticazione),
        };

        if (!payload.nomeScuola || !payload.codiceMeccanografico) {
            setErroreSalvataggio(
                "Inserisca almeno la denominazione dell'istituto e il codice meccanografico.",
            );
            return;
        }

        try {
            setSalvando(true);
            await salvaImpostazioni(payload);
            setMessaggioEsito("Impostazioni dell'istituto salvate con successo.");
        } catch (err) {
            setErroreSalvataggio(
                err?.message || "Impossibile salvare le impostazioni al momento.",
            );
        } finally {
            setSalvando(false);
        }
    };

    return (
        <section aria-labelledby="titolo-impostazioni">
            <IntestazionePagina
                titolo="Impostazioni"
                sottotitolo="Gestione dati anagrafici dell'istituto, contatti e opzioni attive dei servizi."
                breadcrumb={[{ label: "Home", to: "/" }, { label: "Impostazioni" }]}
                metaDescrizione="Configurazione dati dell'istituto e gestione dei servizi attivi nel Gestionale Scolastico."
            />

            {loading && !impostazioni ? (
                <Loading messaggio="Caricamento impostazioni dell'istituto..." />
            ) : error && !impostazioni ? (
                <ErroreCaricamento messaggio={error} onRiprova={ricaricaDati} />
            ) : (
                <form onSubmit={handleSubmit} noValidate>
                    {messaggioEsito && (
                        <div className="alert alert-success" role="status">
                            {messaggioEsito}
                        </div>
                    )}

                    {erroreSalvataggio && (
                        <div className="alert alert-danger" role="alert">
                            {erroreSalvataggio}
                        </div>
                    )}

                    <div className="row g-4">
                        {/* Colonna sinistra: dati identificativi e recapiti dell'istituto */}
                        <div className="col-12 col-lg-7">
                            <div className="card border shadow-sm h-100">
                                <div className="card-header bg-white border-bottom py-3">
                                    <h2 id="titolo-impostazioni" className="h6 mb-0 fw-bold">
                                        Dati dell&apos;Istituto
                                    </h2>
                                </div>

                                <div className="card-body">
                                    <div className="row g-3">
                                        <div className="col-12">
                                            <label
                                                htmlFor="nomeScuola"
                                                className="form-label small fw-semibold"
                                            >
                                                Denominazione Istituto *
                                            </label>
                                            <input
                                                id="nomeScuola"
                                                name="nomeScuola"
                                                type="text"
                                                className="form-control form-control-sm"
                                                value={formData.nomeScuola}
                                                onChange={handleChange}
                                                placeholder="Es. Istituto Superiore Alessandro Volta"
                                                required
                                            />
                                        </div>

                                        <div className="col-12 col-md-6">
                                            <label
                                                htmlFor="codiceMeccanografico"
                                                className="form-label small fw-semibold"
                                            >
                                                Codice Meccanografico *
                                            </label>
                                            <input
                                                id="codiceMeccanografico"
                                                name="codiceMeccanografico"
                                                type="text"
                                                className="form-control form-control-sm"
                                                value={formData.codiceMeccanografico}
                                                onChange={handleChange}
                                                placeholder="Es. RMIS08400L"
                                                required
                                            />
                                        </div>

                                        <div className="col-12 col-md-6">
                                            <label
                                                htmlFor="telefono"
                                                className="form-label small fw-semibold"
                                            >
                                                Telefono Segreteria
                                            </label>
                                            <input
                                                id="telefono"
                                                name="telefono"
                                                type="tel"
                                                className="form-control form-control-sm"
                                                value={formData.telefono}
                                                onChange={handleChange}
                                                placeholder="Es. +39 06 1234567"
                                            />
                                        </div>

                                        <div className="col-12">
                                            <label
                                                htmlFor="emailContatto"
                                                className="form-label small fw-semibold"
                                            >
                                                Email Istituzionale di Contatto
                                            </label>
                                            <input
                                                id="emailContatto"
                                                name="emailContatto"
                                                type="email"
                                                className="form-control form-control-sm"
                                                value={formData.emailContatto}
                                                onChange={handleChange}
                                                placeholder="Es. info@volta.edu.it"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Colonna destra: servizi e funzionalità attive */}
                        <div className="col-12 col-lg-5">
                            <div className="card border shadow-sm h-100">
                                <div className="card-header bg-white border-bottom py-3">
                                    <h2 className="h6 mb-0 fw-bold">Servizi e Sicurezza</h2>
                                </div>

                                <div className="card-body d-flex flex-column gap-3">
                                    <div className="form-check form-switch">
                                        <input
                                            id="iscrizioniOnline"
                                            name="iscrizioniOnline"
                                            type="checkbox"
                                            className="form-check-input"
                                            role="switch"
                                            checked={Boolean(formData.iscrizioniOnline)}
                                            onChange={handleToggleChange}
                                        />
                                        <label
                                            htmlFor="iscrizioniOnline"
                                            className="form-check-label small fw-semibold"
                                        >
                                            Iscrizioni Online
                                        </label>
                                        <div className="form-text mt-0">
                                            Abilita la gestione digitale delle domande di iscrizione.
                                        </div>
                                    </div>

                                    <div className="form-check form-switch">
                                        <input
                                            id="registroElettronico"
                                            name="registroElettronico"
                                            type="checkbox"
                                            className="form-check-input"
                                            role="switch"
                                            checked={Boolean(formData.registroElettronico)}
                                            onChange={handleToggleChange}
                                        />
                                        <label
                                            htmlFor="registroElettronico"
                                            className="form-check-label small fw-semibold"
                                        >
                                            Registro Elettronico
                                        </label>
                                        <div className="form-text mt-0">
                                            Consente la compilazione di firme, lezioni e valutazioni.
                                        </div>
                                    </div>

                                    <div className="form-check form-switch">
                                        <input
                                            id="notificheSms"
                                            name="notificheSms"
                                            type="checkbox"
                                            className="form-check-input"
                                            role="switch"
                                            checked={Boolean(formData.notificheSms)}
                                            onChange={handleToggleChange}
                                        />
                                        <label
                                            htmlFor="notificheSms"
                                            className="form-check-label small fw-semibold"
                                        >
                                            Notifiche SMS alle Famiglie
                                        </label>
                                        <div className="form-text mt-0">
                                            Invia avvisi rapidi per comunicazioni urgenti o assenze.
                                        </div>
                                    </div>

                                    <div className="form-check form-switch">
                                        <input
                                            id="doppiaAutenticazione"
                                            name="doppiaAutenticazione"
                                            type="checkbox"
                                            className="form-check-input"
                                            role="switch"
                                            checked={Boolean(formData.doppiaAutenticazione)}
                                            onChange={handleToggleChange}
                                        />
                                        <label
                                            htmlFor="doppiaAutenticazione"
                                            className="form-check-label small fw-semibold"
                                        >
                                            Doppia Autenticazione (2FA)
                                        </label>
                                        <div className="form-text mt-0">
                                            Richiede un secondo fattore di verifica per gli account
                                            abilitati.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={handleRipristina}
                            disabled={salvando}
                        >
                            Ripristina
                        </button>

                        <button
                            type="submit"
                            className="btn btn-scuola-primary btn-sm fw-medium"
                            disabled={salvando}
                        >
                            {salvando ? "Salvataggio in corso..." : "Salva impostazioni"}
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}
