import { Router } from 'express';
import * as c from '../../controllers/client/products.controller.js';
const router = Router();

router.get('/', c.listByFilter);
router.get('/:slug', c.detailBySlug);

export default router;
