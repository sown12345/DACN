import * as service from '../../services/client/otps.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const issue = catchAsync(async (req, res) => res.status(201).json(await service.issue(req.body)));
export const verify = catchAsync(async (req, res) => res.json(await service.verify(req.body)));
