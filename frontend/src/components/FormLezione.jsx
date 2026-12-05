import { useState } from "react";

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

function formattaDataOdierna() {
    const oggi = new Date();
    const giorno = String(oggi.getDate()).padStart(2, "0");
    const mese = String(oggi.getMonth() + 1).padStart(2, "0");
    const anno = oggi.getFullYear();
    return `${giorno}/${mese}/${anno}`;
}

function generaCodiceLezione() {
    const numeroCasuale = Math.floor(100 + Math.random() * 899);
    return `L${numeroCasuale}`;
}

const VALORI_INIZIALI_LEZIONE = {
    id: "",
    data: formattaDataOdierna(),
    giorno: "Lunedì",
    fasciaOraria: "08:00 - 09:00",
    classe: "3B",
    materia: "Informatica",
    aula: "Aula 4",
    argomento: "",
    presenze: "24 Presenti",
};

function mappaLezioneInFormData(lezioneRecord) {
    if (!lezioneRecord) {
        return {
            ...VALORI_INIZIALI_LEZIONE,
            id: generaCodiceLezione(),
            data: formattaDataOdierna(),
        };
    }

    return {
        id: lezioneRecord.id || "",
        data: lezioneRecord.data || formattaDataOdierna(),
        giorno: lezioneRecord.giorno || "Lunedì",
        fasciaOraria: lezioneRecord.fasciaOraria || "08:00 - 09:00",
        classe: lezioneRecord.classe || "3B",
        materia: lezioneRecord.materia || "",
        aula: lezioneRecord.aula || "Aula 1",
        argomento: lezioneRecord.argomento || "",
        presenze: lezioneRecord.presenze || "24 Presenti",
    };
}

// Form riutilizzabile per programmare o modificare una lezione nell'orario
export function FormLezione({
    lezioneIniziale = null,
    onSalva,
    onAnnulla,
    inSalvataggio = false,
}) {
    const isModifica = Boolean(lezioneIniziale?.id);
    const chiaveCorrente = lezioneIniziale?.id
        ? `edit-${lezioneIniziale.id}`
        : "nuova-lezione";

    const [chiaveSincronizzata, setChiaveSincronizzata] =
        useState(chiaveCorrente);
    const [formData, setFormData] = useState(() =>
        mappaLezioneInFormData(lezioneIniziale),
    );
    const [erroreValidazione, setErroreValidazione] = useState("");

    if (chiaveSincronizzata !== chiaveCorrente) {
        setChiaveSincronizzata(chiaveCorrente);
        setFormData(mappaLezioneInFormData(lezioneIniziale));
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
        const classePulita = formData.classe.trim().toUpperCase();
        const materiaPulita = formData.materia.trim();
        const aulaPulita = formData.aula.trim() || "Aula 1";
        const argomentoPulito = formData.argomento.trim();
        const dataPulita = formData.data.trim() || formattaDataOdierna();
        const presenzePulite = formData.presenze.trim() || "—";

        if (!codicePulito) {
            setErroreValidazione("Indichi il codice identificativo della lezione.");
            return;
        }

        if (!classePulita) {
            setErroreValidazione("Indichi la classe coinvolta (es. 3B).");
            return;
        }

        if (!materiaPulita || materiaPulita.length < 2) {
            setErroreValidazione("Inserisca la materia della lezione.");
            return;
        }

        if (!argomentoPulito || argomentoPulito.length < 3) {
            setErroreValidazione(
                "Inserisca l'argomento svolto o programmato (almeno 3 caratteri).",
            );
            return;
        }

        const payload = {
            id: codicePulito,
            data: dataPulita,
            giorno: formData.giorno,
            fasciaOraria: formData.fasciaOraria,
            classe: classePulita,
            materia: materiaPulita,
            aula: aulaPulita,
            argomento: argomentoPulito,
            presenze: presenzePulite,
        };

        if (typeof onSalva === "function") {
            await onSalva(payload, isModifica);
        }
    };

    return (
        <form
            onSubmit={gestisciSubmit}
            noValidate
            aria-label="Modulo programmazione lezione"
        >
            {erroreValidazione && (
                <div role="alert" className="alert alert-danger py-2 small">
                    {erroreValidazione}
                </div>
            )}

            <div className="row g-3">
                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-codice-lezione"
                        className="form-label small fw-semibold"
                    >
                        Codice
                    </label>
                    <input
                        id="campo-codice-lezione"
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
                        htmlFor="campo-giorno-lezione"
                        className="form-label small fw-semibold"
                    >
                        Giorno Settimana
                    </label>
                    <select
                        id="campo-giorno-lezione"
                        name="giorno"
                        className="form-select form-select-sm"
                        value={formData.giorno}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        {GIORNI_SETTIMANA.map((giorno) => (
                            <option key={giorno} value={giorno}>
                                {giorno}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-fascia-lezione"
                        className="form-label small fw-semibold"
                    >
                        Fascia Oraria
                    </label>
                    <select
                        id="campo-fascia-lezione"
                        name="fasciaOraria"
                        className="form-select form-select-sm"
                        value={formData.fasciaOraria}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        {FASCE_ORARIE.map((fascia) => (
                            <option key={fascia} value={fascia}>
                                {fascia}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-data-lezione"
                        className="form-label small fw-semibold"
                    >
                        Data Riferimento
                    </label>
                    <input
                        id="campo-data-lezione"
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
                        htmlFor="campo-classe-lezione"
                        className="form-label small fw-semibold"
                    >
                        Classe
                    </label>
                    <input
                        id="campo-classe-lezione"
                        name="classe"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. 3B"
                        value={formData.classe}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-materia-lezione"
                        className="form-label small fw-semibold"
                    >
                        Materia
                    </label>
                    <input
                        id="campo-materia-lezione"
                        name="materia"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Informatica"
                        value={formData.materia}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-2">
                    <label
                        htmlFor="campo-aula-lezione"
                        className="form-label small fw-semibold"
                    >
                        Aula
                    </label>
                    <input
                        id="campo-aula-lezione"
                        name="aula"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Aula 4"
                        value={formData.aula}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-presenze-lezione"
                        className="form-label small fw-semibold"
                    >
                        Presenze / Nota
                    </label>
                    <input
                        id="campo-presenze-lezione"
                        name="presenze"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. 24 Presenti"
                        value={formData.presenze}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12">
                    <label
                        htmlFor="campo-argomento-lezione"
                        className="form-label small fw-semibold"
                    >
                        Argomento della Lezione
                    </label>
                    <input
                        id="campo-argomento-lezione"
                        name="argomento"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Componenti React, Props e gestione dello stato"
                        value={formData.argomento}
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
                            : "Aggiungi Lezione"}
                </button>
            </div>
        </form>
    );
}
