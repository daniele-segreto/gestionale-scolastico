import { NavLink } from "react-router-dom";
import { Icone } from "./Icone";

// Voci di navigazione principale del gestionale scolastico
const VOCI_NAVIGAZIONE = [
  { to: "/", label: "Dashboard", end: true, Icona: Icone.Dashboard },
  { to: "/studenti", label: "Studenti", Icona: Icone.Studenti },
  { to: "/docenti", label: "Docenti", Icona: Icone.Docenti },
  { to: "/corsi-materie", label: "Corsi e Materie", Icona: Icone.Corsi },
  { to: "/calendario-orari", label: "Calendario Orari", Icona: Icone.Calendario },
  { to: "/voti-pagelle", label: "Voti e Pagelle", Icona: Icone.Voti },
  { to: "/comunicazioni", label: "Comunicazioni", Icona: Icone.Comunicazioni },
  { to: "/impostazioni", label: "Impostazioni", Icona: Icone.Impostazioni },
  { to: "/supporto", label: "Supporto", Icona: Icone.Supporto },
];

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
      className={`scuola-sidebar text-white d-flex flex-column justify-content-between ${
        apertaMobile ? "is-open" : ""
      }`}
    >
      <div>
        <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2">
            <span className="scuola-brand-mark" aria-hidden="true">
              SS
            </span>
            <div>
              <div className="scuola-brand-title">Gestionale Scolastico</div>
              <div className="scuola-brand-subtitle">
                Area Didattica &amp; Segreteria
              </div>
            </div>
          </div>

          {typeof onChiudiMobile === "function" && (
            <button
              type="button"
              className="scuola-icon-btn d-lg-none"
              style={{
                background: "rgba(255,255,255,0.08)",
                borderColor: "rgba(255,255,255,0.18)",
                color: "#fff",
              }}
              onClick={onChiudiMobile}
              aria-label="Chiudi menu di navigazione"
            >
              <Icone.Chiudi />
            </button>
          )}
        </div>

        <nav aria-label="Sezioni applicative" className="p-2 mt-2">
          <ul className="nav flex-column gap-1">
            {VOCI_NAVIGAZIONE.map((voce) => {
              const Icona = voce.Icona;
              return (
                <li key={voce.to} className="nav-item">
                  <NavLink
                    to={voce.to}
                    end={voce.end}
                    onClick={gestisciClickVoce}
                    className={({ isActive }) =>
                      `nav-link d-flex align-items-center px-3 py-2 text-decoration-none ${
                        isActive ? "active" : ""
                      }`
                    }
                  >
                    <Icona className="scuola-nav-icon" />
                    <span>{voce.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="p-3 border-top border-secondary border-opacity-25 scuola-sidebar-footer">
        A.S. 2026/2027 · Modalità Demo
      </div>
    </aside>
  );
}
