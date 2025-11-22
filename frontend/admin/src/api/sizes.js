import { adminApi } from "../utils/api";

const normalize = (x) => ({
    ...x,
    id: typeof x.id === "string" ? Number(x.id) : x.id,
});


export async function listSizes(params = {}) {
    const { data } = await adminApi.get("/sizes", { params });
    const arr = Array.isArray(data) ? data : data?.items ?? data?.data ?? data?.result ?? [];
    return arr.map(normalize);
}

export async function getSize(id) {
    const { data } = await adminApi.get(`/sizes/${id}`);
    return normalize(data);
}

export async function createSize(payload) {
    const { data } = await adminApi.post("/sizes", payload);
    return normalize(data);
}


export async function updateSize(id, payload) {
    const { data } = await adminApi.put(`/sizes/${id}`, payload);
    return normalize(data);
}

export async function deleteSize(id) {
    await adminApi.delete(`/sizes/${id}`);
}
