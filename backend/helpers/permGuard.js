import { prisma } from '../configs/prisma.js';

const norm = (p) => String(p ?? '').trim().toUpperCase();

const allow = (have, need) => {
    if (!Array.isArray(have)) return false;
    const set = new Set(have.map(norm));
    const n = norm(need);
    if (set.has('*') || set.has(n)) return true;
    const prefix = n.split(':')[0] + ':*';
    return set.has(prefix);
};

const toBigId = (v) => {
    if (typeof v === 'bigint') return v;
    const n = Number(v);
    if (!Number.isInteger(n) || n <= 0) {
        const e = new Error('ID không hợp lệ');
        e.status = 400;
        throw e;
    }
    return BigInt(n);
};

export function requirePerm(...needs) {
    return async (req, _res, next) => {
        try {
            // Hỗ trợ cả user và admin context
            const principal = req.user ?? req.admin ?? null;
            if (!principal) {
                const e = new Error('Unauthorized');
                e.status = 401;
                throw e;
            }

            //Bypass nếu là ADMIN (role name)
            const roleName = norm(principal.role);
            if (roleName === 'ADMIN') return next();

            // Lấy quyền từ cache / token / DB
            let perms = req.__resolvedPerms ?? principal.perms ?? [];

            // Fallback: nếu thiếu perms mà có roleId -> nạp từ DB
            if ((!perms || perms.length === 0) && principal?.roleId != null) {
                const role = await prisma.role.findUnique({
                    where: { id: toBigId(principal.roleId) },
                    select: { permission: true },
                });
                perms = role?.permission || [];
            }

            // Cache cho các guard sau
            req.__resolvedPerms = perms;

            //Kiểm tra tất cả quyền yêu cầu với wildcard hỗ trợ sẵn
            const ok = needs.every((n) => allow(perms, n));
            if (!ok) {
                const err = new Error(`FORBIDDEN: cần quyền [${needs.join(', ')}]`);
                err.status = 403;
                throw err;
            }

            next();
        } catch (e) {
            next(e);
        }
    };
}
