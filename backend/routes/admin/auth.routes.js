import { Router } from 'express';
import * as svc from '../../services/admin/auth.service.js';

const router = Router();
router.post('/login', async (req, res, next) => {
    try { res.json(await svc.login(req.body)); }
    catch (e) { next(e); }
});

export default router;
