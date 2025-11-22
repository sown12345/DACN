import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { adminApi } from "../utils/api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMsg("");
    setLoading(true);
    try {
      const payload = {
        email: form.email.trim(),
        password: form.password,
      };
      const { data } = await adminApi.post("/auth/login", payload);
      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminProfile", JSON.stringify(data.admin));
      navigate(from, { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Đăng nhập thất bại";
      setErrMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[100svh] bg-[#F7D9A7] px-4">
      <div className="bg-white shadow-lg rounded-2xl w-full max-w-sm sm:max-w-md p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-center text-[#9b5c00] mb-4 sm:mb-6">
          Đăng nhập quản trị
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6" noValidate>
          <div>
            <label className="block text-sm sm:text-base font-semibold text-[#4b3b27] mb-1">
              Tài khoản (Email)
            </label>
            <input
              type="email"
              name="email"
              placeholder="Nhập email quản trị..."
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              autoComplete="email"
              className="w-full px-3 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
            />
          </div>

          <div>
            <label className="block text-sm sm:text-base font-semibold text-[#4b3b27] mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              name="password"
              placeholder="Nhập mật khẩu..."
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              autoComplete="current-password"
              className="w-full px-3 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
            />
          </div>

          {errMsg && (
            <p className="text-sm text-red-600">
              {errMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#c97c0c] hover:bg-[#9b5c00] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 sm:py-3 rounded-md transition"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

      </div>
    </div>
  );
}
