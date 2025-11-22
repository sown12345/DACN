import { adminApi } from "../utils/api";

const toNum = (x) => (typeof x === "string" ? Number(x) : x);

const normalizeAssets = (raw) => {
    const arr = Array.isArray(raw) ? raw : [];
    // Trả về mảng asset object chuẩn { id, url, ... }
    return arr
        .map((entry) => {
            const a = entry?.asset ? entry.asset : entry; // hỗ trợ {asset:{...}} hoặc {...}
            if (!a) return null;
            return { ...a, id: toNum(a.id) };
        })
        .filter(Boolean);
};

const buildThumbnail = (p) => {
    if (p?.thumbnail?.url) {
        return {
            ...p.thumbnail,
            id: p.thumbnail.id != null ? toNum(p.thumbnail.id) : p.thumbnail.id,
        };
    }

    const tid =
        p?.thumbnailId !== undefined && p?.thumbnailId !== null
            ? toNum(p.thumbnailId)
            : null;

    const allAssets =
        normalizeAssets(p.assets) ||
        normalizeAssets(p.productAssets) ||
        normalizeAssets(p.images) ||
        [];

    if (tid) {
        const hit = allAssets.find((a) => toNum(a.id) === tid);
        if (hit?.url) return hit;
    }

    return allAssets.find((a) => !!a?.url) || null;
};

const normalizeProduct = (p = {}) => {
    const assetsNorm =
        normalizeAssets(p.assets) ||
        normalizeAssets(p.productAssets) ||
        normalizeAssets(p.images) ||
        [];

    return {
        ...p,
        id: toNum(p.id),
        price: typeof p.price === "string" ? Number(p.price) : p.price,
        thumbnailId:
            p.thumbnailId !== undefined && p.thumbnailId !== null
                ? toNum(p.thumbnailId)
                : null,
        assets: Array.isArray(p.assets) ? p.assets : [],
        assetsFlat: assetsNorm,
        categories: Array.isArray(p.categories)
            ? p.categories.map((pc) => ({
                ...pc,
                productId: pc.productId != null ? toNum(pc.productId) : pc.productId,
                categoryId: pc.categoryId != null ? toNum(pc.categoryId) : pc.categoryId,
                category: pc.category
                    ? {
                        ...pc.category,
                        id: toNum(pc.category.id),
                        parentId:
                            pc.category.parentId !== null &&
                                pc.category.parentId !== undefined
                                ? toNum(pc.category.parentId)
                                : null,
                    }
                    : null,
            }))
            : [],
        thumbnail: buildThumbnail(p),
    };
};

export async function listProducts(params = {}) {
    const { data } = await adminApi.get("/products", { params });
    if (Array.isArray(data)) return data.map(normalizeProduct);

    const items = (data.items || data.data || data.result || []).map(normalizeProduct);
    const meta = {
        total: data.total ?? items.length,
        page: data.page ?? 1,
        pages: data.pages ?? 1,
        limit: params.limit ?? 10,
    };
    return { items, meta };
}

export async function getProduct(id) {
    const { data } = await adminApi.get(`/products/${id}`);
    return normalizeProduct(data);
}

export async function createProduct(payload) {
    const { data } = await adminApi.post("/products", payload);
    return normalizeProduct(data);
}

export async function updateProduct(id, payload) {
    const { data } = await adminApi.put(`/products/${id}`, payload);
    return normalizeProduct(data);
}

export async function deleteProduct(id) {
    await adminApi.delete(`/products/${id}`);
    return { ok: true };
}

// Category links
export async function attachCategory(productId, categoryId) {
    const { data } = await adminApi.post(
        `/products/${productId}/categories/${categoryId}`
    );
    return data;
}
export async function detachCategory(productId, categoryId) {
    const { data } = await adminApi.delete(
        `/products/${productId}/categories/${categoryId}`
    );
    return data;
}

// Asset links
export async function attachAsset(productId, assetId) {
    const { data } = await adminApi.post(`/products/${productId}/assets/${assetId}`);
    return data;
}
export async function detachAsset(productId, assetId) {
    const { data } = await adminApi.delete(
        `/products/${productId}/assets/${assetId}`
    );
    return data;
}
export async function setThumbnail(productId, assetId) {
    const { data } = await adminApi.post(
        `/products/${productId}/assets/${assetId}/thumbnail`
    );
    return data;
}
export async function clearThumbnail(productId) {
    const { data } = await adminApi.delete(`/products/${productId}/thumbnail`);
    return data;
}
