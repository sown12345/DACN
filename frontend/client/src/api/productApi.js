import httpClient from "./httpClient";

// Lấy danh sách sản phẩm có filter + phân trang
export const fetchProducts = async (params = {}) => {
    // params: { q?, page?, limit?, categorySlug? }
    const res = await httpClient.get("/client/products", { params });
    // Backend trả: { items, total, page, pages }
    return res.data;
};

// (dùng sau cho trang chi tiết)
export const fetchProductDetail = async (slug) => {
    const res = await httpClient.get(`/client/products/${slug}`);
    return res.data;
};