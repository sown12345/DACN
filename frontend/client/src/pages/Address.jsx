import React, { useEffect, useState } from "react";
import { ArrowLeft, Star, Trash2, Edit3, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import httpClient from "../api/httpClient";

export default function AddressPage() {
    const navigate = useNavigate();

    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        fullName: "",
        phone: "",
        address: "",
        isDefault: false,
    });

    // ===== Helpers =====
    const resetForm = () => {
        setEditingId(null);
        setForm({
            fullName: "",
            phone: "",
            address: "",
            isDefault: false,
        });
    };

    const loadAddresses = async () => {
        try {
            setLoading(true);
            setErrorMsg("");
            const res = await httpClient.get("/client/addresses");
            setAddresses(res.data || []);
        } catch (err) {
            console.error(err);
            const status = err?.response?.status;
            if (status === 401) {
                navigate("/login");
            } else {
                setErrorMsg(
                    err?.response?.data?.message ||
                    "Không tải được danh sách địa chỉ. Vui lòng thử lại."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // ===== Fetch lần đầu =====
    useEffect(() => {
        loadAddresses();
    }, []);

    // ===== Form handlers =====
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleEdit = (addr) => {
        setEditingId(addr.id);
        setForm({
            fullName: addr.fullName || "",
            phone: addr.phone || "",
            address: addr.address || "",
            isDefault: addr.isDefault || false,
        });
    };

    const handleCancelEdit = () => {
        resetForm();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.fullName || !form.phone || !form.address) {
            alert("Vui lòng nhập đầy đủ Họ tên, SĐT và Địa chỉ.");
            return;
        }

        try {
            setSaving(true);
            const payload = {
                fullName: form.fullName,
                phone: form.phone,
                address: form.address,
                isDefault: form.isDefault,
                // cityId, districtId, wardId tạm để null (backend cho phép null)
            };

            if (editingId) {
                await httpClient.put(`/client/addresses/${editingId}`, payload);
                alert("Cập nhật địa chỉ thành công!");
            } else {
                await httpClient.post("/client/addresses", payload);
                alert("Thêm địa chỉ mới thành công!");
            }

            resetForm();
            loadAddresses();
        } catch (err) {
            console.error(err);
            alert(
                err?.response?.data?.message ||
                "Lưu địa chỉ thất bại, vui lòng thử lại."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleSetDefault = async (id) => {
        try {
            await httpClient.patch(`/client/addresses/${id}/default`);
            // Cập nhật local state cho nhanh
            setAddresses((prev) =>
                prev.map((a) => ({ ...a, isDefault: a.id === id }))
            );
        } catch (err) {
            console.error(err);
            alert(
                err?.response?.data?.message ||
                "Không đặt được địa chỉ mặc định. Vui lòng thử lại."
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xoá địa chỉ này?")) return;
        try {
            await httpClient.delete(`/client/addresses/${id}`);
            setAddresses((prev) => prev.filter((a) => a.id !== id));
        } catch (err) {
            console.error(err);
            alert(
                err?.response?.data?.message ||
                "Không xoá được địa chỉ. Vui lòng thử lại."
            );
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center">
                <p className="text-sm text-[#8b5a1e]">Đang tải địa chỉ giao hàng...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FFF8E7] flex flex-col items-center p-6">
            <div className="w-full max-w-4xl flex items-center justify-between mb-4">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-1 text-[#8b5a1e] hover:text-[#a76d2b] transition"
                >
                    <ArrowLeft size={18} /> Quay lại
                </button>
                <h1 className="text-xl font-bold text-[#4b3b27]">
                    Quản lý địa chỉ giao hàng
                </h1>
                <div className="w-24" />
            </div>

            {errorMsg && (
                <p className="text-sm text-red-600 mb-3 text-center">{errorMsg}</p>
            )}

            <div className="bg-white shadow-lg rounded-2xl w-full max-w-4xl p-6 flex flex-col gap-6">
                {/* Form thêm / sửa địa chỉ */}
                <div>
                    <h2 className="text-lg font-semibold text-[#4b3b27] mb-3">
                        {editingId ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ mới"}
                    </h2>
                    <form
                        onSubmit={handleSubmit}
                        className="grid grid-cols-1 gap-3 text-sm"
                    >
                        <div>
                            <label className="block font-medium text-[#4b3b27] mb-1">
                                Họ và tên người nhận
                            </label>
                            <input
                                type="text"
                                name="fullName"
                                value={form.fullName}
                                onChange={handleChange}
                                className="w-full border border-[#e6c97b] rounded-lg p-2"
                            />
                        </div>

                        <div>
                            <label className="block font-medium text-[#4b3b27] mb-1">
                                Số điện thoại
                            </label>
                            <input
                                type="text"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                className="w-full border border-[#e6c97b] rounded-lg p-2"
                            />
                        </div>

                        <div>
                            <label className="block font-medium text-[#4b3b27] mb-1">
                                Địa chỉ chi tiết
                            </label>
                            <textarea
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                rows={3}
                                className="w-full border border-[#e6c97b] rounded-lg p-2"
                            />
                        </div>

                        <label className="inline-flex items-center gap-2 mt-1">
                            <input
                                type="checkbox"
                                name="isDefault"
                                checked={form.isDefault}
                                onChange={handleChange}
                            />
                            <span className="text-[#4b3b27] text-sm">
                                Đặt làm địa chỉ mặc định
                            </span>
                        </label>

                        <div className="flex gap-2 mt-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-4 py-2 bg-[#8b5a1e] text-white rounded-lg hover:bg-[#a76d2b] text-sm font-medium disabled:opacity-60"
                            >
                                {editingId
                                    ? saving
                                        ? "Đang lưu..."
                                        : "Lưu thay đổi"
                                    : saving
                                        ? "Đang thêm..."
                                        : "Thêm địa chỉ"}
                            </button>
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="px-3 py-2 bg-[#f8e6c1] text-[#4b3b27] rounded-lg hover:bg-[#fde68a] text-sm flex items-center gap-1"
                                >
                                    <X size={14} /> Huỷ
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Danh sách địa chỉ */}
                <div className="border-t border-[#f0d9a6] pt-4">
                    <h2 className="text-lg font-semibold text-[#4b3b27] mb-3">
                        Danh sách địa chỉ
                    </h2>

                    {addresses.length === 0 ? (
                        <p className="text-gray-500 text-sm">
                            Bạn chưa có địa chỉ nào. Hãy thêm một địa chỉ mới ở phía trên.
                        </p>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {addresses.map((addr) => (
                                <div
                                    key={addr.id}
                                    className="border border-[#f0d9a6] rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 shadow-sm"
                                >
                                    <div className="flex-1 text-sm">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium text-[#4b3b27]">
                                                {addr.fullName} - {addr.phone}
                                            </p>
                                            {addr.isDefault && (
                                                <span className="inline-flex items-center gap-1 text-xs text-[#d97706] bg-[#fef3c7] px-2 py-0.5 rounded-full">
                                                    <Star size={12} /> Mặc định
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[#4b3b27] mt-1 whitespace-pre-line">
                                            {addr.address}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {!addr.isDefault && (
                                            <button
                                                onClick={() => handleSetDefault(addr.id)}
                                                className="px-3 py-1 bg-[#fde68a] text-[#4b3b27] rounded-lg hover:bg-[#fcd34d] text-xs font-medium flex items-center gap-1"
                                            >
                                                <Star size={14} /> Đặt mặc định
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleEdit(addr)}
                                            className="p-2 rounded-full border border-[#e6c97b] hover:bg-[#fef3c7]"
                                        >
                                            <Edit3 size={16} className="text-[#8b5a1e]" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(addr.id)}
                                            className="p-2 rounded-full border border-red-200 hover:bg-red-50"
                                        >
                                            <Trash2 size={16} className="text-red-500" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
