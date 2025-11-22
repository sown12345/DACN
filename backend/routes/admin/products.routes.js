// routes/admin/products.routes.js
import { Router } from 'express';
import * as ctrl from '../../controllers/admin/products.controller.js';
import { catchAsync } from '../../helpers/catchAsync.js';
import { requireAdmin } from '../../middlewares/adminAuth.js';
import { requirePerm } from '../../helpers/permGuard.js';

const r = Router();
r.use(requireAdmin);

r.get('/', requirePerm('PRODUCT:READ'), ctrl.list);
r.get('/:id', requirePerm('PRODUCT:READ'), ctrl.detail);
r.post('/', requirePerm('PRODUCT:WRITE'), ctrl.create);
r.put('/:id', requirePerm('PRODUCT:WRITE'), ctrl.update);
r.delete('/:id', requirePerm('PRODUCT:WRITE'), ctrl.remove);

r.post('/:id/categories/:categoryId', requirePerm('PRODUCT:WRITE'), ctrl.attachCategory);
r.delete('/:id/categories/:categoryId', requirePerm('PRODUCT:WRITE'), ctrl.detachCategory);

r.post('/:id/assets/:assetId', requirePerm('PRODUCT:WRITE'), ctrl.attachAsset);
r.delete('/:id/assets/:assetId', requirePerm('PRODUCT:WRITE'), ctrl.detachAsset);

r.post('/:id/assets/:assetId/thumbnail', requirePerm('PRODUCT:WRITE'), ctrl.setThumbnail);
r.delete('/:id/thumbnail', requirePerm('PRODUCT:WRITE'), ctrl.clearThumbnail);


export default r;
