import httpClient from "./httpClient";
export const loginApi = async (data) => {
    const res = await httpClient.post("/client/auth/login", data);
    return res.data;
};

export const registerApi = async (data) => {
    const res = await httpClient.post("/client/auth/register", data);
    return res.data;
};
