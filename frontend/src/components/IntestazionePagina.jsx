import { useEffect } from "react";
import { Link } from "react-router-dom";

// Intestazione standard delle pagine con breadcrumb, azione primaria e meta dinamici
export function IntestazionePagina({
    titolo,
    sottotitolo = "",
    breadcrumb = [],
    azionePrimaria = null,
    metaDescrizione = "",
}) {
    useEffect(() => {
        const titoloPrecedente = document.title;
        if (titolo) {
            document.title = `${titolo} — Gestionale Scolastico`;
        }

        let metaTag = document.querySelector('meta[name="description"]');
        const descrizionePrecedente = metaTag
            ? metaTag.getAttribute("content")
            : "";

        if (metaDescrizione) {
            if (!metaTag) {
                metaTag = document.createElement("meta");
                metaTag.setAttribute("name", "description");
                document.head.appendChild(metaTag);
            }
            metaTag.setAttribute("content", metaDescrizione);
        }

        return () => {
            document.title = titoloPrecedente;
            if (metaTag && metaDescrizione && descrizionePrecedente !== null) {
                metaTag.setAttribute("content", descrizionePrecedente);
            }
        };
    }, [titolo, metaDescrizione]);

    return (
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
            <div>
                {Array.isArray(breadcrumb) && breadcrumb.length > 0 && (
                    <nav aria-label="Breadcrumb" className="mb-1">
                        <ol className="breadcrumb mb-0 small">
                            {breadcrumb.map((voce, indice) => {
                                const isUltima = indice === breadcrumb.length - 1;
                                return (
                                    <li
                                        key={`${voce.label}-${indice}`}
                                        className={`breadcrumb-item ${isUltima ? "active" : ""}`}
                                        aria-current={isUltima ? "page" : undefined}
                                    >
                                        {voce.to && !isUltima ? (
                                            <Link to={voce.to} className="text-decoration-none">
                                                {voce.label}
                                            </Link>
                                        ) : (
                                            voce.label
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </nav>
                )}

                <h1 className="h4 fw-bold mb-1">{titolo}</h1>
                {sottotitolo && (
                    <p className="text-secondary small mb-0">{sottotitolo}</p>
                )}
            </div>

            {azionePrimaria && azionePrimaria.label && (
                <div className="d-flex align-items-center gap-2">
                    <button
                        type="button"
                        className="btn btn-scuola-primary fw-medium"
                        onClick={azionePrimaria.onClick}
                    >
                        {azionePrimaria.label}
                    </button>
                </div>
            )}
        </div>
    );
}
