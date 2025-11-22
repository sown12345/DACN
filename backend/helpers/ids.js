export function parseId(v) {
    const n = Number(v);
    if (!Number.isInteger(n) || n <= 0) {
        const e = new Error('ID không hợp lệ');
        e.status = 400;
        throw e;
    }
    return BigInt(n);
}
