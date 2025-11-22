import { Router } from 'express';
import * as c from '../../controllers/client/categories.controller.js';
const router = Router();

router.get('/', c.list);
router.get('/:slug', c.bySlug);

export default router;
