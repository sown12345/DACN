import * as service from '../../services/admin/orderItems.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const list = catchAsync(async (_req, res) => {
    const items = await service.list();
    res.json(items);
});

export const detail = catchAsync(async (req, res) => {
    const item = await service.detail(BigInt(req.params.id));
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
});

export const create = catchAsync(async (req, res) => {
    const created = await service.create(req.body);
    res.status(201).json(created);
});

export const update = catchAsync(async (req, res) => {
    const updated = await service.update(BigInt(req.params.id), req.body);
    res.json(updated);
});

export const remove = catchAsync(async (req, res) => {
    await service.remove(BigInt(req.params.id));
    res.status(204).end();
});