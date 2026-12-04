import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

// Barra superiore con ricerca globale, docente loggato e azioni rapide
export function BarraSuperiore({
    onApriMenuMobile,
    termineRicerca = "",
    onCambiaRicerca,
}) {
    const navigate = useNavigate();
    const { utente, isAutenticato, disconnettiDemo, accediDemo } = useAuth();
    const [ricercaLocale, setRicercaLocale] = useState(termineRicerca);
    const [mostraAvvisoNotifiche, setMostraAvvisoNotifiche] = useState(false);

    const valoreInput =
        typeof onCambiaRicerca === "function" ? termineRicerca : ricercaLocale;

    const gestisciCambioInput = (e) => {
        const nuovoValore = e.target.value;
        if (typeof onCambiaRicerca === "function") {
            onCambiaRicerca(nuovoValore);
        } else {
            setRicercaLocale(nuovoValore);
        }
    };

    const gestisciSubmitRicerca = (e) => {
        e.preventDefault();
        const queryPulita = valoreInput.trim();
        if (!queryPulita) return;
        navigate(`/studenti?q=${encodeURIComponent(queryPulita)}`);
    };

    return (
        <header className="bg-white border-bottom px-3 px-lg-4 py-2 d-flex align-items-center justify-content-between gap-3 sticky-top">
            <div
                className="d-flex align-items-center gap-2 flex-grow-1"
                style={{ maxWidth: "520px" }}
            >
                {typeof onApriMenuMobile === "function" && (
                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm d-lg-none"
                        onClick={onApriMenuMobile}
                        aria-label="Apri menu di navigazione"
                    >
                        ☰
                    </button>
                )}

                <form
                    role="search"
                    onSubmit={gestisciSubmitRicerca}
                    className="w-100"
                    aria-label="Ricerca globale nel gestionale"
                >
                    <label
                        htmlFor="ricerca-globale-gestionale"
                        className="visually-hidden"
                    >
                        Cerca studenti, docenti, corsi o comunicazioni
                    </label>
                    <input
                        id="ricerca-globale-gestionale"
                        type="search"
                        className="form-control form-control-sm"
                        placeholder="Search studenti, classi, corsi o comunicazioni..."
                        value={valoreInput}
                        onChange={gestisciCambioInput}
                    />
                </form>
            </div>

            <div className="d-flex align-items-center gap-2 gap-sm-3 position-relative">
                {/* Pulsante Notifiche */}
                <button
                    type="button"
                    className="btn btn-light btn-sm border position-relative"
                    onClick={() => setMostraAvvisoNotifiche((prev) => !prev)}
                    aria-label="Notifiche"
                    aria-expanded={mostraAvvisoNotifiche}
                >
                    🔔
                    <span
                        className="position-absolute top-0 start-100 translate-middle p-1 rounded-circle"
                        style={{ backgroundColor: "#2563EB" }}
                        aria-hidden="true"
                    />
                </button>

                {/* Pulsante Impostazioni */}
                <button
                    type="button"
                    className="btn btn-light btn-sm border"
                    onClick={() => navigate("/impostazioni")}
                    aria-label="Impostazioni"
                    title="Impostazioni"
                >
                    ⚙️
                </button>

                {/* Profilo docente loggato */}
                <div className="d-flex align-items-center gap-2 ps-2 border-start">
                    <div className="text-end d-none d-sm-block lh-1">
                        <div className="fw-semibold small">
                            {isAutenticato
                                ? utente?.nome || "Prof. M. Rossi"
                                : "Sessione sospesa"}
                        </div>
                        <small className="text-secondary" style={{ fontSize: "0.75rem" }}>
                            {utente?.ruolo || "Docente"}
                        </small>
                    </div>

                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() =>
                            isAutenticato ? disconnettiDemo() : accediDemo(utente?.id)
                        }
                        aria-label={
                            isAutenticato
                                ? "Disconnetti sessione demo"
                                : "Riattiva sessione demo"
                        }
                        title={
                            isAutenticato
                                ? "Disconnetti sessione demo"
                                : "Riattiva sessione demo"
                        }
                    >
                        👤
                    </button>
                </div>

                {/* Pannello leggero di stato notifiche */}
                {mostraAvvisoNotifiche && (
                    <div
                        role="region"
                        aria-label="Avvisi recenti"
                        className="card shadow-sm border p-3 position-absolute end-0 top-100 mt-2"
                        style={{ width: "290px", zIndex: 1050 }}
                    >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                            <strong className="small">Notifiche recenti</strong>
                            <button
                                type="button"
                                className="btn-close btn-sm"
                                aria-label="Chiudi notifiche"
                                onClick={() => setMostraAvvisoNotifiche(false)}
                            />
                        </div>
                        <p className="small text-secondary mb-0">
                            Controlli le circolari e i ticket attivi nelle rispettive sezioni
                            del gestionale.
                        </p>
                    </div>
                )}
            </div>
        </header>
    );
}
