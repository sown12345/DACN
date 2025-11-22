import * as service from '../../services/client/cartItems.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const list = catchAsync(async (req, res) => res.json(await service.list(req)));
export const add = catchAsync(async (req, res) => res.status(201).json(await service.add(req, req.body)));
export const update = catchAsync(async (req, res) => res.json(await service.update(req, BigInt(req.params.id), req.body)));
export const remove = catchAsync(async (req, res) => { await service.remove(req, BigInt(req.params.id)); res.status(204).end(); });
export const clear = catchAsync(async (req, res) => { await service.clear(req); res.status(204).end(); });
