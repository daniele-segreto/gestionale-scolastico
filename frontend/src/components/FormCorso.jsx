import { useState } from "react";

const VALORI_INIZIALI_CORSO = {
    id: "",
    materia: "Informatica",
    classiAssociate: "3B, 4B",
    docenteResponsabile: "Prof. Daniele Segreto",
    oreSettimanali: "18 Ore",
    stato: "Attivo",
};

function generaCodiceCorso() {
    const numeroCasuale = Math.floor(100 + Math.random() * 899);
    return `C${numeroCasuale}`;
}

function mappaCorsoInFormData(corsoRecord) {
    if (!corsoRecord) {
        return {
            ...VALORI_INIZIALI_CORSO,
            id: generaCodiceCorso(),
        };
    }

    return {
        id: corsoRecord.id || "",
        materia: corsoRecord.materia || "",
        classiAssociate: corsoRecord.classiAssociate || "",
        docenteResponsabile: corsoRecord.docenteResponsabile || "",
        oreSettimanali: corsoRecord.oreSettimanali || "18 Ore",
        stato: corsoRecord.stato || "Attivo",
    };
}

// Form riutilizzabile per aggiungere o modificare un corso/materia
export function FormCorso({
    corsoIniziale = null,
    onSalva,
    onAnnulla,
    inSalvataggio = false,
}) {
    const isModifica = Boolean(corsoIniziale?.id);
    const chiaveCorrente = corsoIniziale?.id
        ? `edit-${corsoIniziale.id}`
        : "nuovo-corso";

    const [chiaveSincronizzata, setChiaveSincronizzata] =
        useState(chiaveCorrente);
    const [formData, setFormData] = useState(() =>
        mappaCorsoInFormData(corsoIniziale),
    );
    const [erroreValidazione, setErroreValidazione] = useState("");

    if (chiaveSincronizzata !== chiaveCorrente) {
        setChiaveSincronizzata(chiaveCorrente);
        setFormData(mappaCorsoInFormData(corsoIniziale));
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
        const materiaPulita = formData.materia.trim();
        const classiPulite = formData.classiAssociate.trim();
        const docentePulito = formData.docenteResponsabile.trim();
        const orePulite = formData.oreSettimanali.trim() || "18 Ore";

        if (!codicePulito) {
            setErroreValidazione("Indichi il codice identificativo del corso.");
            return;
        }

        if (!materiaPulita || materiaPulita.length < 2) {
            setErroreValidazione("Inserisca il nome della materia o del corso.");
            return;
        }

        if (!docentePulito) {
            setErroreValidazione("Indichi il docente responsabile.");
            return;
        }

        const payload = {
            id: codicePulito,
            materia: materiaPulita,
            classiAssociate: classiPulite || "Da assegnare",
            docenteResponsabile: docentePulito,
            oreSettimanali: orePulite,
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
            aria-label="Modulo corso e materia"
        >
            {erroreValidazione && (
                <div role="alert" className="alert alert-danger py-2 small">
                    {erroreValidazione}
                </div>
            )}

            <div className="row g-3">
                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-codice-corso"
                        className="form-label small fw-semibold"
                    >
                        Codice Corso
                    </label>
                    <input
                        id="campo-codice-corso"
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
                        htmlFor="campo-materia-corso"
                        className="form-label small fw-semibold"
                    >
                        Materia / Corso
                    </label>
                    <input
                        id="campo-materia-corso"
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

                <div className="col-12 col-sm-6">
                    <label
                        htmlFor="campo-docente-corso"
                        className="form-label small fw-semibold"
                    >
                        Docente Responsabile
                    </label>
                    <input
                        id="campo-docente-corso"
                        name="docenteResponsabile"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Prof. Daniele Segreto"
                        value={formData.docenteResponsabile}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-6">
                    <label
                        htmlFor="campo-classi-corso"
                        className="form-label small fw-semibold"
                    >
                        Classi Associate
                    </label>
                    <input
                        id="campo-classi-corso"
                        name="classiAssociate"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. 3B, 4B"
                        value={formData.classiAssociate}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-6">
                    <label
                        htmlFor="campo-ore-corso"
                        className="form-label small fw-semibold"
                    >
                        Monte Ore Settimanale
                    </label>
                    <input
                        id="campo-ore-corso"
                        name="oreSettimanali"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. 18 Ore"
                        value={formData.oreSettimanali}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-6">
                    <label
                        htmlFor="campo-stato-corso"
                        className="form-label small fw-semibold"
                    >
                        Stato Corso
                    </label>
                    <select
                        id="campo-stato-corso"
                        name="stato"
                        className="form-select form-select-sm"
                        value={formData.stato}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        <option value="Attivo">Attivo</option>
                        <option value="In Programmazione">In Programmazione</option>
                        <option value="Sospeso">Sospeso</option>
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
                            : "Aggiungi Corso"}
                </button>
            </div>
        </form>
    );
}