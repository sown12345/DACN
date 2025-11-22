import { Router } from 'express';
import * as c from '../../controllers/admin/categories.controller.js';
import { requireAdmin } from '../../middlewares/adminAuth.js';
import { requirePerm } from '../../helpers/permGuard.js';
import { PERMS } from '../../helpers/perms.js';

const router = Router();

router.use(requireAdmin);

// Đọc: product:read | Ghi: product:write
router.get('/', requirePerm(PERMS.PRODUCT_READ), c.list);
router.get('/:id', requirePerm(PERMS.PRODUCT_READ), c.detail);
router.post('/', requirePerm(PERMS.PRODUCT_WRITE), c.create);
router.put('/:id', requirePerm(PERMS.PRODUCT_WRITE), c.update);
router.delete('/:id', requirePerm(PERMS.PRODUCT_WRITE), c.remove);

// Gán/huỷ quan hệ cha-con
router.post('/:id/children/:childId', requirePerm(PERMS.PRODUCT_WRITE), c.attachChild);
router.delete('/:id/children/:childId', requirePerm(PERMS.PRODUCT_WRITE), c.detachChild);

export default router;
