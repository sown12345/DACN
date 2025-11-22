import { prisma } from '../../configs/prisma.js';
import { ApiError } from '../../middlewares/errors.js';

export async function list(query = {}) {
    const { page = 1, limit = 10, q } = query;
    const where = q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { slug: { contains: q, mode: 'insensitive' } }] } : {};
    const [items, total] = await Promise.all([
        prisma.product.findMany({
            where,
            include: {
                categories: { include: { category: true } },
                variants: { include: { color: true, size: true } },
                assets: { include: { asset: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip: (+page - 1) * +limit,
            take: +limit,
        }),
        prisma.product.count({ where }),
    ]);
    return { items, total, page: +page, pages: Math.ceil(total / +limit) };
}

export function detail(id) {
    return prisma.product.findUnique({
        where: { id },
        include: {
            categories: { include: { category: true } },
            variants: { include: { color: true, size: true } },
            assets: { include: { asset: true } },
            reviews: true,
        },
    });
}

export function create(data) {
    return prisma.product.create({ data });
}

export function update(id, data) {
    return prisma.product.update({ where: { id }, data });
}

export function remove(id) {
    return prisma.product.delete({ where: { id } });
}

export function attachCategory(productId, categoryId) {
    return prisma.productsOnCategories.create({
        data: { productId, categoryId },
    });
}
export function detachCategory(productId, categoryId) {
    return prisma.productsOnCategories.delete({
        where: { productId_categoryId: { productId, categoryId } },
    });
}

export function attachAsset(productId, assetId) {
    return prisma.productAssets.upsert({
        where: { productId_assetId: { productId, assetId } },
        create: { productId, assetId },
        update: {},
    });
}

export async function detachAsset(productId, assetId) {
    const pid = BigInt(productId);
    const aid = BigInt(assetId);

    return prisma.$transaction(async (tx) => {
        const link = await tx.productAssets.findFirst({ where: { productId: pid, assetId: aid }, select: { id: true } });
        if (link) await tx.productAssets.delete({ where: { id: link.id } });

        const p = await tx.product.findUnique({ where: { id: pid }, select: { thumbnailAssetId: true } });
        if (p?.thumbnailAssetId === aid) {
            await tx.product.update({ where: { id: pid }, data: { thumbnail: { disconnect: true } } });
        }
        return { ok: true };
    });
}


export async function setThumbnail(productId, assetId) {
    const pid = BigInt(productId);
    const aid = BigInt(assetId);

    const [product, asset] = await Promise.all([
        prisma.product.findUnique({ where: { id: pid }, select: { id: true } }),
        prisma.asset.findUnique({ where: { id: aid }, select: { id: true } }),
    ]);
    if (!product) throw new ApiError(404, 'Product not found');
    if (!asset) throw new ApiError(404, 'Asset not found');

    await prisma.productAssets.upsert({
        where: { productId_assetId: { productId: pid, assetId: aid } },
        create: { productId: pid, assetId: aid },
        update: {},
    });

    return prisma.product.update({
        where: { id: pid },
        data: { thumbnail: { connect: { id: aid } } },
        include: { thumbnail: true },
    });
}

export async function clearThumbnail(productId) {
    const pid = BigInt(productId);
    const exist = await prisma.product.findUnique({ where: { id: pid }, select: { id: true } });
    if (!exist) throw new ApiError(404, 'Product not found');

    return prisma.product.update({
        where: { id: pid },
        data: { thumbnail: { disconnect: true } },
        include: { thumbnail: true },
    });
}