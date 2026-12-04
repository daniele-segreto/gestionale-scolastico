import { useCallback, useMemo, useState } from "react";
import { AuthContext } from "./useAuth";

const UTENTE_DEMO_PREDEFINITO = {
    id: "DOC-001",
    nome: "Prof. M. Rossi",
    nomeCompleto: "Mario Rossi",
    ruolo: "Docente",
    dipartimento: "Area Scientifica e Tecnologica",
    email: "m.rossi@scuola.edu.it",
};

const PROFILI_DEMO_DISPONIBILI = [
    UTENTE_DEMO_PREDEFINITO,
    {
        id: "DOC-002",
        nome: "Prof. D. Segreto",
        nomeCompleto: "Daniele Segreto",
        ruolo: "Docente",
        dipartimento: "Informatica e Tecnologie Web",
        email: "d.segreto@scuola.edu.it",
    },
    {
        id: "DIR-001",
        nome: "Dir. G. Valenziano",
        nomeCompleto: "Guendalina Valenziano",
        ruolo: "Amministratore",
        dipartimento: "Presidenza e Direzione Didattica",
        email: "direzione@scuola.edu.it",
    },
];

export function AuthProvider({ children }) {
    const [utente, setUtente] = useState(UTENTE_DEMO_PREDEFINITO);
    const [isAutenticato, setIsAutenticato] = useState(true);

    // Accede con un profilo demo specifico (oppure con il profilo predefinito)
    const accediDemo = useCallback((profiloId) => {
        const profiloScelto =
            PROFILI_DEMO_DISPONIBILI.find((profilo) => profilo.id === profiloId) ||
            UTENTE_DEMO_PREDEFINITO;
        setUtente(profiloScelto);
        setIsAutenticato(true);
        return profiloScelto;
    }, []);

    // Simula l'uscita dalla sessione mantenendo il profilo di riferimento pronto per il rientro
    const disconnettiDemo = useCallback(() => {
        setIsAutenticato(false);
    }, []);

    // Consente di alternare o impostare il ruolo attivo nella modalità demo
    const impostaRuolo = useCallback((nuovoRuolo) => {
        setUtente((prev) => ({
            ...prev,
            ruolo: nuovoRuolo,
        }));
    }, []);

    const value = useMemo(
        () => ({
            utente,
            isAutenticato,
            profiliDisponibili: PROFILI_DEMO_DISPONIBILI,
            accediDemo,
            disconnettiDemo,
            impostaRuolo,
        }),
        [utente, isAutenticato, accediDemo, disconnettiDemo, impostaRuolo],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
