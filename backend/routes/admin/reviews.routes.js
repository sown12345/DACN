import { Router } from 'express';
import * as c from '../../controllers/admin/reviews.controller.js';
import { requireAdmin } from '../../middlewares/adminAuth.js';
import { requirePerm } from '../../helpers/permGuard.js';
import { PERMS } from '../../helpers/perms.js';

const router = Router();

router.use(requireAdmin);


router.get('/', requirePerm(PERMS.REVIEW_MODERATE), c.list);
router.get('/:id', requirePerm(PERMS.REVIEW_MODERATE), c.detail);
router.patch('/:id/approve', requirePerm(PERMS.REVIEW_MODERATE), c.approve);
router.patch('/:id/hide', requirePerm(PERMS.REVIEW_MODERATE), c.hide);
router.delete('/:id', requirePerm(PERMS.REVIEW_MODERATE), c.remove);

export default router;
