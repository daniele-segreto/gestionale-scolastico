import { useEffect } from "react";

export default function Pagina404({ onTornaDashboard }) {
    useEffect(() => {
        const titoloPrecedente = document.title;
        document.title = "Pagina non trovata (404) — Gestionale Scolastico";

        let metaTag = document.querySelector('meta[name="description"]');
        const descrizionePrecedente = metaTag
            ? metaTag.getAttribute("content")
            : "";

        if (!metaTag) {
            metaTag = document.createElement("meta");
            metaTag.setAttribute("name", "description");
            document.head.appendChild(metaTag);
        }
        metaTag.setAttribute(
            "content",
            "La pagina richiesta non è disponibile nel Gestionale Scolastico. Tornare alla dashboard principale.",
        );

        return () => {
            document.title = titoloPrecedente;
            if (metaTag && descrizionePrecedente !== null) {
                metaTag.setAttribute("content", descrizionePrecedente);
            }
        };
    }, []);

    const gestisciRitorno = () => {
        if (typeof onTornaDashboard === "function") {
            onTornaDashboard();
            return;
        }
        window.location.assign("/");
    };

    return (
        <main
            className="d-flex align-items-center justify-content-center min-vh-100 p-4"
            aria-labelledby="titolo-errore-404"
        >
            <article
                className="card border shadow-sm p-4 p-md-5 text-center"
                style={{ maxWidth: "520px", width: "100%" }}
            >
                <p
                    className="fw-bold mb-1"
                    style={{ color: "#2563EB", fontSize: "2.5rem", lineHeight: 1.1 }}
                >
                    404
                </p>
                <h1 id="titolo-errore-404" className="h3 fw-bold mb-2">
                    Pagina Non Trovata
                </h1>
                <p className="text-secondary mb-4">
                    Il percorso richiesto non esiste o è stato spostato. Può rientrare
                    subito nella panoramica principale del gestionale.
                </p>
                <div className="d-flex justify-content-center gap-2">
                    <button
                        type="button"
                        className="btn btn-scuola-primary px-4 fw-medium"
                        onClick={gestisciRitorno}
                    >
                        Torna alla Dashboard
                    </button>
                </div>
            </article>
        </main>
    );
}
