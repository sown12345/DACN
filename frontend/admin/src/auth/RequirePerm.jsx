import React from "react";
import useAuth from "./useAuth";

export default function RequirePerm({ all, any, fallback = null, children }) {
    const { canAll, canAny } = useAuth();
    const ok = Array.isArray(all) ? canAll(all) : Array.isArray(any) ? canAny(any) : true;
    return ok ? children : (fallback ?? null);
}