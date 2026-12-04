import { createContext, useContext } from "react";

// Contesto di autenticazione demo separato per rispettare React Fast Refresh
export const AuthContext = createContext(null);

// Hook personalizzato per accedere allo stato e alle azioni di autenticazione
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error(
            "useAuth deve essere utilizzato all’interno di AuthProvider",
        );
    }
    return context;
}