import { prisma } from '../../configs/prisma.js';

export function listForProduct(productId) {
    return prisma.review.findMany({ where: { productId, isApproved: true }, include: { customer: true }, orderBy: { createdAt: 'desc' } });
}
export function createForProduct(req, productId, { rating, content }) {
    const customerId = BigInt(req.userId);
    return prisma.review.create({ data: { productId, customerId, rating: Number(rating), content } });
}
export async function update(req, id, data) {
    const customerId = BigInt(req.userId);
    const rv = await prisma.review.findFirst({ where: { id, customerId } });
    if (!rv) throw new Error('Not found');
    return prisma.review.update({ where: { id }, data });
}
export async function remove(req, id) {
    const customerId = BigInt(req.userId);
    const rv = await prisma.review.findFirst({ where: { id, customerId } });
    if (!rv) throw new Error('Not found');
    await prisma.review.delete({ where: { id } });
}
