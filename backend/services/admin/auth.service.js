import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../configs/prisma.js';
import { ApiError } from '../../middlewares/errors.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_ISS = process.env.JWT_ISS || 'dacn-server';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

function toSafeAccount(acc) {
    return {
        id: acc.id,
        email: acc.email,
        fullname: acc.fullname,
        status: acc.status,
        role: acc.role?.name || null,
        perms: Array.isArray(acc.role?.permission) ? acc.role.permission : [],
        createdAt: acc.createdAt,
        updatedAt: acc.updatedAt,
    };
}

export async function login({ email, password }) {
    const e = String(email || '').trim().toLowerCase();
    const p = String(password || '');

    const acc = await prisma.account.findUnique({
        where: { email: e },
        include: { role: true },
    });

    if (!acc) throw new ApiError(401, 'Email hoặc mật khẩu không đúng');
    if (!acc.password) throw new ApiError(401, 'Tài khoản không hợp lệ');

    const ok = await bcrypt.compare(p, acc.password);
    if (!ok) throw new ApiError(401, 'Email hoặc mật khẩu không đúng');

    const roleName = acc.role?.name || 'STAFF';
    const perms = Array.isArray(acc.role?.permission) ? acc.role.permission : [];

    const token = jwt.sign(
        {
            sub: acc.id.toString(),
            role: roleName,
            perms,
            aud: 'admin',
        },
        JWT_SECRET,
        { issuer: JWT_ISS, expiresIn: JWT_EXPIRES }
    );

    return {
        token,
        admin: toSafeAccount(acc),
    };
}
