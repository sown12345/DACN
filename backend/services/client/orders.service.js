import { prisma } from '../../configs/prisma.js';

export function list(req) {
    const customerId = BigInt(req.userId);
    return prisma.order.findMany({ where: { customerId }, include: { items: { include: { productItem: true } } }, orderBy: { createdAt: 'desc' } });
}
export function detail(req, id) {
    const customerId = BigInt(req.userId);
    return prisma.order.findFirst({ where: { id, customerId }, include: { items: { include: { productItem: true } } } });
}

export async function create(req, data) {
    const customerId = BigInt(req.userId);
    const cart = await prisma.cartItem.findMany({ where: { customerId }, include: { productItem: true } });
    if (cart.length === 0) throw new Error('Cart empty');

    return prisma.$transaction(async (tx) => {
        const method = data.paymentMethod === 'VNPAY' ? 'VNPAY' : 'CASH';
        const order = await tx.order.create({
            data: {
                customerId,
                fullName: data.fullName,
                email: data.email,
                phone: data.phone,
                address: data.address,
                cityId: data.cityId,
                districtId: data.districtId,
                wardId: data.wardId,
                note: data.note,
                shippingFee: data.shippingFee ?? null,
                paymentMethod: method,
                type: 'online',
                status: 'WAIT_CONFIRMATION',
            },
        });

        for (const ci of cart) {
            await tx.orderItem.create({
                data: {
                    orderId: order.id,
                    productItemId: ci.productItemId,
                    price: ci.productItem.price ?? null,
                    discount: ci.productItem.discount ?? null,
                    quantity: ci.quantity,
                },
            });
            // trừ tồn kho
            if (ci.productItem.quantity != null) {
                await tx.productItem.update({
                    where: { id: ci.productItemId },
                    data: { quantity: ci.productItem.quantity - ci.quantity },
                });
            }
        }

        await tx.cartItem.deleteMany({ where: { customerId } });
        return order;
    });
}
export function cancel(req, id) {
    const customerId = BigInt(req.userId);
    return prisma.order.update({ where: { id }, data: { status: 'CANCELLED', customerId } });
}
