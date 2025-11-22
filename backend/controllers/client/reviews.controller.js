import * as service from '../../services/client/reviews.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const listForProduct = catchAsync(async (req, res) => res.json(await service.listForProduct(BigInt(req.params.productId))));
export const createForProduct = catchAsync(async (req, res) => res.status(201).json(await service.createForProduct(req, BigInt(req.params.productId), req.body)));
export const update = catchAsync(async (req, res) => res.json(await service.update(req, BigInt(req.params.id), req.body)));
export const remove = catchAsync(async (req, res) => { await service.remove(req, BigInt(req.params.id)); res.status(204).end(); });
