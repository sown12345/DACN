import axios from "axios";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

// Admin API
export const adminApi = axios.create({
    baseURL: `${API_BASE}/api/admin`,
    // timeout: 15000, // (tuỳ chọn) thêm timeout nếu cần
});

// Request: gắn token + chống cache GET
adminApi.interceptors.request.use((config) => {
    const token = localStorage.getItem("adminToken") || localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;

    if ((config.method || "get").toLowerCase() === "get") {
        config.params = { ...(config.params || {}), _ts: Date.now() };
        config.headers["Cache-Control"] = "no-cache";
        config.headers["Pragma"] = "no-cache";
    }
    return config;
});

// Response: xử lý 401/403 (DUY NHẤT 1 interceptor)
adminApi.interceptors.response.use(
    (res) => res,
    (err) => {
        const status = err?.response?.status;

        if (status === 401) {
            // Dọn sạch token/profile ở cả 2 key nếu từng dùng
            localStorage.removeItem("adminToken");
            localStorage.removeItem("token");
            localStorage.removeItem("adminProfile");
            // Quay về login
            window.location.href = "/login";
            return; // ngắt
        }

        if (status === 403) {
            const msg = err?.response?.data?.message || "Bạn không có quyền thực hiện thao tác này (403)";
            err.message = msg; // để alert/toast phía gọi .catch hiển thị đẹp
        }

        return Promise.reject(err);
    }
);
