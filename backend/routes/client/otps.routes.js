import { Router } from 'express';
import * as c from '../../controllers/client/otps.controller.js';
import { otpLimiter } from '../../middlewares/rateLimit.js';

const router = Router();

router.post('/', otpLimiter, c.issue);
router.post('/verify', otpLimiter, c.verify);

export default router;