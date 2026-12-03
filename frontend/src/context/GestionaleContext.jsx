import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import {
    aggiornaElemento,
    aggiornaImpostazioni,
    creaElemento,
    eliminaElemento,
    fetchDatiGestionale,
} from "../services/scuolaService";

const GestionaleContext = createContext(null);

const STATO_INIZIALE = {
    studenti: [],
    docenti: [],
    corsi: [],
    lezioni: [],
    valutazioni: [],
    comunicazioni: [],
    ticketSupporto: [],
    impostazioni: null,
};

export function GestionaleProvider({ children }) {
    const [dati, setDati] = useState(STATO_INIZIALE);
    // Stati UI richiesti: caricamento, errore e controllo lista/risultato vuoto
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Carica tutti i dati dal backend/json-server
    const caricaDati = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const risultato = await fetchDatiGestionale();
            setDati(risultato);
        } catch (err) {
            setError(
                err?.message ||
                "Impossibile caricare i dati del gestionale. Verifichi che il server sia attivo.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        caricaDati();
    }, [caricaDati]);

    // Helper esplicito per verificare se una collezione è vuota
    const isRisorsaVuota = useCallback(
        (nomeRisorsa) => {
            const collezione = dati[nomeRisorsa];
            return Array.isArray(collezione) && collezione.length === 0;
        },
        [dati],
    );

    // Crea un nuovo record in una collezione e aggiorna lo stato locale
    const aggiungiRecord = useCallback(async (risorsa, nuovoRecord) => {
        setError(null);
        try {
            const creato = await creaElemento(risorsa, nuovoRecord);
            setDati((prev) => ({
                ...prev,
                [risorsa]: [...(prev[risorsa] || []), creato],
            }));
            return creato;
        } catch (err) {
            const msg =
                err?.message || `Errore durante il salvataggio in ${risorsa}.`;
            setError(msg);
            throw err;
        }
    }, []);

    // Aggiorna un record esistente per id
    const modificaRecord = useCallback(async (risorsa, id, parziale) => {
        setError(null);
        try {
            const aggiornato = await aggiornaElemento(risorsa, id, parziale);
            setDati((prev) => ({
                ...prev,
                [risorsa]: (prev[risorsa] || []).map((item) =>
                    item.id === id ? aggiornato : item,
                ),
            }));
            return aggiornato;
        } catch (err) {
            const msg =
                err?.message || `Errore durante l'aggiornamento in ${risorsa}.`;
            setError(msg);
            throw err;
        }
    }, []);

    // Elimina un record per id
    const rimuoviRecord = useCallback(async (risorsa, id) => {
        setError(null);
        try {
            await eliminaElemento(risorsa, id);
            setDati((prev) => ({
                ...prev,
                [risorsa]: (prev[risorsa] || []).filter((item) => item.id !== id),
            }));
        } catch (err) {
            const msg =
                err?.message || `Errore durante l'eliminazione in ${risorsa}.`;
            setError(msg);
            throw err;
        }
    }, []);

    // Aggiorna le impostazioni generali dell'istituto
    const salvaImpostazioni = useCallback(async (nuoveImpostazioni) => {
        setError(null);
        try {
            const aggiornate = await aggiornaImpostazioni(nuoveImpostazioni);
            setDati((prev) => ({
                ...prev,
                impostazioni: aggiornate,
            }));
            return aggiornate;
        } catch (err) {
            const msg =
                err?.message || "Errore durante il salvataggio delle impostazioni.";
            setError(msg);
            throw err;
        }
    }, []);

    const value = {
        ...dati,
        dati,
        loading,
        error,
        isRisorsaVuota,
        ricaricaDati: caricaDati,
        aggiungiRecord,
        modificaRecord,
        rimuoviRecord,
        salvaImpostazioni,
    };

    return (
        <GestionaleContext.Provider value={value}>
            {children}
        </GestionaleContext.Provider>
    );
}

// Hook personalizzato per accedere facilmente al contesto del gestionale
export function useGestionale() {
    const context = useContext(GestionaleContext);
    if (!context) {
        throw new Error(
            "useGestionale deve essere utilizzato all’interno di GestionaleProvider",
        );
    }
    return context;
}
