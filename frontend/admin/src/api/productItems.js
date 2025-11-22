import { adminApi } from "../utils/api";

const toNum = (x) => (typeof x === "string" ? Number(x) : x);
const has = (v) => v !== undefined && v !== null && v !== "";

// Chuẩn hoá record trả về từ BE (BE dùng quantity, FE dùng stock)
const normalize = (r = {}) => {
    const price =
        r.price == null ? 0 : typeof r.price === "string" ? Number(r.price) : r.price;

    const discount =
        r.discount == null ? 0 : typeof r.discount === "string" ? Number(r.discount) : r.discount;

    const qtyRaw = r.stock != null ? r.stock : r.quantity;
    const qty =
        qtyRaw == null ? 0 : typeof qtyRaw === "string" ? Number(qtyRaw) : qtyRaw;

    return {
        ...r,
        id: toNum(r.id), // (tuỳ chọn: để nguyên r.id nếu muốn giữ dạng string)
        productId: r.productId != null ? toNum(r.productId) : r.productId,
        colorId:
            r.colorId != null
                ? toNum(r.colorId)
                : r.color?.id != null
                    ? toNum(r.color.id)
                    : null,
        sizeId:
            r.sizeId != null
                ? toNum(r.sizeId)
                : r.size?.id != null
                    ? toNum(r.size.id)
                    : null,
        price,
        discount,
        stock: qty, // FE dùng stock
        color: r.color ? { ...r.color, id: toNum(r.color.id) } : r.color,
        size: r.size ? { ...r.size, id: toNum(r.size.id) } : r.size,
    };
};

function toBackendPayload(payload = {}) {
    const {
        productId,
        colorId = null,
        sizeId = null,
        price,
        stock,
        quantity,
        status,
        discount,
    } = payload;

    const body = {};
    if (has(productId)) body.productId = productId;
    if (colorId !== undefined) body.colorId = colorId; // number hoặc null
    if (sizeId !== undefined) body.sizeId = sizeId;

    // Gửi Decimal dạng string, CHỈ khi có nhập
    if (has(price)) body.price = String(price);
    if (has(discount)) body.discount = String(discount);

    // quantity: chỉ gửi khi có nhập; ưu tiên quantity > stock
    if (has(quantity)) body.quantity = Number(quantity);
    else if (has(stock)) body.quantity = Number(stock);

    if (has(status)) body.status = status;

    return body;
}

export async function listProductItems(params = {}) {
    const { data } = await adminApi.get("/product-items", { params });
    const arr = Array.isArray(data) ? data : data.items || data.data || [];
    return arr.map(normalize);
}

export async function createProductItem(payload) {
    const body = toBackendPayload(payload);
    const { data } = await adminApi.post("/product-items", body);
    return normalize(data);
}

export async function updateProductItem(id, payload) {
    const body = toBackendPayload(payload);
    const { data } = await adminApi.put(`/product-items/${id}`, body);
    return normalize(data);
}

export async function deleteProductItem(id) {
    await adminApi.delete(`/product-items/${id}`);
    return { ok: true };
}
