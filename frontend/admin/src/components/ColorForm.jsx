// src/components/admin/ColorForm.jsx
import React, { useEffect, useMemo, useState } from "react";

const HEX_RE = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
// enum Status hợp lệ theo Prisma
const STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "DRAFT", "ARCHIVED"];

export default function ColorForm({ open, onClose, initial, onSubmit }) {
    const [form, setForm] = useState({
        name: "",
        code: "#000000",
        slug: "",
        status: "ACTIVE",   // ⬅️ mặc định enum, không phải boolean
    });
    const [error, setError] = useState("");

    useEffect(() => {
        if (initial) {
            setForm({
                name: initial.name ?? "",
                code: initial.code ?? "#000000",
                slug: initial.slug ?? "",
                status: STATUS_OPTIONS.includes(initial.status) ? initial.status : "ACTIVE",
            });
        } else {
            setForm({ name: "", code: "#000000", slug: "", status: "ACTIVE" });
        }
        setError("");
    }, [initial, open]);

    const valid = useMemo(() => {
        if (!form.name.trim()) return false;
        if (!HEX_RE.test(form.code.trim())) return false;
        if (!STATUS_OPTIONS.includes(form.status)) return false;
        return true;
    }, [form]);

    const handleSubmit = async (e) => {
        e?.preventDefault?.();
        setError("");
        if (!valid) {
            setError("Vui lòng nhập tên, mã màu hợp lệ và chọn trạng thái.");
            return;
        }
        try {
            await onSubmit({
                name: form.name.trim(),
                code: form.code.trim(),
                slug: form.slug?.trim() || undefined,
                status: form.status,          // ⬅️ gửi enum string
            });
            onClose?.();
        } catch (err) {
            setError(err?.response?.data?.message || err?.message || "Lỗi không xác định");
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 p-4">
            <div className="bg-white w-full max-w-md rounded-xl shadow-lg">
                <div className="p-4 border-b flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{initial ? "Cập nhật màu sắc" : "Thêm màu sắc"}</h2>
                    <button onClick={onClose} className="px-3 py-1 rounded-md bg-gray-100 hover:bg-gray-200">Đóng</button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Tên màu</label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                            className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-amber-500"
                            placeholder="Ví dụ: Xanh Navy"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Mã màu (HEX)</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={form.code}
                                onChange={(e) => setForm((s) => ({ ...s, code: e.target.value }))}
                                className="flex-1 border rounded-md px-3 py-2 focus:ring-2 focus:ring-amber-500"
                                placeholder="#1B2A41"
                                required
                            />
                            <input
                                type="color"
                                value={HEX_RE.test(form.code) ? form.code : "#000000"}
                                onChange={(e) => setForm((s) => ({ ...s, code: e.target.value }))}
                                className="w-10 h-10 border rounded"
                                title={form.code}
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Chấp nhận dạng #RGB hoặc #RRGGBB</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Slug (tùy chọn)</label>
                        <input
                            type="text"
                            value={form.slug}
                            onChange={(e) => setForm((s) => ({ ...s, slug: e.target.value }))}
                            className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-amber-500"
                            placeholder="xanh-navy (để trống sẽ tự tạo)"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Trạng thái</label>
                        <select
                            value={form.status}
                            onChange={(e) => setForm((s) => ({ ...s, status: e.target.value }))}
                            className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-amber-500"
                        >
                            {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>

                    {error && <p className="text-sm text-red-600">{error}</p>}

                    <div className="pt-2 flex items-center justify-end gap-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-gray-100 hover:bg-gray-200">Hủy</button>
                        <button type="submit" className="px-4 py-2 rounded-md bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-60" disabled={!valid}>
                            {initial ? "Lưu thay đổi" : "Thêm mới"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
