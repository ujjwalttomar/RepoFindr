import { createContext, useContext } from "react";

export const AuthContext = createContext(null);
export const SavedContext = createContext(null);

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
}

export function useSaved() {
    const ctx = useContext(SavedContext);
    if (!ctx) throw new Error("useSaved must be used inside <SavedProvider>");
    return ctx;
}
