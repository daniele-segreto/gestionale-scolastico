import { createContext, useContext } from "react";

// Contesto del gestionale in un modulo non-componente per rispettare React Fast Refresh
export const GestionaleContext = createContext(null);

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