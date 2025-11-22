import { Router } from "express";
import { vnpayReturn } from "../../controllers/client/payments.controller.js";

const router = Router();

router.get("/vnpay-return", vnpayReturn);
// router.get("/vnpay-ipn", vnpayIpn);

export default router;