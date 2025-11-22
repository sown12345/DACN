// src/api/colors.js
import { adminApi } from "../utils/api";

// Thử nhiều đường dẫn thường gặp: /colors (chuẩn), /color (singular)
async function getWithFallback(params) {
    try {
        return await adminApi.get("/colors", { params });
    } catch (e) {
        const st = e?.response?.status;
        if (st === 404) {
            // BE của bạn có thể đăng ký router singular
            return await adminApi.get("/color", { params });
        }
        throw e;
    }
}

// Chuẩn hoá dữ liệu từ BE về model {items,total,page,pages}
function normalizeList(data, pageReq, limitReq) {
    // 1) Trả về array trực tiếp
    if (Array.isArray(data)) {
        const total = data.length;
        const page = pageReq ?? 1;
        const pages = Math.max(1, Math.ceil(total / (limitReq || total || 1)));
        return { items: data, total, page, pages };
    }
    // 2) Trả { items, total, page, pages }
    if (data?.items) {
        return {
            items: data.items,
            total: data.total ?? data.items.length,
            page: data.page ?? pageReq ?? 1,
            pages: data.pages ?? Math.max(1, Math.ceil((data.total ?? data.items.length) / (limitReq || data.items.length || 1))),
        };
    }
    // 3) Trả { data: [...] } | { result: [...] } | { colors: [...] }
    const items = data?.data || data?.result || data?.colors || [];
    const total = data?.total ?? items.length;
    const page = data?.page ?? pageReq ?? 1;
    const pages = data?.pages ?? Math.max(1, Math.ceil(total / (limitReq || items.length || 1)));
    return { items, total, page, pages };
}

export async function listColors({ q = "", page = 1, limit = 100 } = {}) {
    const params = { q, page, limit };
    const res = await getWithFallback(params);
    return normalizeList(res.data, page, limit);
}

export async function createColor(payload) {
    // thử /colors trước, nếu 404 thì /color
    try {
        const { data } = await adminApi.post("/colors", payload);
        return data;
    } catch (e) {
        if (e?.response?.status === 404) {
            const { data } = await adminApi.post("/color", payload);
            return data;
        }
        throw e;
    }
}

export async function updateColor(id, payload) {
    try {
        const { data } = await adminApi.put(`/colors/${id}`, payload);
        return data;
    } catch (e) {
        if (e?.response?.status === 404) {
            const { data } = await adminApi.put(`/color/${id}`, payload);
            return data;
        }
        throw e;
    }
}

export async function deleteColor(id) {
    try {
        await adminApi.delete(`/colors/${id}`);
    } catch (e) {
        if (e?.response?.status === 404) {
            await adminApi.delete(`/color/${id}`);
            return;
        }
        throw e;
    }
}
