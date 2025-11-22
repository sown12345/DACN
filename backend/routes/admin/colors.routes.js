import { Router } from 'express';
import c from '../../controllers/admin/colors.controller.js'; // ⬅️ default import
import { requireAdmin } from '../../middlewares/adminAuth.js';
import { requirePerm } from '../../helpers/permGuard.js';
import { PERMS } from '../../helpers/perms.js';

const router = Router();

router.use(requireAdmin);

router.get('/', requirePerm(PERMS.PRODUCT_READ), c.list);
router.get('/:id', requirePerm(PERMS.PRODUCT_READ), c.detail);
router.post('/', requirePerm(PERMS.PRODUCT_WRITE), c.create);
router.put('/:id', requirePerm(PERMS.PRODUCT_WRITE), c.update);
router.delete('/:id', requirePerm(PERMS.PRODUCT_WRITE), c.remove);

export default router;
