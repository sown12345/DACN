import { Router } from 'express';
import * as c from '../../controllers/client/addresses.controller.js';
import { requireAuth } from '../../middlewares/auth.js';
const router = Router();

router.get('/', requireAuth, c.list);
router.get('/:id', requireAuth, c.detail);
router.post('/', requireAuth, c.create);
router.put('/:id', requireAuth, c.update);
router.delete('/:id', requireAuth, c.remove);
router.patch('/:id/default', requireAuth, c.setDefault);

export default router;
