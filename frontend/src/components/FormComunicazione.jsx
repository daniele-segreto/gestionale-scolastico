import { useState } from "react";

function formattaDataOdierna() {
    const oggi = new Date();
    const giorno = String(oggi.getDate()).padStart(2, "0");
    const mese = String(oggi.getMonth() + 1).padStart(2, "0");
    const anno = oggi.getFullYear();
    return `${giorno}/${mese}/${anno}`;
}

function generaCodiceComunicazione() {
    const numeroCasuale = Math.floor(10 + Math.random() * 89);
    return `COM${numeroCasuale}`;
}

const VALORI_INIZIALI_COMUNICAZIONE = {
    id: "",
    data: formattaDataOdierna(),
    tipologia: "Circolare",
    destinatari: "Tutte le Classi",
    oggetto: "",
    stato: "Da Leggere",
};

function mappaComunicazioneInFormData(recordComunicazione) {
    if (!recordComunicazione) {
        return {
            ...VALORI_INIZIALI_COMUNICAZIONE,
            id: generaCodiceComunicazione(),
            data: formattaDataOdierna(),
        };
    }

    return {
        id: recordComunicazione.id || "",
        data: recordComunicazione.data || formattaDataOdierna(),
        tipologia: recordComunicazione.tipologia || "Circolare",
        destinatari: recordComunicazione.destinatari || "Tutte le Classi",
        oggetto: recordComunicazione.oggetto || "",
        stato: recordComunicazione.stato || "Da Leggere",
    };
}

// Form riutilizzabile per pubblicare o modificare una circolare o comunicazione
export function FormComunicazione({
    comunicazioneIniziale = null,
    onSalva,
    onAnnulla,
    inSalvataggio = false,
}) {
    const isModifica = Boolean(comunicazioneIniziale?.id);
    const chiaveCorrente = comunicazioneIniziale?.id
        ? `edit-${comunicazioneIniziale.id}`
        : "nuova-comunicazione";

    const [chiaveSincronizzata, setChiaveSincronizzata] =
        useState(chiaveCorrente);
    const [formData, setFormData] = useState(() =>
        mappaComunicazioneInFormData(comunicazioneIniziale),
    );
    const [erroreValidazione, setErroreValidazione] = useState("");

    if (chiaveSincronizzata !== chiaveCorrente) {
        setChiaveSincronizzata(chiaveCorrente);
        setFormData(mappaComunicazioneInFormData(comunicazioneIniziale));
        setErroreValidazione("");
    }

    const gestisciCambioCampo = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const gestisciSubmit = async (e) => {
        e.preventDefault();
        setErroreValidazione("");

        const codicePulito = formData.id.trim().toUpperCase();
        const dataPulita = formData.data.trim() || formattaDataOdierna();
        const tipologiaPulita = formData.tipologia.trim() || "Circolare";
        const destinatariPuliti = formData.destinatari.trim() || "Tutte le Classi";
        const oggettoPulito = formData.oggetto.trim();

        if (!codicePulito) {
            setErroreValidazione(
                "Indichi il codice identificativo della comunicazione.",
            );
            return;
        }

        if (!oggettoPulito || oggettoPulito.length < 4) {
            setErroreValidazione(
                "Inserisca l'oggetto della circolare o comunicazione (almeno 4 caratteri).",
            );
            return;
        }

        const payload = {
            id: codicePulito,
            data: dataPulita,
            tipologia: tipologiaPulita,
            destinatari: destinatariPuliti,
            oggetto: oggettoPulito,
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
            aria-label="Modulo comunicazione e circolare"
        >
            {erroreValidazione && (
                <div role="alert" className="alert alert-danger py-2 small">
                    {erroreValidazione}
                </div>
            )}

            <div className="row g-3">
                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-codice-comunicazione"
                        className="form-label small fw-semibold"
                    >
                        Codice
                    </label>
                    <input
                        id="campo-codice-comunicazione"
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
                        htmlFor="campo-data-comunicazione"
                        className="form-label small fw-semibold"
                    >
                        Data
                    </label>
                    <input
                        id="campo-data-comunicazione"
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
                        htmlFor="campo-tipologia-comunicazione"
                        className="form-label small fw-semibold"
                    >
                        Tipologia
                    </label>
                    <select
                        id="campo-tipologia-comunicazione"
                        name="tipologia"
                        className="form-select form-select-sm"
                        value={formData.tipologia}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        <option value="Circolare">Circolare</option>
                        <option value="Avviso">Avviso</option>
                        <option value="Convocazione">Convocazione</option>
                    </select>
                </div>

                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-stato-comunicazione"
                        className="form-label small fw-semibold"
                    >
                        Stato Lettura
                    </label>
                    <select
                        id="campo-stato-comunicazione"
                        name="stato"
                        className="form-select form-select-sm"
                        value={formData.stato}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        <option value="Da Leggere">Da Leggere</option>
                        <option value="Letto">Letto</option>
                    </select>
                </div>

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-destinatari-comunicazione"
                        className="form-label small fw-semibold"
                    >
                        Destinatari
                    </label>
                    <input
                        id="campo-destinatari-comunicazione"
                        name="destinatari"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Tutte le Classi oppure 3B, 3C"
                        value={formData.destinatari}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-8">
                    <label
                        htmlFor="campo-oggetto-comunicazione"
                        className="form-label small fw-semibold"
                    >
                        Oggetto della Circolare / Comunicazione
                    </label>
                    <input
                        id="campo-oggetto-comunicazione"
                        name="oggetto"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Convocazione consiglio di classe straordinario"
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
                        ? "Pubblicazione in corso..."
                        : isModifica
                            ? "Salva Modifiche"
                            : "Pubblica Comunicazione"}
                </button>
            </div>
        </form>
    );
}
