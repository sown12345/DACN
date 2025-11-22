import { useContext } from "react";
import AuthCtx from "./AuthContext";

/** @returns {import('react').ContextType<typeof AuthCtx>} */
export default function useAuth() {
    const ctx = useContext(AuthCtx);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
}
