import { Router } from 'express';
import * as c from '../../controllers/admin/orders.controller.js';
import { requireAdmin } from '../../middlewares/adminAuth.js';
import { requirePerm } from '../../helpers/permGuard.js';
import { PERMS } from '../../helpers/perms.js';

const router = Router();

router.use(requireAdmin);

router.get('/', requirePerm(PERMS.ORDER_READ), c.list);
router.get('/:id', requirePerm(PERMS.ORDER_READ), c.detail);


router.post('/', requirePerm(PERMS.ORDER_WRITE), c.create);
router.put('/:id', requirePerm(PERMS.ORDER_WRITE), c.update);
router.delete('/:id', requirePerm(PERMS.ORDER_WRITE), c.remove);

router.patch('/:id/status', requirePerm(PERMS.ORDER_WRITE), c.changeStatus);

export default router;
