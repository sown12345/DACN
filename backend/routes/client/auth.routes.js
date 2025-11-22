import { Router } from 'express';
import * as c from '../../controllers/client/auth.controller.js';
import { validate } from '../../middlewares/validate.js';
import { authLimiter, otpLimiter } from '../../middlewares/rateLimit.js';
import { registerSchema, loginSchema, otpRequestSchema, otpVerifySchema } from '../../validators/client/auth.validators.js';

const router = Router();
router.post('/register', validate(registerSchema), c.register);
router.post('/login', authLimiter, validate(loginSchema), c.login);
router.post('/logout', c.logout);
router.post('/request-otp', otpLimiter, validate(otpRequestSchema), c.requestOtp);
router.post('/verify-otp', validate(otpVerifySchema), c.verifyOtp);

export default router;
