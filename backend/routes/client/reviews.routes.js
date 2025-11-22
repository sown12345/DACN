import { Router } from 'express';
import * as c from '../../controllers/client/reviews.controller.js';
import { requireAuth, optionalAuth } from '../../middlewares/auth.js';
const router = Router();

router.get('/product/:productId', optionalAuth, c.listForProduct);
router.post('/product/:productId', requireAuth, c.createForProduct);
router.put('/:id', requireAuth, c.update);
router.delete('/:id', requireAuth, c.remove);

export default router;
