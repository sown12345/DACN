import { adminApi } from "../utils/api";

function normalizeListAccounts(raw, params = {}) {
    // case 1: [{...}, {...}]
    if (Array.isArray(raw)) {
        const page = Number(params.page || 1);
        const limit = Number(params.limit || raw.length || 10);
        return { data: raw, pagination: { total: raw.length, page, limit } };
    }
    // case 2: { data: [...], pagination: {...} }
    if (raw?.data && raw?.pagination) return raw;

    // case 3: { items: [...], total: N }
    if (Array.isArray(raw?.items) && typeof raw?.total !== "undefined") {
        const page = Number(params.page || 1);
        const limit = Number(params.limit || raw.items.length || 10);
        return { data: raw.items, pagination: { total: raw.total, page, limit } };
    }

    // fallback
    return {
        data: raw?.items || raw?.data || [],
        pagination:
            raw?.pagination || {
                total: 0,
                page: Number(params.page || 1),
                limit: Number(params.limit || 10),
            },
    };
}

const has = (v) => v !== undefined && v !== null && v !== "";
const toPayload = (p = {}) => {
    const out = {};
    if (has(p.email)) out.email = String(p.email).trim().toLowerCase();
    // map fullname -> fullName (an toàn cho FE cũ)
    if (has(p.fullName) || has(p.fullname)) out.fullName = p.fullName ?? p.fullname;
    if (has(p.username)) out.username = p.username;
    if (has(p.password)) out.password = p.password; // chỉ gửi khi có nhập
    if (has(p.roleId)) out.roleId = p.roleId;       // BE sẽ BigInt()
    if (has(p.status)) out.status = p.status;
    return out;
};

export async function listAccounts(params = {}) {
    const { data } = await adminApi.get("/accounts", { params });
    const res = normalizeListAccounts(data, params);

    // Chuẩn hóa cho chắc: đảm bảo có fullName (và giữ lại fullname nếu BE cũ)
    res.data = res.data.map((a) => ({
        ...a,
        fullName: a.fullName ?? a.fullname ?? "",
        fullname: a.fullName ?? a.fullname ?? "", // nếu phần UI nào còn dùng fullname thì vẫn có
    }));
    return res;
}

export async function getAccount(id) {
    const { data } = await adminApi.get(`/accounts/${id}`);
    return { ...data, fullName: data.fullName ?? data.fullname ?? "" };
}

export async function createAccount(payload) {
    const { data } = await adminApi.post("/accounts", toPayload(payload));
    return { ...data, fullName: data.fullName ?? data.fullname ?? "" };
}

export async function updateAccount(id, payload) {
    const { data } = await adminApi.put(`/accounts/${id}`, toPayload(payload));
    return { ...data, fullName: data.fullName ?? data.fullname ?? "" };
}

export async function deleteAccount(id) {
    const { data } = await adminApi.delete(`/accounts/${id}`);
    return data ?? { success: true };
}

export async function changePassword(id, password) {
    const { data } = await adminApi.post(`/accounts/${id}/change-password`, { password });
    return data ?? { success: true };
}
