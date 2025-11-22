// middlewares/adminAuth.js
import jwt from 'jsonwebtoken';
import { prisma } from '../configs/prisma.js';
import { ApiError } from './errors.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_ISS = process.env.JWT_ISS || 'dacn-server';

// Lấy Bearer token
function readBearer(req) {
    const h = req.headers['authorization'] || '';
    const m = /^Bearer\s+(.+)$/i.exec(h);
    return m ? m[1] : null;
}

// Bắt buộc có token
export async function requireAuth(req, _res, next) {
    try {
        const token = readBearer(req);
        if (!token) throw new ApiError(401, 'Unauthorized');

        const payload = jwt.verify(token, JWT_SECRET, { issuer: JWT_ISS });
        // kỳ vọng token admin có aud = 'admin'
        req.auth = payload; // { sub, role, perms?, aud }
        next();
    } catch (e) {
        next(new ApiError(401, 'Unauthorized'));
    }
}

// Kiểm tra audience (phân tách admin vs client)
export function requireAud(expectedAud = 'admin') {
    return function (req, _res, next) {
        const aud = req.auth?.aud;
        if (aud !== expectedAud) return next(new ApiError(403, 'Forbidden'));
        next();
    };
}

// Kiểm tra role
export function requireRole(...roles) {
    const allowSet = new Set(roles.map(String));
    return function (req, _res, next) {
        const role = String(req.auth?.role || '');
        if (!allowSet.has(role)) return next(new ApiError(403, 'Forbidden'));
        next();
    };
}

// Lấy perms: ưu tiên từ token; nếu thiếu, nạp DB (Account → Role.permission[])
async function ensureAdminContext(req) {
    if (req.admin) return req.admin;

    const id = req.auth?.sub;
    if (!id) throw new ApiError(401, 'Unauthorized');

    // Nếu token đã có perms → dùng luôn
    if (Array.isArray(req.auth?.perms)) {
        req.admin = { id: BigInt(id), role: String(req.auth.role || ''), perms: req.auth.perms };
        return req.admin;
    }

    // Fallback: truy DB để lấy perms cập nhật mới nhất
    const acc = await prisma.account.findUnique({
        where: { id: BigInt(id) },
        include: { role: true },
    });
    if (!acc || !acc.role) throw new ApiError(403, 'Forbidden');

    const perms = Array.isArray(acc.role.permission) ? acc.role.permission : [];
    req.admin = { id: acc.id, role: acc.role.name, perms };
    return req.admin;
}

// Middleware: gắn admin context (id, role, perms) vào req.admin
async function attachAdminContext(req, _res, next) {
    try {
        await ensureAdminContext(req);   // => sẽ set req.admin
        next();
    } catch (e) {
        next(e);
    }
}

// Export chain: Auth -> kiểm aud=admin -> gắn req.admin
export const requireAdmin = [requireAuth, requireAud('admin'), attachAdminContext];