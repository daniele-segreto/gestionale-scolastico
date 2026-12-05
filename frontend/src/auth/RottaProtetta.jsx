import { useAuth } from "./useAuth";

// Componente che protegge le rotte riservate verificando sessione demo ed eventuale ruolo
export function RottaProtetta({ children, ruoliConsentiti = [] }) {
    // Estraiamo anche impostaRuolo per consentire il cambio ruolo rapido nella modalità demo
    const { utente, isAutenticato, accediDemo, impostaRuolo } = useAuth();

    // Caso 1: sessione demo disconnessa
    if (!isAutenticato) {
        return (
            <section
                className="d-flex align-items-center justify-content-center min-vh-100 p-4"
                aria-labelledby="titolo-accesso-richiesto"
            >
                <div
                    className="card border shadow-sm p-4 text-center"
                    style={{ maxWidth: "460px", width: "100%" }}
                >
                    <span
                        className="badge rounded-pill mx-auto mb-3 px-3 py-2"
                        style={{
                            backgroundColor: "var(--scuola-primary)",
                            color: "#fff",
                        }}
                    >
                        Sessione Demo
                    </span>
                    <h1 id="titolo-accesso-richiesto" className="h4 fw-bold mb-2">
                        Accesso Riservato
                    </h1>
                    <p className="text-secondary small mb-4">
                        La sessione corrente risulta disconnessa. Riattivi il profilo demo
                        per proseguire nel Gestionale Scolastico.
                    </p>
                    <button
                        type="button"
                        className="btn btn-scuola-primary fw-medium"
                        onClick={() => accediDemo(utente?.id)}
                    >
                        Accedi come {utente?.nome || "Prof. M. Rossi"}
                    </button>
                </div>
            </section>
        );
    }

    // Caso 2: utente autenticato ma privo di uno dei ruoli richiesti dalla rotta
    if (
        Array.isArray(ruoliConsentiti) &&
        ruoliConsentiti.length > 0 &&
        !ruoliConsentiti.includes(utente?.ruolo)
    ) {
        return (
            <section
                className="d-flex align-items-center justify-content-center min-vh-100 p-4"
                aria-labelledby="titolo-ruolo-insufficiente"
            >
                <div
                    className="card border shadow-sm p-4 text-center"
                    style={{ maxWidth: "460px", width: "100%" }}
                >
                    <h1 id="titolo-ruolo-insufficiente" className="h4 fw-bold mb-2">
                        Permessi Insufficienti
                    </h1>
                    <p className="text-secondary small mb-3">
                        Il ruolo attivo (<strong>{utente?.ruolo}</strong>) non è abilitato a
                        questa sezione.
                    </p>
                    <button
                        type="button"
                        className="btn btn-scuola-primary fw-medium"
                        onClick={() => impostaRuolo("Amministratore")}
                    >
                        Passa a ruolo Amministratore (Demo)
                    </button>
                </div>
            </section>
        );
    }

    // Caso 3: accesso autorizzato
    return children;
}
