import { useState } from "react";

const VALORI_INIZIALI_DOCENTE = {
    id: "",
    docente: "",
    materiaPrincipale: "Informatica",
    classiAssegnate: "3B, 4B",
    oreSettimanali: "18",
    stato: "Attivo",
};

function generaCodiceDocente() {
    const numeroCasuale = Math.floor(100 + Math.random() * 899);
    return `T${numeroCasuale}`;
}

function mappaDocenteInFormData(docenteRecord) {
    if (!docenteRecord) {
        return {
            ...VALORI_INIZIALI_DOCENTE,
            id: generaCodiceDocente(),
        };
    }

    return {
        id: docenteRecord.id || "",
        docente: docenteRecord.docente || "",
        materiaPrincipale: docenteRecord.materiaPrincipale || "Informatica",
        classiAssegnate: docenteRecord.classiAssegnate || "",
        oreSettimanali:
            docenteRecord.oreSettimanali !== undefined
                ? String(docenteRecord.oreSettimanali)
                : "18",
        stato: docenteRecord.stato || "Attivo",
    };
}

// Form riutilizzabile per aggiungere o modificare un record docente
export function FormDocente({
    docenteIniziale = null,
    onSalva,
    onAnnulla,
    inSalvataggio = false,
}) {
    const isModifica = Boolean(docenteIniziale?.id);
    const chiaveCorrente = docenteIniziale?.id
        ? `edit-${docenteIniziale.id}`
        : "nuovo-docente";

    const [chiaveSincronizzata, setChiaveSincronizzata] =
        useState(chiaveCorrente);
    const [formData, setFormData] = useState(() =>
        mappaDocenteInFormData(docenteIniziale),
    );
    const [erroreValidazione, setErroreValidazione] = useState("");

    if (chiaveSincronizzata !== chiaveCorrente) {
        setChiaveSincronizzata(chiaveCorrente);
        setFormData(mappaDocenteInFormData(docenteIniziale));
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
        const nominativoPulito = formData.docente.trim();
        const materiaPulita = formData.materiaPrincipale.trim();
        const classiPulite = formData.classiAssegnate.trim();
        const oreNumeriche = Number(formData.oreSettimanali);

        if (!codicePulito) {
            setErroreValidazione("Indichi il codice identificativo del docente.");
            return;
        }

        if (!nominativoPulito || nominativoPulito.length < 3) {
            setErroreValidazione(
                "Inserisca il nominativo del docente (almeno 3 caratteri).",
            );
            return;
        }

        if (!materiaPulita) {
            setErroreValidazione("Indichi la materia principale assegnata.");
            return;
        }

        if (Number.isNaN(oreNumeriche) || oreNumeriche < 1 || oreNumeriche > 36) {
            setErroreValidazione(
                "Le ore settimanali devono essere comprese tra 1 e 36.",
            );
            return;
        }

        const payload = {
            id: codicePulito,
            docente: nominativoPulito,
            materiaPrincipale: materiaPulita,
            classiAssegnate: classiPulite || "Da assegnare",
            oreSettimanali: oreNumeriche,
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
            aria-label="Modulo anagrafica docente"
        >
            {erroreValidazione && (
                <div role="alert" className="alert alert-danger py-2 small">
                    {erroreValidazione}
                </div>
            )}

            <div className="row g-3">
                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-codice-docente"
                        className="form-label small fw-semibold"
                    >
                        Codice Docente
                    </label>
                    <input
                        id="campo-codice-docente"
                        name="id"
                        type="text"
                        className="form-control form-control-sm"
                        value={formData.id}
                        onChange={gestisciCambioCampo}
                        disabled={isModifica || inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-8">
                    <label
                        htmlFor="campo-nominativo-docente"
                        className="form-label small fw-semibold"
                    >
                        Cognome e Nome
                    </label>
                    <input
                        id="campo-nominativo-docente"
                        name="docente"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Conti Elena"
                        value={formData.docente}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-materia-docente"
                        className="form-label small fw-semibold"
                    >
                        Materia Principale
                    </label>
                    <input
                        id="campo-materia-docente"
                        name="materiaPrincipale"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Informatica"
                        value={formData.materiaPrincipale}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-classi-docente"
                        className="form-label small fw-semibold"
                    >
                        Classi Assegnate
                    </label>
                    <input
                        id="campo-classi-docente"
                        name="classiAssegnate"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. 3B, 4B"
                        value={formData.classiAssegnate}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-2">
                    <label
                        htmlFor="campo-ore-docente"
                        className="form-label small fw-semibold"
                    >
                        Ore / Sett.
                    </label>
                    <input
                        id="campo-ore-docente"
                        name="oreSettimanali"
                        type="number"
                        min="1"
                        max="36"
                        className="form-control form-control-sm"
                        value={formData.oreSettimanali}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-2">
                    <label
                        htmlFor="campo-stato-docente"
                        className="form-label small fw-semibold"
                    >
                        Stato
                    </label>
                    <select
                        id="campo-stato-docente"
                        name="stato"
                        className="form-select form-select-sm"
                        value={formData.stato}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        <option value="Attivo">Attivo</option>
                        <option value="In Congedo">In Congedo</option>
                        <option value="Supplenza">Supplenza</option>
                    </select>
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
                            : "Aggiungi Docente"}
                </button>
            </div>
        </form>
    );
}
