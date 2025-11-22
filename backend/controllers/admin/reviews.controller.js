import * as service from '../../services/admin/reviews.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const list = catchAsync(async (req, res) => res.json(await service.list(req.query)));
export const detail = catchAsync(async (req, res) => res.json(await service.detail(BigInt(req.params.id))));
export const approve = catchAsync(async (req, res) => res.json(await service.approve(BigInt(req.params.id))));
export const hide = catchAsync(async (req, res) => res.json(await service.hide(BigInt(req.params.id))));
export const remove = catchAsync(async (req, res) => { await service.remove(BigInt(req.params.id)); res.status(204).end(); });
