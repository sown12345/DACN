import { prisma } from '../../configs/prisma.js';
import { assertTransition } from '../../helpers/orderState.js';
import { parseId } from '../../helpers/http.js';

export async function updateStatus(id, to) {
    const order = await prisma.order.findUnique({ where: { id }, select: { status: true } });
    if (!order) { const e = new Error('Order không tồn tại'); e.status = 404; throw e; }
    assertTransition(order.status, to);
    return prisma.order.update({ where: { id }, data: { status: to } });
}
