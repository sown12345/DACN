import axios from "axios";

const httpClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
    withCredentials: true,
});

httpClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("customer_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default httpClient;