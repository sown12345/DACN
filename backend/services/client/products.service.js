import { prisma } from '../../configs/prisma.js';

export async function listByFilter(query = {}) {
    const { q, page = 1, limit = 12, categorySlug } = query;
    const where = {
        AND: [
            q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { slug: { contains: q, mode: 'insensitive' } }] } : {},
            categorySlug
                ? { categories: { some: { category: { slug: categorySlug } } } }
                : {},
            { status: 'ACTIVE' },
        ],
    };
    const [items, total] = await Promise.all([
        prisma.product.findMany({
            where,
            include: { variants: { include: { color: true, size: true } }, assets: { include: { asset: true } } },
            orderBy: { createdAt: 'desc' },
            skip: (+page - 1) * +limit,
            take: +limit,
        }),
        prisma.product.count({ where }),
    ]);
    return { items, total, page: +page, pages: Math.ceil(total / +limit) };
}

export function detailBySlug(slug) {
    return prisma.product.findUnique({
        where: { slug },
        include: {
            variants: { include: { color: true, size: true } },
            assets: { include: { asset: true } },
            reviews: true,
            categories: { include: { category: true } },
        },
    });
}
