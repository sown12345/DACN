import { Router } from 'express';
import * as c from '../../controllers/admin/productItems.controller.js';
import { requireAdmin } from '../../middlewares/adminAuth.js';
import { requirePerm } from '../../helpers/permGuard.js';
import { PERMS } from '../../helpers/perms.js';

const router = Router();

router.use(requireAdmin);

router.get('/', requirePerm(PERMS.PRODUCT_MANAGE), c.list);
router.get('/:id', requirePerm(PERMS.PRODUCT_MANAGE), c.detail);
router.post('/', requirePerm(PERMS.PRODUCT_MANAGE), c.create);
router.put('/:id', requirePerm(PERMS.PRODUCT_MANAGE), c.update);
router.delete('/:id', requirePerm(PERMS.PRODUCT_MANAGE), c.remove);

export default router;
