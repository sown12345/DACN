import React, { useCallback, useEffect, useMemo, useState } from "react";
import AuthCtx from "./AuthContext";
import { allow, allowAll, allowAny } from "./permissions";

export default function AuthProvider({ children }) {
    const [token, setToken] = useState(null);
    const [profile, setProfile] = useState(null); // { id,email,fullname,role,perms,... }

    useEffect(() => {
        const t = localStorage.getItem("adminToken");
        const p = localStorage.getItem("adminProfile");
        if (t) setToken(t);
        if (p) { try { setProfile(JSON.parse(p)); } catch { } }
    }, []);

    const perms = useMemo(
        () => (Array.isArray(profile?.perms) ? profile.perms : []),
        [profile]
    );

    const login = useCallback(({ token, admin }) => {
        localStorage.setItem("adminToken", token);
        localStorage.setItem("adminProfile", JSON.stringify(admin));
        setToken(token);
        setProfile(admin);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminProfile");
        setToken(null);
        setProfile(null);
    }, []);

    const hasPerm = useCallback((p) => allow(perms, p), [perms]);
    const canAll = useCallback((arr) => allowAll(perms, arr), [perms]);
    const canAny = useCallback((arr) => allowAny(perms, arr), [perms]);

    const value = useMemo(() => ({
        token, profile, perms, login, logout, hasPerm, canAll, canAny,
    }), [token, profile, perms, login, logout, hasPerm, canAll, canAny]);

    return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
