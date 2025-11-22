// src/api/roles.js
import { adminApi } from "../utils/api";

// Chuẩn hoá 1 role thành { id, name, description?, status?, permission: string[] }
function normalizeRole(raw = {}) {
    const r = { ...raw };

    // Đồng bộ tên field
    if (r.permissions && !r.permission) r.permission = r.permissions;

    // Nếu permission là mảng object -> lấy 'name' | 'code' | 'key' | 'value'
    if (Array.isArray(r.permission)) {
        r.permission = r.permission.map((it) => {
            if (typeof it === "string") return it;
            if (it && typeof it === "object") {
                return it.name ?? it.code ?? it.key ?? it.value ?? "";
            }
            return "";
        }).filter(Boolean);
    }

    // Nếu permission là string -> parse JSON hoặc tách theo dấu ','
    if (typeof r.permission === "string") {
        const s = r.permission.trim();
        if (s.startsWith("[") && s.endsWith("]")) {
            try {
                const parsed = JSON.parse(s);
                r.permission = Array.isArray(parsed) ? parsed : [];
            } catch {
                r.permission = [];
            }
        } else {
            r.permission = s.split(",").map(x => x.trim()).filter(Boolean);
        }
    }

    if (!Array.isArray(r.permission)) r.permission = [];

    return r;
}

// Lấy list tuỳ theo shape: array | {items:[]} | {data:[]} | {rows:[]} | {result:[]}
function extractItems(payload) {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.items)) return payload.items;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.rows)) return payload.rows;
    if (Array.isArray(payload?.result)) return payload.result;
    return [];
}

export async function listRoles(params = {}) {
    const { data } = await adminApi.get("/roles", { params });
    const items = extractItems(data).map(normalizeRole);
    return items;
}

export async function getRole(id) {
    const { data } = await adminApi.get(`/roles/${id}`);
    // BE có thể trả {data: role}
    const role = data?.data ?? data;
    return normalizeRole(role);
}

export async function createRole(payload) {
    const { data } = await adminApi.post("/roles", payload);
    return normalizeRole(data?.data ?? data);
}

export async function updateRole(id, payload) {
    const { data } = await adminApi.put(`/roles/${id}`, payload);
    return normalizeRole(data?.data ?? data);
}

export async function deleteRole(id) {
    const res = await adminApi.delete(`/roles/${id}`);
    return res.status === 204 ? true : (res.data ?? true);
}
