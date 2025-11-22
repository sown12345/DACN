import React, { useEffect, useState } from "react";
import {
    listProductItems,
    createProductItem,
    deleteProductItem,
    updateProductItem,
} from "../api/productItems";

function numberFmt(n) {
    try {
        const v = typeof n === "string" ? Number(n) : n;
        return new Intl.NumberFormat("vi-VN").format(v ?? 0);
    } catch {
        return String(n);
    }
}

// ép về mảng an toàn (hỗ trợ {items} / {data})
const toArray = (v) => (Array.isArray(v) ? v : v?.items || v?.data || []);
const onlyActive = (arr) => toArray(arr).filter((x) => (x?.status || "ACTIVE") === "ACTIVE");
const sameId = (a, b) => String(a) === String(b);

// Lấy giá trị quantity/stock/0
const getQty = (r) => (r?.quantity ?? r?.stock ?? 0);
// Giá có thể là Decimal string -> number
const getPrice = (r) => {
    const v = r?.price;
    if (v == null) return 0;
    if (typeof v === "string") return Number(v);
    return v;
};

export default function ProductVariants({ product, onClose, onChanged }) {
    const [rows, setRows] = useState([]);
    const [form, setForm] = useState({ colorId: "", sizeId: "", price: "", stock: "" });

    // luôn lưu dạng mảng
    const [colors, setColors] = useState([]);
    const [sizes, setSizes] = useState([]);

    // trạng thái edit inline
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ colorId: "", sizeId: "", price: "", stock: "" });

    useEffect(() => {
        (async () => {
            try {
                const [data, csMod, ssMod] = await Promise.all([
                    listProductItems({ productId: product.id }),
                    import("../api/colors"),
                    import("../api/sizes"),
                ]);

                // ƯU TIÊN gọi API chỉ trả ACTIVE nếu có: listColors({status:'ACTIVE'})
                const csPromise = csMod.listColors({ status: "ACTIVE" }).catch(async () => {
                    const all = await csMod.listColors().catch(() => []);
                    return onlyActive(all);
                });
                const ssPromise = ssMod.listSizes({ status: "ACTIVE" }).catch(async () => {
                    const all = await ssMod.listSizes().catch(() => []);
                    return onlyActive(all);
                });

                const [cs, ss] = await Promise.all([csPromise, ssPromise]);

                setRows(toArray(data));
                setColors(toArray(cs));
                setSizes(toArray(ss));
            } catch (e) {
                console.error("[Variants] load error:", e);
                setRows([]);
                setColors([]);
                setSizes([]);
            }
        })();
    }, [product.id]);

    const dupExists = (list, colorId, sizeId, exceptId = null) => {
        const c = colorId ? Number(colorId) : null;
        const s = sizeId ? Number(sizeId) : null;
        return list.some((r) => {
            const rc = r.colorId ?? r.color?.id ?? null;
            const rs = r.sizeId ?? r.size?.id ?? null;
            return !sameId(r.id, exceptId ?? "_") && rc === c && rs === s;
        });
    };

    const hasDefaultAlready = (list, exceptId = null) =>
        list.some((r) => (r.colorId ?? r.color?.id ?? null) == null &&
            (r.sizeId ?? r.size?.id ?? null) == null &&
            !sameId(r.id, exceptId ?? "_"));

    const onAdd = async () => {
        try {
            const payload = {
                productId: product.id,
                colorId: form.colorId ? Number(form.colorId) : null,
                sizeId: form.sizeId ? Number(form.sizeId) : null,
                price: form.price ? Number(form.price) : 0,
                // FE vẫn gửi "stock" để tương thích — BE sẽ map sang quantity
                stock: form.stock ? Number(form.stock) : 0,
            };

            // chặn default variant > 1
            if (!payload.colorId && !payload.sizeId && hasDefaultAlready(rows)) {
                alert("Chỉ được có 1 biến thể mặc định (không màu/không size) cho mỗi sản phẩm.");
                return;
            }

            if (dupExists(rows, payload.colorId, payload.sizeId)) {
                alert("Biến thể với tổ hợp Màu & Size này đã tồn tại.");
                return;
            }

            const created = await createProductItem(payload);
            setRows((r) => [created, ...r]);
            setForm({ colorId: "", sizeId: "", price: "", stock: "" });
            onChanged?.();
        } catch (e) {
            alert(e?.response?.data?.message || e.message || "Thêm biến thể thất bại");
        }
    };

    const onEditRow = (r) => {
        setEditingId(r.id);
        setEditForm({
            colorId: r.colorId ?? r.color?.id ?? "",
            sizeId: r.sizeId ?? r.size?.id ?? "",
            price: getPrice(r) ?? "",
            stock: getQty(r) ?? "",
        });
    };

    const onCancelEdit = () => {
        setEditingId(null);
        setEditForm({ colorId: "", sizeId: "", price: "", stock: "" });
    };

    const onSaveEdit = async () => {
        try {
            const payload = {
                colorId: editForm.colorId ? Number(editForm.colorId) : null,
                sizeId: editForm.sizeId ? Number(editForm.sizeId) : null,
                price: editForm.price ? Number(editForm.price) : 0,
                stock: editForm.stock ? Number(editForm.stock) : 0,
            };

            // chặn default variant > 1
            if (!payload.colorId && !payload.sizeId && hasDefaultAlready(rows, editingId)) {
                alert("Chỉ được có 1 biến thể mặc định (không màu/không size) cho mỗi sản phẩm.");
                return;
            }

            if (dupExists(rows, payload.colorId, payload.sizeId, editingId)) {
                alert("Biến thể với tổ hợp Màu & Size này đã tồn tại.");
                return;
            }

            const updated = await updateProductItem(editingId, payload);
            setRows((r) => r.map((x) => (sameId(x.id, editingId) ? updated : x)));
            setEditingId(null);
            setEditForm({ colorId: "", sizeId: "", price: "", stock: "" });
            onChanged?.();
        } catch (e) {
            alert(e?.response?.data?.message || e.message || "Cập nhật biến thể thất bại");
        }
    };

    const onRemove = async (id) => {
        if (!window.confirm("Xóa biến thể?")) return;
        try {
            await deleteProductItem(id);
            setRows((r) => r.filter((x) => !sameId(x.id, id)));
            onChanged?.();
        } catch (e) {
            alert(e?.response?.data?.message || e.message || "Không thể xóa biến thể");
        }
    };

    // Chỉ cho chọn ACTIVE
    const colorList = onlyActive(colors);
    const sizeList = onlyActive(sizes);

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
            <div className="bg-white w-full max-w-2xl rounded-lg shadow-lg max-h-[90vh] overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="font-semibold">Biến thể: {product.name}</h2>
                    <button onClick={onClose} className="px-3 py-1 border rounded">
                        Đóng
                    </button>
                </div>

                <div className="p-4 space-y-4 overflow-auto max-h-[75vh]">
                    {/* Form thêm nhanh */}
                    <div className="grid grid-cols-2 gap-2">
                        <select
                            value={form.colorId}
                            onChange={(e) => setForm({ ...form, colorId: e.target.value })}
                            className="border rounded px-2 py-2"
                        >
                            <option value="">— màu (ACTIVE) —</option>
                            {colorList.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={form.sizeId}
                            onChange={(e) => setForm({ ...form, sizeId: e.target.value })}
                            className="border rounded px-2 py-2"
                        >
                            <option value="">— size (ACTIVE) —</option>
                            {sizeList.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </select>

                        <input
                            type="number"
                            placeholder="Giá"
                            value={form.price}
                            onChange={(e) => setForm({ ...form, price: e.target.value })}
                            className="border rounded px-2 py-2"
                        />
                        <input
                            type="number"
                            placeholder="Tồn kho"
                            value={form.stock}
                            onChange={(e) => setForm({ ...form, stock: e.target.value })}
                            className="border rounded px-2 py-2"
                        />

                        <div className="col-span-2">
                            <button onClick={onAdd} className="px-3 py-2 rounded bg-[#c97c0c] text-white">
                                Thêm biến thể
                            </button>
                        </div>
                    </div>

                    {/* Bảng biến thể */}
                    <div className="border rounded overflow-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left p-2 border">ID</th>
                                    <th className="text-left p-2 border">Màu</th>
                                    <th className="text-left p-2 border">Size</th>
                                    <th className="text-left p-2 border">Giá</th>
                                    <th className="text-left p-2 border">Kho</th>
                                    <th className="text-right p-2 border">—</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r) => {
                                    const isEditing = sameId(editingId, r.id);
                                    return (
                                        <tr key={r.id} className="odd:bg-white even:bg-gray-50">
                                            <td className="p-2 border">{r.id}</td>

                                            <td className="p-2 border">
                                                {isEditing ? (
                                                    <select
                                                        value={editForm.colorId}
                                                        onChange={(e) => setEditForm({ ...editForm, colorId: e.target.value })}
                                                        className="border rounded px-2 py-1"
                                                    >
                                                        <option value="">— màu (ACTIVE) —</option>
                                                        {colorList.map((c) => (
                                                            <option key={c.id} value={c.id}>
                                                                {c.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    r.color?.name || r.colorId || "—"
                                                )}
                                            </td>

                                            <td className="p-2 border">
                                                {isEditing ? (
                                                    <select
                                                        value={editForm.sizeId}
                                                        onChange={(e) => setEditForm({ ...editForm, sizeId: e.target.value })}
                                                        className="border rounded px-2 py-1"
                                                    >
                                                        <option value="">— size (ACTIVE) —</option>
                                                        {sizeList.map((s) => (
                                                            <option key={s.id} value={s.id}>
                                                                {s.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    r.size?.name || r.sizeId || "—"
                                                )}
                                            </td>

                                            <td className="p-2 border">
                                                {isEditing ? (
                                                    <input
                                                        type="number"
                                                        value={editForm.price}
                                                        onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                                                        className="border rounded px-2 py-1 w-28"
                                                    />
                                                ) : (
                                                    numberFmt(getPrice(r))
                                                )}
                                            </td>

                                            <td className="p-2 border">
                                                {isEditing ? (
                                                    <input
                                                        type="number"
                                                        value={editForm.stock}
                                                        onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                                                        className="border rounded px-2 py-1 w-24"
                                                    />
                                                ) : (
                                                    getQty(r)
                                                )}
                                            </td>

                                            <td className="p-2 border">
                                                <div className="flex justify-end gap-2">
                                                    {isEditing ? (
                                                        <>
                                                            <button onClick={onSaveEdit} className="px-2 py-1 border rounded">
                                                                Lưu
                                                            </button>
                                                            <button
                                                                onClick={onCancelEdit}
                                                                className="px-2 py-1 border rounded text-gray-600"
                                                            >
                                                                Hủy
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={() => onEditRow(r)}
                                                                className="px-2 py-1 border rounded"
                                                            >
                                                                Sửa
                                                            </button>
                                                            <button
                                                                onClick={() => onRemove(r.id)}
                                                                className="px-2 py-1 border rounded text-red-600"
                                                            >
                                                                Xóa
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {!rows.length && (
                                    <tr>
                                        <td colSpan={6} className="p-4 text-center text-gray-500">
                                            Chưa có biến thể
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
