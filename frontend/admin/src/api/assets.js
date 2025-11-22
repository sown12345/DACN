import { adminApi } from "../utils/api";

const toNum = (x) => (typeof x === "string" ? Number(x) : x);

const normalizeAsset = (a = {}) => ({
    ...a,
    id: toNum(a.id),
    size: typeof a.size === "string" ? Number(a.size) : a.size,
});

export async function listAssets(params = {}) {
    const { data } = await adminApi.get("/assets", { params });
    const arr = Array.isArray(data) ? data : (data.items || data.data || []);
    return arr.map(normalizeAsset);
}

export async function uploadAssets(files) {
    const fd = new FormData();
    let list = files;
    if (!Array.isArray(list)) list = [list];

    if (list.length === 1) fd.append("file", list[0]);
    else list.forEach((f) => fd.append("files", f));

    const { data } = await adminApi.post("/assets/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
    });

    const assets = data.asset ? [data.asset] : (data.assets || []);
    return assets.map(normalizeAsset);
}

export async function getAsset(id) {
    const { data } = await adminApi.get(`/assets/${id}`);
    return normalizeAsset(data);
}

export async function deleteAsset(id) {
    await adminApi.delete(`/assets/${id}`);
    return { ok: true };
}
