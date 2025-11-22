import { prisma } from '../../configs/prisma.js';
import { Prisma } from '@prisma/client';
import { getPaging, parseId } from '../../helpers/http.js';
import { ApiError } from '../../middlewares/errors.js';

// ===== Helpers =====
const toId = (v) => (v == null ? null : BigInt(v));
const sameId = (a, b) => String(a) === String(b);

// Chặn tạo "default variant" (color=null & size=null) > 1 cái / product
async function enforceSingleDefaultVariant(productId, colorId, sizeId, excludeId = null) {
    if (colorId == null && sizeId == null) {
        const dup = await prisma.productItem.findFirst({
            where: {
                productId,
                colorId: null,
                sizeId: null,
                ...(excludeId ? { NOT: { id: excludeId } } : {}),
            },
            select: { id: true },
        });
        if (dup) throw new ApiError(409, 'Đã có default variant (không màu, không size) cho sản phẩm này');
    }
}

// Kiểm tra tham chiếu tồn tại + phải ACTIVE khi cần
async function ensureRefsActive({ productId, colorId, sizeId }) {
    const product = await prisma.product.findUnique({
        where: { id: productId },
        select: { id: true, status: true },
    });
    if (!product) throw new ApiError(404, 'Không tìm thấy sản phẩm');
    if (product.status !== 'ACTIVE') throw new ApiError(400, 'Product phải ở trạng thái ACTIVE');

    if (colorId != null) {
        const color = await prisma.colorProduct.findUnique({
            where: { id: colorId },
            select: { id: true, status: true },
        });
        if (!color) throw new ApiError(404, 'Không tìm thấy màu');
        if (color.status !== 'ACTIVE') throw new ApiError(400, 'Color phải ACTIVE');
    }
    if (sizeId != null) {
        const size = await prisma.sizeProduct.findUnique({
            where: { id: sizeId },
            select: { id: true, status: true },
        });
        if (!size) throw new ApiError(404, 'Không tìm thấy kích thước');
        if (size.status !== 'ACTIVE') throw new ApiError(400, 'Size phải ACTIVE');
    }
}

// Chống trùng bộ (productId, colorId, sizeId)
async function ensureUniqueCombo({ productId, colorId, sizeId, excludeId = null }) {
    const dup = await prisma.productItem.findFirst({
        where: {
            productId,
            colorId: colorId ?? null,
            sizeId: sizeId ?? null,
            ...(excludeId ? { NOT: { id: excludeId } } : {}),
        },
        select: { id: true },
    });
    if (dup) throw new ApiError(409, 'Biến thể (productId,colorId,sizeId) đã tồn tại');
}

// Chuẩn hóa dữ liệu ghi
function mapWritable(b) {
    const out = {};
    if (b.productId != null) out.productId = toId(b.productId);
    if (b.colorId !== undefined) out.colorId = b.colorId == null ? null : toId(b.colorId);
    if (b.sizeId !== undefined) out.sizeId = b.sizeId == null ? null : toId(b.sizeId);

    if (b.price !== undefined && b.price !== null) out.price = new Prisma.Decimal(String(b.price));
    if (b.discount !== undefined && b.discount !== null) out.discount = new Prisma.Decimal(String(b.discount));

    // ⚠ schema của bạn là `quantity`, không phải `stock`
    if (b.quantity !== undefined && b.quantity !== null) out.quantity = Number(b.quantity);
    if (b.stock !== undefined && b.stock !== null) out.quantity = Number(b.stock); // cho FE cũ

    if (b.status != null) out.status = b.status;
    return out;
}

// ===== CRUD =====

export async function list(req) {
    const { skip, take, page, limit } = getPaging(req);
    const where = buildWhere(req);
    const [total, rows] = await Promise.all([
        prisma.productItem.count({ where }),
        prisma.productItem.findMany({
            where,
            skip,
            take,
            orderBy: { id: 'desc' },
            include: {
                product: { select: { id: true, name: true, slug: true, status: true } },
                color: true,
                size: true,
            },
        }),
    ]);
    return { data: rows, meta: { page, limit, total } };
}

export async function detail(id) {
    const iid = parseId(id, 'id');
    return prisma.productItem.findUnique({
        where: { id: iid },
        include: {
            product: { select: { id: true, name: true, slug: true, status: true } },
            color: true,
            size: true,
        },
    });
}

export async function create(body) {
    const data = mapWritable(body);
    if (!data.productId) throw new ApiError(400, 'productId là bắt buộc');
    if (data.quantity != null && data.quantity < 0) throw new ApiError(400, 'quantity không hợp lệ');
    if (data.price != null && data.price.lt?.(0)) throw new ApiError(400, 'price không hợp lệ');

    await ensureRefsActive({
        productId: data.productId,
        colorId: data.colorId ?? null,
        sizeId: data.sizeId ?? null,
    });
    await enforceSingleDefaultVariant(data.productId, data.colorId ?? null, data.sizeId ?? null);
    await ensureUniqueCombo({
        productId: data.productId,
        colorId: data.colorId ?? null,
        sizeId: data.sizeId ?? null,
    });

    try {
        return await prisma.productItem.create({
            data,
            include: { color: true, size: true },
        });
    } catch (e) {
        if (e.code === 'P2002') throw new ApiError(409, 'Biến thể đã tồn tại (unique key)');
        throw e;
    }
}

export async function update(id, body) {
    const iid = parseId(id, 'id');
    const current = await prisma.productItem.findUnique({
        where: { id: iid },
        include: {
            product: { select: { id: true, status: true } },
            color: { select: { id: true, status: true } },
            size: { select: { id: true, status: true } },
        },
    });
    if (!current) throw new ApiError(404, 'Không tìm thấy biến thể');

    const patch = mapWritable(body);

    // Suy ra bộ (productId,colorId,sizeId) sau cập nhật
    const next = {
        productId: patch.productId ?? current.productId,
        colorId: (body.colorId !== undefined ? patch.colorId : current.colorId) ?? null,
        sizeId: (body.sizeId !== undefined ? patch.sizeId : current.sizeId) ?? null,
    };

    // Nếu muốn bật về ACTIVE -> refs phải ACTIVE
    const nextStatus = patch.status ?? current.status;
    if (nextStatus === 'ACTIVE') {
        await ensureRefsActive(next);
    }

    await enforceSingleDefaultVariant(next.productId, next.colorId, next.sizeId, iid);
    await ensureUniqueCombo({ ...next, excludeId: iid });

    try {
        return await prisma.productItem.update({
            where: { id: iid },
            data: patch,
            include: { color: true, size: true },
        });
    } catch (e) {
        if (e.code === 'P2002') throw new ApiError(409, 'Biến thể đã tồn tại (unique key)');
        throw e;
    }
}

export async function remove(id) {
    const iid = parseId(id, 'id');

    // ARCHIVE thay vì xóa cứng
    // return prisma.productItem.update({ where: { id: iid }, data: { status: 'ARCHIVED' }});

    try {
        await prisma.productItem.delete({ where: { id: iid } });
    } catch (e) {
        if (e.code === 'P2003') {
            // FK Restrict (ví dụ đã có OrderItem/CartItem)
            throw new ApiError(409, 'Không thể xóa do đang được tham chiếu (đơn hàng/giỏ). Hãy ARCHIVE thay vì xóa.');
        }
        throw e;
    }
}

// ===== Filters =====
function buildWhere(req) {
    const where = {};
    if (req.query.productId) where.productId = parseId(req.query.productId, 'productId');
    if (req.query.colorId) where.colorId = toId(req.query.colorId);
    if (req.query.sizeId) where.sizeId = toId(req.query.sizeId);
    if (req.query.status) where.status = req.query.status;

    // optional: q theo product.name
    if (req.query.q) {
        where.product = { name: { contains: String(req.query.q), mode: 'insensitive' } };
    }
    return where;
}
