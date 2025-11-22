import * as service from '../../services/client/customers.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const me = catchAsync(async (req, res) => res.json(await service.me(req)));
export const updateMe = catchAsync(async (req, res) => res.json(await service.updateMe(req, req.body)));
