import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerApi } from "../api/authApi";

export default function Register() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");
        setLoading(true);

        try {
            await registerApi(form);
            setSuccessMsg("Đăng ký thành công! Vui lòng đăng nhập.");
            // Sau 1s tự chuyển sang trang login
            setTimeout(() => navigate("/login"), 1000);
        } catch (err) {
            console.error(err);
            const msg =
                err?.response?.data?.message || "Đăng ký thất bại, vui lòng thử lại";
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
                <h1 className="text-2xl font-semibold text-center">Đăng ký</h1>

                {errorMsg && (
                    <div className="text-red-500 text-sm text-center">{errorMsg}</div>
                )}
                {successMsg && (
                    <div className="text-green-600 text-sm text-center">
                        {successMsg}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium mb-1">Họ và tên</label>
                    <input
                        type="text"
                        name="fullName"
                        className="w-full border rounded px-3 py-2"
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder="Nguyễn Văn A"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input
                        type="email"
                        name="email"
                        className="w-full border rounded px-3 py-2"
                        value={form.email}
                        onChange={handleChange}
                        required
                        placeholder="email@example.com"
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
                        minLength={8}
                        placeholder="Ít nhất 8 ký tự"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black text-white py-2 rounded hover:bg-gray-800 disabled:opacity-60"
                >
                    {loading ? "Đang đăng ký..." : "Đăng ký"}
                </button>

                <p className="text-sm text-center mt-2">
                    Đã có tài khoản?{" "}
                    <span
                        className="text-blue-600 cursor-pointer"
                        onClick={() => navigate("/login")}
                    >
                        Đăng nhập
                    </span>
                </p>
            </form>
        </div>
    );
}