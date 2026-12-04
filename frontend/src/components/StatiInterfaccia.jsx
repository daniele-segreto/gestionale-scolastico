// Stato di caricamento dati con spinner Bootstrap e ruolo accessibile
export function Loading({ messaggio = "Caricamento dati in corso..." }) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="card border shadow-sm p-4 text-center my-3"
        >
            <div className="d-flex flex-column align-items-center justify-content-center gap-2 py-2">
                <div
                    className="spinner-border text-primary"
                    role="presentation"
                    style={{ color: "#2563EB" }}
                />
                <span className="text-secondary small fw-medium">{messaggio}</span>
            </div>
        </div>
    );
}

// Stato di errore con messaggio esplicito e pulsante opzionale per riprovare
export function ErroreCaricamento({
    messaggio = "Si è verificato un errore durante il caricamento dei dati.",
    onRiprova = null,
}) {
    return (
        <div role="alert" className="alert alert-danger my-3" aria-live="assertive">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                <div>
                    <strong className="d-block mb-1">Errore di comunicazione</strong>
                    <span className="small">{messaggio}</span>
                </div>
                {typeof onRiprova === "function" && (
                    <button
                        type="button"
                        className="btn btn-outline-danger btn-sm fw-medium"
                        onClick={onRiprova}
                    >
                        Riprova
                    </button>
                )}
            </div>
        </div>
    );
}

// Stato di lista o risultato vuoto con azione opzionale
export function ListaVuota({
    titolo = "Nessun elemento disponibile",
    descrizione = "Non sono presenti record corrispondenti ai criteri selezionati.",
    azione = null,
}) {
    return (
        <div className="card border shadow-sm p-4 text-center my-3">
            <h2 className="h6 fw-semibold mb-1">{titolo}</h2>
            <p className="text-secondary small mb-3">{descrizione}</p>
            {azione && azione.label && typeof azione.onClick === "function" && (
                <div>
                    <button
                        type="button"
                        className="btn btn-scuola-primary btn-sm fw-medium"
                        onClick={azione.onClick}
                    >
                        {azione.label}
                    </button>
                </div>
            )}
        </div>
    );
}
