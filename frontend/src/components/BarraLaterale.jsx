import { NavLink } from "react-router-dom";

// Voci di navigazione principale del gestionale scolastico
const VOCI_NAVIGAZIONE = [
    { to: "/", label: "Dashboard", end: true },
    { to: "/studenti", label: "Studenti" },
    { to: "/docenti", label: "Docenti" },
    { to: "/corsi-materie", label: "Corsi e Materie" },
    { to: "/calendario-orari", label: "Calendario Orari" },
    { to: "/voti-pagelle", label: "Voti e Pagelle" },
    { to: "/comunicazioni", label: "Comunicazioni" },
    { to: "/impostazioni", label: "Impostazioni" },
    { to: "/supporto", label: "Supporto" },
];

// Barra laterale scura (#132238) con logo SS e navigazione attiva in blu (#2563EB)
export function BarraLaterale({ apertaMobile = false, onChiudiMobile }) {
    const gestisciClickVoce = () => {
        if (typeof onChiudiMobile === "function") {
            onChiudiMobile();
        }
    };

    return (
        <aside
            id="barra-laterale-principale"
            aria-label="Navigazione principale del gestionale"
            className={`scuola-sidebar text-white d-flex flex-column justify-content-between ${apertaMobile ? "is-open" : ""
                }`}
        >
            <div>
                {/* Intestazione con logo istituzionale SS */}
                <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom border-secondary border-opacity-25">
                    <div className="d-flex align-items-center gap-2">
                        <span
                            className="d-inline-flex align-items-center justify-content-center rounded fw-bold text-white"
                            style={{
                                width: "36px",
                                height: "36px",
                                backgroundColor: "#2563EB",
                                fontSize: "0.95rem",
                                letterSpacing: "0.03em",
                            }}
                            aria-hidden="true"
                        >
                            SS
                        </span>
                        <div>
                            <div className="fw-semibold lh-1" style={{ fontSize: "0.95rem" }}>
                                Gestionale Scolastico
                            </div>
                            <small
                                className="text-light text-opacity-75"
                                style={{ fontSize: "0.75rem" }}
                            >
                                Area Didattica &amp; Segreteria
                            </small>
                        </div>
                    </div>

                    {typeof onChiudiMobile === "function" && (
                        <button
                            type="button"
                            className="btn btn-sm btn-outline-light d-lg-none"
                            onClick={onChiudiMobile}
                            aria-label="Chiudi menu di navigazione"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Elenco voci di navigazione */}
                <nav aria-label="Sezioni applicative" className="p-2 mt-1">
                    <ul className="nav flex-column gap-1">
                        {VOCI_NAVIGAZIONE.map((voce) => (
                            <li key={voce.to} className="nav-item">
                                <NavLink
                                    to={voce.to}
                                    end={voce.end}
                                    onClick={gestisciClickVoce}
                                    className={({ isActive }) =>
                                        `nav-link d-flex align-items-center px-3 py-2 rounded text-decoration-none ${isActive
                                            ? "active text-white fw-semibold"
                                            : "text-light text-opacity-75"
                                        }`
                                    }
                                    style={({ isActive }) => ({
                                        backgroundColor: isActive ? "#2563EB" : "transparent",
                                        fontSize: "0.9rem",
                                    })}
                                >
                                    <span>{voce.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>

            {/* Nota di stato in fondo alla sidebar */}
            <div className="p-3 border-top border-secondary border-opacity-25 small text-light text-opacity-50">
                A.S. 2026/2027 · Modalità Demo
            </div>
        </aside>
    );
}