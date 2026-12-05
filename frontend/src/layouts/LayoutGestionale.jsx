import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { BarraLaterale } from "../components/BarraLaterale";
import { BarraSuperiore } from "../components/BarraSuperiore";

// Layout condiviso del gestionale con struttura semantica HTML5
export function LayoutGestionale({ children }) {
    const [menuMobileAperto, setMenuMobileAperto] = useState(false);

    useEffect(() => {
        if (!menuMobileAperto) return;

        const gestisciTastoEsc = (event) => {
            if (event.key === "Escape") {
                setMenuMobileAperto(false);
            }
        };

        window.addEventListener("keydown", gestisciTastoEsc);
        return () => window.removeEventListener("keydown", gestisciTastoEsc);
    }, [menuMobileAperto]);

    return (
        <div className="scuola-app-wrapper d-flex">
            <BarraLaterale
                apertaMobile={menuMobileAperto}
                onChiudiMobile={() => setMenuMobileAperto(false)}
            />

            {menuMobileAperto && (
                <div
                    className="scuola-sidebar-backdrop d-lg-none"
                    onClick={() => setMenuMobileAperto(false)}
                    aria-hidden="true"
                />
            )}

            <div className="flex-grow-1 d-flex flex-column min-vh-100 scuola-main-column">
                <BarraSuperiore onApriMenuMobile={() => setMenuMobileAperto(true)} />

                <main className="flex-grow-1 p-3 p-lg-4">{children || <Outlet />}</main>

                <footer className="bg-white border-top px-3 px-lg-4 py-3 text-secondary small d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
                    <span>
                        Gestionale Scolastico · Piattaforma Didattica e Amministrativa
                    </span>
                    <span>Anno Scolastico 2026/2027</span>
                </footer>
            </div>
        </div>
    );
}
