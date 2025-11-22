import { prisma } from '../../configs/prisma.js';

export function list() {
    return prisma.productCategory.findMany({ where: { status: 'ACTIVE' }, include: { children: true }, orderBy: { position: 'asc' } });
}
export function bySlug(slug) { return prisma.productCategory.findUnique({ where: { slug }, include: { children: true, parent: true } }); }
