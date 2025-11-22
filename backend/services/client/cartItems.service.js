import { prisma } from '../../configs/prisma.js';

export function list(req) {
    const customerId = BigInt(req.userId);

    return prisma.cartItem.findMany({
        where: { customerId },
        include: {
            productItem: {
                include: {
                    product: {
                        include: {
                            thumbnail: true,
                            assets: {
                                include: { asset: true },
                            },
                        },
                    },
                    color: true,
                    size: true,
                },
            },
        },
    });
}


export async function add(req, { productItemId, quantity = 1 }) {
    const customerId = BigInt(req.userId);
    const existing = await prisma.cartItem.findUnique({ where: { customerId_productItemId: { customerId, productItemId: BigInt(productItemId) } } });
    if (existing) {
        return prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: existing.quantity + quantity } });
    }
    return prisma.cartItem.create({ data: { customerId, productItemId: BigInt(productItemId), quantity } });
}

export function update(req, id, { quantity }) {
    const customerId = BigInt(req.userId);
    return prisma.cartItem.update({ where: { id }, data: { quantity, customerId } });
}

export async function remove(req, id) {
    const customerId = BigInt(req.userId);
    const item = await prisma.cartItem.findFirst({ where: { id, customerId } });
    if (!item) throw new Error('Not found');
    await prisma.cartItem.delete({ where: { id } });
}

export function clear(req) {
    const customerId = BigInt(req.userId);
    return prisma.cartItem.deleteMany({ where: { customerId } });
}
