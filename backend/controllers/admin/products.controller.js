import * as service from '../../services/admin/products.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

export const list = catchAsync(async (req, res) => res.json(await service.list(req.query)));
export const detail = catchAsync(async (req, res) => res.json(await service.detail(BigInt(req.params.id))));
export const create = catchAsync(async (req, res) => res.status(201).json(await service.create(req.body)));
export const update = catchAsync(async (req, res) => res.json(await service.update(BigInt(req.params.id), req.body)));
export const remove = catchAsync(async (req, res) => { await service.remove(BigInt(req.params.id)); res.status(204).end(); });

export const attachCategory = catchAsync(async (req, res) => {
    const { id, categoryId } = req.params;
    res.json(await service.attachCategory(BigInt(id), BigInt(categoryId)));
});
export const detachCategory = catchAsync(async (req, res) => {
    const { id, categoryId } = req.params;
    res.json(await service.detachCategory(BigInt(id), BigInt(categoryId)));
});

export const attachAsset = catchAsync(async (req, res) => {
    const { id, assetId } = req.params;
    res.json(await service.attachAsset(BigInt(id), BigInt(assetId)));
});
export const detachAsset = catchAsync(async (req, res) => {
    const { id, assetId } = req.params;
    res.json(await service.detachAsset(BigInt(id), BigInt(assetId)));
});

export const setThumbnail = catchAsync(async (req, res) => {
    const { id, assetId } = req.params;
    const data = await service.setThumbnail(id, assetId);
    res.json(data);
});

export const clearThumbnail = catchAsync(async (req, res) => {
    const { id } = req.params;
    const data = await service.clearThumbnail(id);
    res.json(data);
});