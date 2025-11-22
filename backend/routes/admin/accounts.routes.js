import { Router } from 'express';
import * as c from '../../controllers/admin/accounts.controller.js';
import { requireAdmin } from '../../middlewares/adminAuth.js';
import { requirePerm } from '../../helpers/permGuard.js';
import { PERMS } from '../../helpers/perms.js';

const router = Router();

// Chặn toàn bộ module cho ADMIN/STAFF
router.use(requireAdmin);

// CRUD Accounts (cần quyền user:manage)
router.get('/', requirePerm(PERMS.USER_MANAGE), c.getList);
router.get('/:id', requirePerm(PERMS.USER_MANAGE), c.getDetail);
router.post('/', requirePerm(PERMS.USER_MANAGE), c.createOne);
router.put('/:id', requirePerm(PERMS.USER_MANAGE), c.updateOne);
router.delete('/:id', requirePerm(PERMS.USER_MANAGE), c.removeOne);
router.post('/:id/change-password', requirePerm(PERMS.USER_MANAGE), c.changePwd);

export default router;
