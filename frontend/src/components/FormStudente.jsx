import { useState } from "react";

// Stato iniziale vuoto per la creazione di un nuovo record studente
const VALORI_INIZIALI_VUOTI = {
    id: "",
    nome: "",
    classe: "3B",
    email: "",
    mediaVoti: "7.0",
    presenze: "95%",
    stato: "Attivo",
};

// Genera una matricola leggibile (es. S0415) se l'utente non la specifica in creazione
function generaMatricolaSuggerita() {
    const numeroCasuale = Math.floor(100 + Math.random() * 900);
    return `S0${numeroCasuale}`;
}

// Converte un record studente (o null per nuovo inserimento) nello stato del form
function mappaStudenteInFormData(studente) {
    if (!studente) {
        return {
            ...VALORI_INIZIALI_VUOTI,
            id: generaMatricolaSuggerita(),
        };
    }

    return {
        id: studente.id || "",
        nome: studente.nome || "",
        classe: studente.classe || "3B",
        email: studente.email || "",
        mediaVoti:
            studente.mediaVoti !== undefined ? String(studente.mediaVoti) : "7.0",
        presenze: studente.presenze || "95%",
        stato: studente.stato || "Attivo",
    };
}

// Form riutilizzabile per aggiungere o modificare uno studente nell'anagrafica
export function FormStudente({
    studenteIniziale = null,
    onSalva,
    onAnnulla,
    inSalvataggio = false,
}) {
    const isModifica = Boolean(studenteIniziale?.id);
    const chiaveStudenteCorrente = studenteIniziale?.id
        ? `edit-${studenteIniziale.id}`
        : "nuovo";

    const [chiaveSincronizzata, setChiaveSincronizzata] = useState(
        chiaveStudenteCorrente,
    );
    const [formData, setFormData] = useState(() =>
        mappaStudenteInFormData(studenteIniziale),
    );
    const [erroreValidazione, setErroreValidazione] = useState("");

    // Sincronizza il form durante il render quando cambia lo studente selezionato
    if (chiaveSincronizzata !== chiaveStudenteCorrente) {
        setChiaveSincronizzata(chiaveStudenteCorrente);
        setFormData(mappaStudenteInFormData(studenteIniziale));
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

        const matricolaPulita = formData.id.trim();
        const nomePulito = formData.nome.trim();
        const classePulita = formData.classe.trim().toUpperCase();
        const emailPulita = formData.email.trim();
        const presenzePulite = formData.presenze.trim() || "95%";
        const mediaNumerica = Number(formData.mediaVoti);

        if (!matricolaPulita) {
            setErroreValidazione("Indichi la matricola dello studente.");
            return;
        }

        if (!nomePulito || nomePulito.length < 3) {
            setErroreValidazione(
                "Inserisca il nominativo completo dello studente (almeno 3 caratteri).",
            );
            return;
        }

        if (!classePulita) {
            setErroreValidazione("Indichi la classe di assegnazione (es. 3B).");
            return;
        }

        if (!emailPulita || !emailPulita.includes("@")) {
            setErroreValidazione("Inserisca un indirizzo email valido.");
            return;
        }

        if (
            Number.isNaN(mediaNumerica) ||
            mediaNumerica < 0 ||
            mediaNumerica > 10
        ) {
            setErroreValidazione("La media voti deve essere compresa tra 0 e 10.");
            return;
        }

        const payload = {
            id: matricolaPulita,
            nome: nomePulito,
            classe: classePulita,
            email: emailPulita,
            mediaVoti: Number(mediaNumerica.toFixed(1)),
            presenze: presenzePulite,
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
            aria-label="Modulo anagrafica studente"
        >
            {erroreValidazione && (
                <div role="alert" className="alert alert-danger py-2 small">
                    {erroreValidazione}
                </div>
            )}

            <div className="row g-3">
                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-matricola-studente"
                        className="form-label small fw-semibold"
                    >
                        Matricola
                    </label>
                    <input
                        id="campo-matricola-studente"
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
                        htmlFor="campo-nome-studente"
                        className="form-label small fw-semibold"
                    >
                        Cognome e Nome
                    </label>
                    <input
                        id="campo-nome-studente"
                        name="nome"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. Conti Luca"
                        value={formData.nome}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-classe-studente"
                        className="form-label small fw-semibold"
                    >
                        Classe
                    </label>
                    <input
                        id="campo-classe-studente"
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

                <div className="col-12 col-sm-8">
                    <label
                        htmlFor="campo-email-studente"
                        className="form-label small fw-semibold"
                    >
                        Email Istituzionale
                    </label>
                    <input
                        id="campo-email-studente"
                        name="email"
                        type="email"
                        className="form-control form-control-sm"
                        placeholder="nome.cognome@scuola.edu.it"
                        value={formData.email}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                        required
                    />
                </div>

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-media-studente"
                        className="form-label small fw-semibold"
                    >
                        Media Voti
                    </label>
                    <input
                        id="campo-media-studente"
                        name="mediaVoti"
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        className="form-control form-control-sm"
                        value={formData.mediaVoti}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-presenze-studente"
                        className="form-label small fw-semibold"
                    >
                        Presenze
                    </label>
                    <input
                        id="campo-presenze-studente"
                        name="presenze"
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Es. 95%"
                        value={formData.presenze}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    />
                </div>

                <div className="col-12 col-sm-4">
                    <label
                        htmlFor="campo-stato-studente"
                        className="form-label small fw-semibold"
                    >
                        Stato
                    </label>
                    <select
                        id="campo-stato-studente"
                        name="stato"
                        className="form-select form-select-sm"
                        value={formData.stato}
                        onChange={gestisciCambioCampo}
                        disabled={inSalvataggio}
                    >
                        <option value="Attivo">Attivo</option>
                        <option value="In Osservazione">In Osservazione</option>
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
                            : "Aggiungi Studente"}
                </button>
            </div>
        </form>
    );
}
