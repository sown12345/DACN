import { prisma } from '../../configs/prisma.js';

export async function list(query = {}) {
    const { q } = query;
    const where = q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { slug: { contains: q, mode: 'insensitive' } }] } : {};
    return prisma.productCategory.findMany({
        where,
        include: { parent: true, children: true },
        orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
    });
}

export function detail(id) {
    return prisma.productCategory({
        where: { id },
        include: { parent: true, children: true, products: true },
    });
}

export function create(data) {
    return prisma.productCategory.create({ data });
}

export function update(id, data) {
    return prisma.productCategory.update({ where: { id }, data });
}

export function remove(id) {
    return prisma.productCategory.delete({ where: { id } });
}

export function attachChild(id, childId) {
    return prisma.productCategory.update({
        where: { id: childId },
        data: { parentId: id },
    });
}
export function detachChild(id, childId) {
    return prisma.productCategory.update({
        where: { id: childId },
        data: { parentId: null },
    });
}
