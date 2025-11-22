import { prisma } from "../../configs/prisma.js";
import cloudinary from "../../configs/cloudinary.js";

export function list() {
    return prisma.asset.findMany({ orderBy: { createdAt: "desc" } });
}

export function detail(id) {
    return prisma.asset.findUnique({ where: { id: BigInt(id) } });
}

export function create(payload) {
    return prisma.asset.create({ data: payload });
}

export function update(id, payload) {
    return prisma.asset.update({
        where: { id: BigInt(id) },
        data: payload,
    });
}

export async function remove(id) {
    const asset = await prisma.asset.findUnique({ where: { id: BigInt(id) } });
    if (!asset) throw new Error("Asset không tồn tại");

    const linkedCount = await prisma.productAssets.count({
        where: { assetId: asset.id },
    });
    if (linkedCount > 0)
        throw new Error("Asset đang gắn với sản phẩm, tháo ra trước khi xóa");

    try {
        await cloudinary.uploader.destroy(asset.publicId || asset.filename);
    } catch { }

    await prisma.asset.delete({ where: { id: asset.id } });
    return { ok: true };
}


export function createFromUpload(file) {
    return prisma.asset.create({
        data: {
            filename: file.filename,
            publicId: file.filename,
            path: file.path,
            type: file.mimetype || "image",
            format: file.format,
            size: file.size || null,
            status: "ACTIVE",
        },
    });
}

