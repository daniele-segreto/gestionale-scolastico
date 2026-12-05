import { useState } from "react";

const VALORI_INIZIALI_VALUTAZIONE = {
    id: "",
    studente: "",
    classe: "3B",
    materia: "Informatica",
    proveScritte: "",
    proveOrali: "",
    media: "",
    esitoPagella: "Promosso",
};

function generaCodiceValutazione() {
    const numeroCasuale = Math.floor(104 + Math.random() * 895);
    return `#${numeroCasuale}`;
}

function calcolaMediaDaProve(proveScritteStr, proveOraliStr) {
    const parti = `${proveScritteStr || ""},${proveOraliStr || ""}`
        .split(",")
        .map((pezzo) => Number(pezzo.trim().replace(",", ".")))
        .filter((valore) => !Number.isNaN(valore) && valore >= 0 && valore <= 10);

    if (parti.length === 0) return null;
    const somma = parti.reduce((acc, num) => acc + num, 0);
    return Number((somma / parti.length).toFixed(1));
}

function mappaValutazioneInFormData(recordValutazione) {
    if (!recordValutazione) {
        return {
            ...VALORI_INIZIALI_VALUTAZIONE,
            id: generaCodiceValutazione(),
        };
    }

    return {
        id: recordValutazione.id || "",
        studente: recordValutazione.studente || "",
        classe: recordValutazione.classe || "3B",
        materia: recordValutazione.materia || "Informatica",
        proveScritte: recordValutazione.proveScritte || "",
        proveOrali: recordValutazione.proveOrali || "",
        media:
            recordValutazione.media !== undefined && recordValutazione.media !== null
                ? String(recordValutazione.media)
                : "",
        esitoPagella: recordValutazione.esitoPagella || "Promosso",
    };
}

// Form riutilizzabile per inserire o modificare una scheda di valutazione e pagella
export function FormValutazione({
    valutazioneIniziale = null,
    onSalva,
    onAnnulla,
    inSalvataggio = false,
}) {
    const isModifica = Boolean(valutazioneIniziale?.id);
    const chiaveCorrente = valutazioneIniziale?.id
        ? `edit-${valutazioneIniziale.id}`
        : "nuova-valutazione";

    const [chiaveSincronizzata, setChiaveSincronizzata] =
        useState(chiaveCorrente);
    const [formData, setFormData] = useState(() =>
        mappaValutazioneInFormData(valutazioneIniziale),
    );
    const [erroreValidazione, setErroreValidazione] = useState("");

    if (chiaveSincronizzata !== chiaveCorrente) {
        setChiaveSincronizzata(chiaveCorrente);
        setFormData(mappaValutazioneInFormData(valutazioneIniziale));
        setErroreValidazione("");
    }

    const gestisciCambioCampo = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const gestisciCalcolaMedia = () => {
        const mediaCalcolata = calcolaMediaDaProve(
            formData.proveScritte,
            formData.proveOrali,
        );

        if (mediaCalcolata === null) {
            setErroreValidazione(
                "Inserisca almeno un voto numerico valido (tra 0 e 10) nelle prove scritte o orali per calcolare la media.",
            );
            return;
        }

        setErroreValidazione("");
        setFormData((prev) => ({
            ...prev,
            media: String(mediaCalcolata),
            esitoPagella: mediaCalcolata < 6 ? "Con Debito" : "Promosso",
        }));
    };

    const gestisciSubmit = async (e) => {
        e.preventDefault();
        setErroreValidazione("");

        const codicePulito = formData.id.trim();
        const studentePulito = formData.studente.trim();
        const classePulita = formData.classe.trim().toUpperCase();
        const materiaPulita = formData.materia.trim();
        const proveScrittePulite = formData.proveScritte.trim() || "—";
        const proveOraliPulite = formData.proveOrali.trim() || "—";

        const mediaAutomatica = calcolaMediaDaProve(
            formData.proveScritte,
            formData.proveOrali,
        );
        const mediaInserita = Number(
            String(formData.media).trim().replace(",", "."),
        );
        const mediaFinale =
            formData.media !== "" && !Number.isNaN(mediaInserita)
                ? mediaInserita
                : mediaAutomatica;

        if (!codicePulito) {
            setErroreValidazione("Indichi il codice identificativo della scheda.");
            return;
        }

        if (!studentePulito || studentePulito.length < 3) {
            setErroreValidazione(
                "Inserisca il nominativo dello studente (almeno 3 caratteri).",
            );
            return;
        }

        if (!classePulita) {
            setErroreValidazione("Indichi la classe dello studente (es. 3B).");
            return;
        }

        if (!materiaPulita) {
            setErroreValidazione("Indichi la materia di riferimento.");
            return;
        }

        if (
            mediaFinale === null ||
            Number.isNaN(mediaFinale) ||
            mediaFinale < 0 ||
            mediaFinale > 10
        ) {
            setErroreValidazione(
                "Inserisca una media valida compresa tra 0 e 10 (oppure indichi i voti delle prove).",
            );
            return;
        }

        const payload = {
            id: codicePulito,
            studente: studentePulito,
            classe: classePulita,
            materia: materiaPulita,
            proveScritte: proveScrittePulite,
            proveOrali: proveOraliPulite,
            media: Number(mediaFinale.toFixed(1)),
            esitoPagella: formData.esitoPagella,
        };

        if (typeof onSalva === "function") {
            await onSalva(payload, isModifica);
        }
    };

    return (
        <form
            onSubmit={gestisciSubmit}
            noValidate
            aria-label="Modulo valutazione e pagella"
        >
            {erroreValidazione && (
                <div role="alert" className="alert alert-danger py-2 small">
                    {erroreValidazione}
                </div>
            )}

            <div className="row g-3">
                <div className="col-12 col-sm-3">
                    <label
                        htmlFor="campo-codice-valutazione"
                        className="form-label small fw-semibold"
                    >
                        Codice Scheda
                    </label>
                    <input
                        id="campo-codice-valutazione"
                        name="id"
                        type="text"
                        className="form-control form-control-sm"
                        value={formData.id}
                        onChange={gestisciCambioCampo}
                        disabled={isModifica || inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-5">
                    <label
                        htmlFor="campo-studente-valutazione"
                        className="form-label small fw-semibold"
                    >
                        Studente
                    </label>
                    <input
                        id="campo-studente-valutazione"
                        name="studente"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Bianchi Sofia"
                        value={formData.studente}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-2">
                    <label
                        htmlFor="campo-classe-valutazione"
                        className="form-label small fw-semibold"
                    >
                        Classe
                    </label>
                    <input
                        id="campo-classe-valutazione"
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

                <div className="col-12 col-sm-2">
                    <label
                        htmlFor="campo-materia-valutazione"
                        className="form-label small fw-semibold"
                    >
                        Materia
                    </label>
                    <input
                        id="campo-materia-valutazione"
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

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-prove-scritte"
                        className="form-label small fw-semibold"
                    >
                        Prove Scritte
                    </label>
                    <input
                        id="campo-prove-scritte"
                        name="proveScritte"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. 6.5, 7.0, 6.0"
                        value={formData.proveScritte}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-prove-orali"
                        className="form-label small fw-semibold"
                    >
                        Prove Orali
                    </label>
                    <input
                        id="campo-prove-orali"
                        name="proveOrali"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. 7.0, 6.5"
                        value={formData.proveOrali}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-2">
                    <label
                        htmlFor="campo-media-valutazione"
                        className="form-label small fw-semibold"
                    >
                        Media
                    </label>
                    <div className="input-group input-group-sm">
                        <input
                            id="campo-media-valutazione"
                            name="media"
                            type="number"
                            step="0.1"
                            min="0"
                            max="10"
                            className="form-control"
                            placeholder="6.6"
                            value={formData.media}
                            onChange={gestisciCambioCampo}
                            disabled={inSalvataggio}
                        />
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={gestisciCalcolaMedia}
                            disabled={inSalvataggio}
                            title="Calcola media dalle prove inserite"
                        >
                            Calc
                        </button>
                    </div>
                </div>

                <div className="col-12 col-sm-2">
                    <label
                        htmlFor="campo-esito-pagella"
                        className="form-label small fw-semibold"
                    >
                        Esito Pagella
                    </label>
                    <select
                        id="campo-esito-pagella"
                        name="esitoPagella"
                        className="form-select form-select-sm"
                        value={formData.esitoPagella}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        <option value="Promosso">Promosso</option>
                        <option value="Con Debito">Con Debito</option>
                        <option value="Da Scrutinare">Da Scrutinare</option>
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
                            : "Aggiungi Valutazione"}
                </button>
            </div>
        </form>
    );
}
