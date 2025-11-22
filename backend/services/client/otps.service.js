import { prisma } from '../../configs/prisma.js';

export function issue({ email }) {
    const code = Math.floor(100000 + Math.random() * 900000);
    const expireAt = new Date(Date.now() + 5 * 60 * 1000);
    return prisma.oTP.create({ data: { email, code, expireAt } });
}
export async function verify({ email, code }) {
    const now = new Date();
    const ok = await prisma.oTP.findFirst({ where: { email, code: Number(code), expireAt: { gt: now } } });
    if (!ok) throw new Error('OTP invalid or expired');
    return { ok: true };
}
