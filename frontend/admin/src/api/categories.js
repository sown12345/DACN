import { adminApi } from "../utils/api";

const normalize = (x) => ({
    ...x,
    id: typeof x.id === "string" ? Number(x.id) : x.id,
    parentId: x.parentId != null ? Number(x.parentId) : null,
});


export async function listCategories(params = {}) {
    const { data } = await adminApi.get("/categories", { params });
    // BE returns an array
    return Array.isArray(data) ? data.map(normalize) : (data.items || []).map(normalize);
}


export async function getCategory(id) {
    const { data } = await adminApi.get(`/categories/${id}`);
    return normalize(data);
}


export async function createCategory(payload) {
    const { data } = await adminApi.post("/categories", payload);
    return normalize(data);
}


export async function updateCategory(id, payload) {
    const { data } = await adminApi.put(`/categories/${id}`, payload);
    return normalize(data);
}


export async function deleteCategory(id) {
    await adminApi.delete(`/categories/${id}`);
}


export async function attachChild(parentId, childId) {
    const { data } = await adminApi.post(`/categories/${parentId}/children/${childId}`);
    return normalize(data);
}


export async function detachChild(parentId, childId) {
    const { data } = await adminApi.delete(`/categories/${parentId}/children/${childId}`);
    return normalize(data);
}