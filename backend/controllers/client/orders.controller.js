import * as service from '../../services/client/orders.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const list = catchAsync(async (req, res) => res.json(await service.list(req)));
export const detail = catchAsync(async (req, res) => res.json(await service.detail(req, BigInt(req.params.id))));
export const create = catchAsync(async (req, res) => res.status(201).json(await service.create(req, req.body)));
export const cancel = catchAsync(async (req, res) => res.json(await service.cancel(req, BigInt(req.params.id))));
