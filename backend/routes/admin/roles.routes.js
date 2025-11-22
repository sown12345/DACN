import { Router } from 'express';
import c from '../../controllers/admin/roles.controller.js';
import { requireAdmin } from '../../middlewares/adminAuth.js';
import { requirePerm } from '../../helpers/permGuard.js';
import { PERMS } from '../../helpers/perms.js';

const router = Router();

router.use(requireAdmin);

router.get('/', requirePerm(PERMS.USER_MANAGE), c.list);
router.get('/:id', requirePerm(PERMS.USER_MANAGE), c.detail);
router.post('/', requirePerm(PERMS.USER_MANAGE), c.create);
router.put('/:id', requirePerm(PERMS.USER_MANAGE), c.update);
router.delete('/:id', requirePerm(PERMS.USER_MANAGE), c.remove);

export default router;
