import * as service from '../../services/admin/categories.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const list = catchAsync(async (req, res) => res.json(await service.list(req.query)));
export const detail = catchAsync(async (req, res) => res.json(await service.detail(BigInt(req.params.id))));
export const create = catchAsync(async (req, res) => res.status(201).json(await service.create(req.body)));
export const update = catchAsync(async (req, res) => res.json(await service.update(BigInt(req.params.id), req.body)));
export const remove = catchAsync(async (req, res) => { await service.remove(BigInt(req.params.id)); res.status(204).end(); });

export const attachChild = catchAsync(async (req, res) => {
    const { id, childId } = req.params;
    res.json(await service.attachChild(BigInt(id), BigInt(childId)));
});
export const detachChild = catchAsync(async (req, res) => {
    const { id, childId } = req.params;
    res.json(await service.detachChild(BigInt(id), BigInt(childId)));
});
