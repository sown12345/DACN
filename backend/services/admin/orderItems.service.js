import { prisma } from '../../configs/prisma.js';

export function list() { return prisma.orderItem.findMany({ include: { order: true, productItem: true }, orderBy: { createdAt: 'desc' } }); }
export function detail(id) { return prisma.orderItem.findUnique({ where: { id }, include: { order: true, productItem: true } }); }
export function create(data) { return prisma.orderItem.create({ data }); }
export function update(id, data) { return prisma.orderItem.update({ where: { id }, data }); }
export function remove(id) { return prisma.orderItem.delete({ where: { id } }); }
