import * as paymentsService from "../../services/client/payments.service.js";
import querystring from "qs";
import crypto from "crypto";
import { prisma } from "../../configs/prisma.js";

const vnp_HashSecret = process.env.VNP_HASH_SECRET;

export async function vnpayCheckout(req, res, next) {
    try {
        const result = await paymentsService.createOrderAndVnpayUrl(req, req.body);
        res.json({
            orderId: result.order.id,
            paymentUrl: result.paymentUrl,
        });
    } catch (err) {
        next(err);
    }
}

function sortObject(obj) {
    const sorted = {};
    const keys = Object.keys(obj).sort();
    for (const k of keys) {
        sorted[k] = obj[k];
    }
    return sorted;
}

export async function vnpayReturn(req, res, next) {
    try {
        let vnp_Params = { ...req.query };
        const secureHash = vnp_Params["vnp_SecureHash"];

        delete vnp_Params["vnp_SecureHash"];
        delete vnp_Params["vnp_SecureHashType"];

        vnp_Params = sortObject(vnp_Params);
        const signData = querystring.stringify(vnp_Params, { encode: false });
        const hmac = crypto.createHmac("sha512", vnp_HashSecret);
        const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

        if (secureHash !== signed) {
            // sai chữ ký 
            return res.status(400).send("Invalid signature");
        }

        const orderId = BigInt(vnp_Params["vnp_TxnRef"]);
        const rspCode = vnp_Params["vnp_ResponseCode"];

        if (rspCode === "00") {
            await prisma.order.update({
                where: { id: orderId },
                data: {
                    status: "WAIT_CONFIRMATION",

                },
            });
        } else {
            await prisma.order.update({
                where: { id: orderId },
                data: {
                    status: "CANCELLED",
                },
            });
        }

        // Sau khi xử lý xong, redirect về FE
        const redirectUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/order/${orderId.toString()}`;
        return res.redirect(redirectUrl);
    } catch (err) {
        next(err);
    }
}