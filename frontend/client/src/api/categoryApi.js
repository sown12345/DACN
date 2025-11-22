import httpClient from "./httpClient";

// Lấy danh sách danh mục sản phẩm
export const fetchCategories = async () => {
    const res = await httpClient.get("/client/categories");
    // Backend trả: mảng ProductCategory + children
    return res.data;
};
