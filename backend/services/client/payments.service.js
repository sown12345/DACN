import qs from "qs";
import crypto from "crypto";
import { prisma } from "../../configs/prisma.js";

const vnp_TmnCode = (process.env.VNP_TMN_CODE || "").trim();
const vnp_HashSecret = (process.env.VNP_HASH_SECRET || "").trim();
const vnp_Url = (process.env.VNP_URL || "").trim();
const vnp_ReturnUrl = (process.env.VNP_RETURN_URL || "").trim();

function sortObject(obj) {
    const sorted = {};
    const keys = Object.keys(obj).sort();
    for (const k of keys) {
        sorted[k] = obj[k];
    }
    return sorted;
}

export async function createOrderAndVnpayUrl(req, body) {
    // 1. Lấy id khách hàng
    if (!req.userId) {
        const err = new Error("Unauthorized");
        err.status = 401;
        throw err;
    }
    const customerId = BigInt(req.userId);

    // 2. Lấy giỏ hàng
    const cart = await prisma.cartItem.findMany({
        where: { customerId },
        include: { productItem: true },
    });
    if (!cart.length) {
        throw new Error("Cart empty");
    }

    // 3. Tạo order WAIT_PAYMENT + VNPAY
    const order = await prisma.$transaction(async (tx) => {
        const order = await tx.order.create({
            data: {
                customerId,
                fullName: body.fullName,
                email: body.email,
                phone: body.phone,
                address: body.address,
                cityId: body.cityId,
                districtId: body.districtId,
                wardId: body.wardId,
                note: body.note,
                shippingFee: body.shippingFee ?? null,
                paymentMethod: "VNPAY",
                status: "WAIT_PAYMENT",
                type: "online",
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
        }

        return order;
    });

    // 4. Tính số tiền gửi sang VNPAY
    const orderItems = await prisma.orderItem.findMany({
        where: { orderId: order.id },
    });
    const itemsTotal = orderItems.reduce((sum, item) => {
        const p = Number(item.price ?? 0);
        const d = Number(item.discount ?? 0);
        const final = d > 0 && d < p ? p - d : p;
        return sum + final * item.quantity;
    }, 0);
    const shippingFee = Number(order.shippingFee ?? 0);
    const amount = itemsTotal + shippingFee;

    // VNPAY yêu cầu amount * 100 (đơn vị: đồng)
    const vnp_Amount = amount * 100;

    // 5. Build param
    const ipAddr =
        req.headers["x-forwarded-for"] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        req.ip;

    const now = new Date();
    const pad = (n) => (n < 10 ? "0" + n : "" + n);
    const y = now.getFullYear();
    const m = pad(now.getMonth() + 1);
    const d = pad(now.getDate());
    const h = pad(now.getHours());
    const mi = pad(now.getMinutes());
    const s = pad(now.getSeconds());
    const vnp_CreateDate = `${y}${m}${d}${h}${mi}${s}`;

    let vnp_Params = {
        vnp_Version: "2.1.0",
        vnp_Command: "pay",
        vnp_TmnCode: vnp_TmnCode,
        vnp_Locale: "vn",
        vnp_CurrCode: "VND",
        vnp_TxnRef: String(order.id),
        vnp_OrderInfo: "Thanh toan don hang #" + order.id,
        vnp_OrderType: "other",
        vnp_Amount: vnp_Amount,
        vnp_ReturnUrl: vnp_ReturnUrl,
        vnp_IpAddr: ipAddr,
        vnp_CreateDate: vnp_CreateDate,
    };

    vnp_Params = sortObject(vnp_Params);

    // 6. Tạo chuỗi để ký – không encode
    const signData = qs.stringify(vnp_Params, { encode: false });
    const hmac = crypto.createHmac("sha512", vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
    vnp_Params["vnp_SecureHash"] = signed;

    // 7. Tạo URL cuối gửi cho FE (lúc này mới encode)
    const paymentUrl =
        vnp_Url + "?" + qs.stringify(vnp_Params, { encode: true });

    return { order, paymentUrl };
}
