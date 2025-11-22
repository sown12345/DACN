export const PERMS = {
    USER_MANAGE: "user:manage",
    PRODUCT_READ: "product:read",
    PRODUCT_WRITE: "product:write",
    ORDER_READ: "order:read",
    ORDER_WRITE: "order:write",
    REVIEW_MODERATE: "review:moderate",
    ASSET_READ: "asset:read",
    ASSET_WRITE: "asset:write",
};

export const ALL_PERMS = Object.values(PERMS);

const norm = (p) => String(p ?? "").trim().toUpperCase();

export function allow(have = [], need) {
    const set = new Set((have || []).map(norm));
    const n = norm(need);
    if (set.has("*") || set.has(n)) return true;
    const prefixStar = n.split(":")[0] + ":*";
    return set.has(prefixStar);
}

export function allowAll(have = [], needs = []) {
    return (needs || []).every((n) => allow(have, n));
}

export function allowAny(have = [], needs = []) {
    const arr = needs || [];
    if (arr.length === 0) return true;
    return arr.some((n) => allow(have, n));
}
