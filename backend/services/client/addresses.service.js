import { prisma } from '../../configs/prisma.js';

export function list(req) {
    const customerId = BigInt(req.userId);
    return prisma.address.findMany({ where: { customerId }, orderBy: { createdAt: 'desc' } });
}
export function detail(req, id) {
    const customerId = BigInt(req.userId);
    return prisma.address.findFirst({ where: { id, customerId } });
}
export function create(req, data) {
    const customerId = BigInt(req.userId);
    return prisma.address.create({ data: { ...data, customerId } });
}
export function update(req, id, data) {
    const customerId = BigInt(req.userId);
    return prisma.address.update({ where: { id }, data: { ...data, customerId } });
}
export async function remove(req, id) {
    const customerId = BigInt(req.userId);
    const addr = await prisma.address.findFirst({ where: { id, customerId } });
    if (!addr) throw new Error('Not found');
    await prisma.address.delete({ where: { id } });
}
export async function setDefault(req, id) {
    const customerId = BigInt(req.userId);
    await prisma.address.updateMany({ where: { customerId }, data: { isDefault: false } });
    return prisma.address.update({ where: { id }, data: { isDefault: true } });
}
