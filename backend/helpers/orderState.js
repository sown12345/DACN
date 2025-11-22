export const FLOW = {
    WAIT_CONFIRMATION: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['PAID', 'CANCELLED'],
    PAID: ['FULFILLING', 'CANCELLED'],
    FULFILLING: ['SHIPPED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: ['RETURNED'],
    CANCELLED: [],
    RETURNED: [],
};

export function assertTransition(from, to) {
    const nexts = FLOW[from] || [];
    if (!nexts.includes(to)) {
        const e = new Error(`Không thể chuyển trạng thái từ ${from} -> ${to}`);
        e.status = 400; throw e;
    }
}
