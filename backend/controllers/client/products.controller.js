import * as service from '../../services/client/products.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const listByFilter = catchAsync(async (req, res) => res.json(await service.listByFilter(req.query)));
export const detailBySlug = catchAsync(async (req, res) => res.json(await service.detailBySlug(req.params.slug)));
