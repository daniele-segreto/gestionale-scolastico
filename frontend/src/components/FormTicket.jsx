// src/components/FormTicket.jsx
// Form riutilizzabile per aprire o modificare un ticket di assistenza tecnica o didattica.

import { useState } from "react";

// Restituisce la data odierna formattata come GG/MM/AAAA
function formattaDataOdierna() {
    const oggi = new Date();
    const giorno = String(oggi.getDate()).padStart(2, "0");
    const mese = String(oggi.getMonth() + 1).padStart(2, "0");
    const anno = oggi.getFullYear();
    return `${giorno}/${mese}/${anno}`;
}

// Genera un codice identificativo leggibile per il nuovo ticket (es. T-084)
function generaCodiceTicket() {
    const numeroCasuale = Math.floor(10 + Math.random() * 89);
    return `T-0${numeroCasuale}`;
}

const VALORI_INIZIALI_TICKET = {
    id: "",
    oggetto: "",
    data: formattaDataOdierna(),
    priorita: "Media",
    stato: "Aperto",
};

function mappaTicketInFormData(recordTicket) {
    if (!recordTicket) {
        return {
            ...VALORI_INIZIALI_TICKET,
            id: generaCodiceTicket(),
            data: formattaDataOdierna(),
        };
    }

    return {
        id: recordTicket.id || "",
        oggetto: recordTicket.oggetto || "",
        data: recordTicket.data || formattaDataOdierna(),
        priorita: recordTicket.priorita || "Media",
        stato: recordTicket.stato || "Aperto",
    };
}

export function FormTicket({
    ticketIniziale = null,
    onSalva,
    onAnnulla,
    inSalvataggio = false,
}) {
    const isModifica = Boolean(ticketIniziale?.id);
    const chiaveCorrente = ticketIniziale?.id
        ? `edit-${ticketIniziale.id}`
        : "nuovo-ticket";

    const [chiaveSincronizzata, setChiaveSincronizzata] =
        useState(chiaveCorrente);
    const [formData, setFormData] = useState(() =>
        mappaTicketInFormData(ticketIniziale),
    );
    const [erroreValidazione, setErroreValidazione] = useState("");

    // Riallinea i campi se l'utente passa da un ticket in modifica a un nuovo ticket
    if (chiaveSincronizzata !== chiaveCorrente) {
        setChiaveSincronizzata(chiaveCorrente);
        setFormData(mappaTicketInFormData(ticketIniziale));
        setErroreValidazione("");
    }

    const gestisciCambioCampo = (e) => {
        const { name, value } = e.target;
        if (erroreValidazione) setErroreValidazione("");
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const gestisciSubmit = async (e) => {
        e.preventDefault();
        setErroreValidazione("");

        const codicePulito = formData.id.trim().toUpperCase();
        const oggettoPulito = formData.oggetto.trim();
        const dataPulita = formData.data.trim() || formattaDataOdierna();

        if (!codicePulito) {
            setErroreValidazione("Indichi il codice identificativo del ticket.");
            return;
        }

        if (!oggettoPulito || oggettoPulito.length < 4) {
            setErroreValidazione(
                "Inserisca una descrizione sintetica del problema (almeno 4 caratteri).",
            );
            return;
        }

        const payload = {
            id: codicePulito,
            oggetto: oggettoPulito,
            data: dataPulita,
            priorita: formData.priorita,
            stato: formData.stato,
        };

        if (typeof onSalva === "function") {
            await onSalva(payload, isModifica);
        }
    };

    return (
        <form
            onSubmit={gestisciSubmit}
            noValidate
            aria-label="Modulo ticket di supporto"
        >
            {erroreValidazione && (
                <div role="alert" className="alert alert-danger py-2 small">
                    {erroreValidazione}
                </div>
            )}

            <div className="row g-3">
                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-codice-ticket"
                        className="form-label small fw-semibold"
                    >
                        Codice Ticket
                    </label>
                    <input
                        id="campo-codice-ticket"
                        name="id"
                        type="text"
                        className="form-control form-control-sm"
                        value={formData.id}
                        onChange={gestisciCambioCampo}
                        disabled={isModifica || inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-data-ticket"
                        className="form-label small fw-semibold"
                    >
                        Data Apertura
                    </label>
                    <input
                        id="campo-data-ticket"
                        name="data"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="GG/MM/AAAA"
                        value={formData.data}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-priorita-ticket"
                        className="form-label small fw-semibold"
                    >
                        Priorità
                    </label>
                    <select
                        id="campo-priorita-ticket"
                        name="priorita"
                        className="form-select form-select-sm"
                        value={formData.priorita}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        <option value="Bassa">Bassa</option>
                        <option value="Media">Media</option>
                        <option value="Alta">Alta</option>
                    </select>
                </div>

                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-stato-ticket"
                        className="form-label small fw-semibold"
                    >
                        Stato Ticket
                    </label>
                    <select
                        id="campo-stato-ticket"
                        name="stato"
                        className="form-select form-select-sm"
                        value={formData.stato}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        <option value="Aperto">Aperto</option>
                        <option value="In Lavorazione">In Lavorazione</option>
                        <option value="Chiuso">Chiuso</option>
                    </select>
                </div>

                <div className="col-12">
                    <label
                        htmlFor="campo-oggetto-ticket"
                        className="form-label small fw-semibold"
                    >
                        Oggetto / Richiesta di Supporto
                    </label>
                    <input
                        id="campo-oggetto-ticket"
                        name="oggetto"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Problema accesso registro elettronico per la classe 3B"
                        value={formData.oggetto}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                        required
                    />
                </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                {typeof onAnnulla === "function" && (
                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={onAnnulla}
                        disabled={inSalvataggio}
                    >
                        Annulla
                    </button>
                )}
                <button
                    type="submit"
                    className="btn btn-scuola-primary btn-sm fw-medium"
                    disabled={inSalvataggio}
                >
                    {inSalvataggio
                        ? "Salvataggio in corso..."
                        : isModifica
                            ? "Salva Modifiche"
                            : "Apri Ticket"}
                </button>
            </div>
        </form>
    );
}
