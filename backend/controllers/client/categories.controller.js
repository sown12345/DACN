import * as service from '../../services/client/categories.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const list = catchAsync(async (req, res) => res.json(await service.list(req.query)));
export const bySlug = catchAsync(async (req, res) => res.json(await service.bySlug(req.params.slug)));
