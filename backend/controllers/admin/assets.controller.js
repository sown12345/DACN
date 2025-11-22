import * as service from "../../services/admin/assets.service.js";
import { catchAsync } from "../../helpers/catchAsync.js";

export const list = catchAsync(async (_req, res) => {
    const data = await service.list();
    res.json(data);
});

export const detail = catchAsync(async (req, res) => {
    const data = await service.detail(BigInt(req.params.id));
    res.json(data);
});

export const create = catchAsync(async (req, res) => {
    const data = await service.create(req.body);
    res.status(201).json(data);
});

export const update = catchAsync(async (req, res) => {
    const data = await service.update(BigInt(req.params.id), req.body);
    res.json(data);
});

export const remove = catchAsync(async (req, res) => {
    await service.remove(BigInt(req.params.id));
    res.status(204).end();
});

export const upload = catchAsync(async (req, res) => {
    // Gom file từ các trường hợp Multer: single/array/fields
    let files = [];
    if (req.file) files = [req.file];                    // từ single('file')
    else if (Array.isArray(req.files)) files = req.files; // từ array('files')
    else if (req.files && typeof req.files === "object") {
        if (Array.isArray(req.files.files)) files.push(...req.files.files); // fields('files')
        if (Array.isArray(req.files.file)) files.push(...req.files.file);  // fields('file')
    }

    if (!files.length) {
        return res.status(400).json({ message: "Thiếu file. Gửi form-data: key 'file' (1 ảnh) hoặc nhiều dòng key 'files'." });
    }

    if (files.length === 1) {
        const f = files[0];
        const asset = await service.createFromUpload(f);
        return res.status(201).json({
            asset,
            cloudinary: { public_id: f.filename, url: f.path },
        });
    }

    const assets = await Promise.all(files.map((f) => service.createFromUpload(f)));
    const cloudinary = files.map((f) => ({ public_id: f.filename, url: f.path }));
    return res.status(201).json({ count: assets.length, assets, cloudinary });
});
