import { prisma } from "../../configs/prisma.js";
const toId = (v) => BigInt(Number(v));

export async function attachCategory(productId, categoryId) {
    const where = { productId: toId(productId), categoryId: toId(categoryId) };
    const exist = await prisma.productsOnCategories.findFirst({ where });
    if (!exist) await prisma.productsOnCategories.create({ data: where });
    return { ok: true };
}

export async function detachCategory(productId, categoryId) {
    return prisma.productsOnCategories.delete({
        where: {
            productId_categoryId: {
                productId: toId(productId),
                categoryId: toId(categoryId),
            },
        },
    });
}

export async function attachAsset(productId, assetId) {
    const where = { productId: toId(productId), assetId: toId(assetId) };
    const exist = await prisma.productAssets.findFirst({ where });
    if (!exist) await prisma.productAssets.create({ data: where });
    return { ok: true };
}

export async function detachAsset(productId, assetId) {
    const where = { productId: toId(productId), assetId: toId(assetId) };
    const exist = await prisma.productAssets.findFirst({
        where,
        select: { id: true },
    });
    if (exist) await prisma.productAssets.delete({ where: { id: exist.id } });
    return { ok: true };
}
