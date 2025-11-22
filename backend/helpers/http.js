export function parseId(v, name = 'id') {
    const n = Number(v);
    if (!Number.isInteger(n) || n <= 0) {
        const e = new Error(`${name} không hợp lệ`);
        e.status = 400;
        throw e;
    }
    return BigInt(n);
}

export function getPaging(req, defaults = { page: 1, limit: 12 }) {
    const page = Math.max(1, Number(req.query.page || defaults.page));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || defaults.limit)));
    const skip = (page - 1) * limit;
    return { page, limit, skip, take: limit };
}
