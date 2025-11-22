import { Router } from 'express';
import * as c from '../../controllers/client/customers.controller.js';
import { requireAuth } from '../../middlewares/auth.js';
const router = Router();

router.get('/me', requireAuth, c.me);
router.put('/me', requireAuth, c.updateMe);

export default router;
