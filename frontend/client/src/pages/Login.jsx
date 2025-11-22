import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../api/authApi";

export default function Login() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setLoading(true);

        try {
            const data = await loginApi(form);
            // Lưu token + info user (để Navbar đọc được)
            localStorage.setItem("customer_token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            // Đăng nhập xong cho về trang chủ (hoặc /shop tùy bạn)
            navigate("/");
        } catch (err) {
            console.error(err);
            const msg =
                err?.response?.data?.message || "Đăng nhập thất bại, vui lòng thử lại";
            setErrorMsg(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center py-10">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md bg-white shadow rounded-lg p-6 space-y-4"
            >
                <h1 className="text-2xl font-semibold text-center">Đăng nhập</h1>

                {errorMsg && (
                    <div className="text-red-500 text-sm text-center">{errorMsg}</div>
                )}

                <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input
                        type="email"
                        name="email"
                        className="w-full border rounded px-3 py-2"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Mật khẩu</label>
                    <input
                        type="password"
                        name="password"
                        className="w-full border rounded px-3 py-2"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black text-white py-2 rounded hover:bg-gray-800 disabled:opacity-60"
                >
                    {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                </button>

                <p className="text-sm text-center mt-2">
                    Chưa có tài khoản?{" "}
                    <button
                        type="button"
                        onClick={() => navigate("/register")}
                        className="text-blue-600 hover:underline bg-transparent border-0 p-0"
                    >
                        Đăng ký
                    </button>
                </p>

            </form>
        </div>
    );
}
