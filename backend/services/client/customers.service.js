import { prisma } from '../../configs/prisma.js';

export async function me(req) {
    const id = req.userId ? BigInt(req.userId) : null;
    if (!id) throw new Error('Unauthorized');
    return prisma.customer.findUnique({ where: { id } });
}

export async function updateMe(req, data) {
    const id = req.userId ? BigInt(req.userId) : null;
    if (!id) throw new Error('Unauthorized');
    return prisma.customer.update({ where: { id }, data });
}
