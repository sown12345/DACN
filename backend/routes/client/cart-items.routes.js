import { Router } from 'express';
import * as c from '../../controllers/client/cartItems.controller.js';
import { requireAuth } from '../../middlewares/auth.js';
const router = Router();

router.get('/', requireAuth, c.list);
router.post('/', requireAuth, c.add);
router.put('/:id', requireAuth, c.update);
router.delete('/:id', requireAuth, c.remove);
router.delete('/', requireAuth, c.clear);

export default router;

