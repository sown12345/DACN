import bcrypt from 'bcryptjs';
import { prisma } from '../../configs/prisma.js';
import { ApiError } from '../../middlewares/errors.js';

const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 10);

function pickAccount(a) {
    return {
        id: a.id,
        email: a.email,
        fullname: a.fullName ?? null,
        status: a.status,
        roleId: a.roleId,
        role: a.role ? { id: a.role.id, name: a.role.name, permission: a.role.permission } : null,
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
    };
}

export async function list({ search = '', page = 1, limit = 10, status, roleId }) {
    const p = Math.max(1, parseInt(page));
    const l = Math.max(1, Math.min(100, parseInt(limit)));

    const where = {
        AND: [
            search
                ? {
                    OR: [
                        { email: { contains: String(search), mode: 'insensitive' } },
                        { fullName: { contains: String(search), mode: 'insensitive' } }, // ✅ dùng fullName trong Prisma
                        { username: { contains: String(search), mode: 'insensitive' } },
                    ],
                }
                : {},
            status ? { status } : {},
            roleId ? { roleId: BigInt(roleId) } : {},
        ],
    };

    const [items, total] = await Promise.all([
        prisma.account.findMany({
            where,
            include: { role: true },
            skip: (p - 1) * l,
            take: l,
            orderBy: { createdAt: 'desc' },
        }),
        prisma.account.count({ where }),
    ]);

    return {
        data: items.map(pickAccount),
        pagination: { total, page: p, limit: l },
    };
}

export async function detail(id) {
    const acc = await prisma.account.findUnique({
        where: { id: BigInt(id) },
        include: { role: true },
    });
    if (!acc) throw new ApiError(404, 'Account not found');
    return pickAccount(acc);
}

export async function create(payload) {
    const {
        email,
        fullname,
        fullName,
        password,
        roleId,
        status = 'ACTIVE',
        username,
    } = payload;

    if (!email || !password) throw new ApiError(400, 'Email & password are required');

    const emailNorm = String(email).toLowerCase().trim();

    const exists = await prisma.account.findUnique({
        where: { email: emailNorm },
        select: { id: true },
    });
    if (exists) throw new ApiError(409, 'Email đã tồn tại');

    const hash = await bcrypt.hash(String(password), BCRYPT_ROUNDS);

    const acc = await prisma.account.create({
        data: {
            email: emailNorm,
            fullName: (fullName ?? fullname ?? '').trim() || null,
            username: username ? String(username).trim() : null,
            password: hash,
            status,
            roleId: roleId ? BigInt(roleId) : null,
        },
        include: { role: true },
    });

    return pickAccount(acc);
}

export async function update(id, payload) {
    const {
        email,
        fullname,
        fullName,
        roleId,
        status,
        username,
    } = payload;

    if (email) {
        const emailNorm = String(email).toLowerCase().trim();
        const dup = await prisma.account.findFirst({
            where: { email: emailNorm, NOT: { id: BigInt(id) } },
            select: { id: true },
        });
        if (dup) throw new ApiError(409, 'Email đã tồn tại');
    }

    const acc = await prisma.account.update({
        where: { id: BigInt(id) },
        data: {
            email: email ? String(email).toLowerCase().trim() : undefined,
            fullName:
                fullName !== undefined || fullname !== undefined
                    ? ((fullName ?? fullname)?.trim() || null)
                    : undefined,
            username: username !== undefined ? (username?.trim() || null) : undefined,
            roleId: roleId !== undefined ? (roleId ? BigInt(roleId) : null) : undefined,
            status: status ?? undefined,
        },
        include: { role: true },
    });

    return pickAccount(acc);
}

export async function remove(id) {
    await prisma.account.delete({ where: { id: BigInt(id) } });
    return { success: true };
}

export async function changePassword(id, { password }) {
    if (!password) throw new ApiError(400, 'Password is required');
    const hash = await bcrypt.hash(String(password), BCRYPT_ROUNDS);
    await prisma.account.update({
        where: { id: BigInt(id) },
        data: { password: hash },
    });
    return { success: true };
}
