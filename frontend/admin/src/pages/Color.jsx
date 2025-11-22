import React, { useEffect, useState } from "react";
import { PlusCircle, Trash2, Pencil } from "lucide-react";
import { listColors, createColor, updateColor, deleteColor } from "../api/colors.js";
import ColorForm from "../components/ColorForm";

const toCssColor = (val) => {
  if (!val) return null;
  let s = String(val).trim();
  if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(s)) return s;
  if (/^rgb\(/i.test(s) || /^hsl\(/i.test(s) || /^[a-z]+$/i.test(s)) return s;
  if (/^[0-9A-Fa-f]{3}$/.test(s) || /^[0-9A-Fa-f]{6}$/.test(s)) return `#${s}`;
  return null;
};
const INVALID_BG = "repeating-linear-gradient(45deg,#eee 0,#eee 10px,#ddd 10px,#ddd 20px)";

// map boolean/enum -> enum string để hiển thị badge
const normalizeStatus = (s) => {
  if (s === true) return "ACTIVE";
  if (s === false) return "INACTIVE";
  if (typeof s === "string") return s.toUpperCase();
  return "DRAFT";
};

const StatusBadge = ({ status }) => {
  const s = normalizeStatus(status);
  const cls =
    s === "ACTIVE"
      ? "text-green-700 bg-green-100"
      : s === "INACTIVE"
        ? "text-gray-700 bg-gray-100"
        : s === "ARCHIVED"
          ? "text-red-700 bg-red-100"
          : "text-amber-700 bg-amber-100"; // DRAFT/khác
  return <span className={`${cls} px-2 py-1 rounded text-xs`}>{s}</span>;
};

export default function Color() {
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchColors = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await listColors({ page: 1, limit: 200 });
      const items = (data.items || data.data || data.result || data || []).map((x) => ({
        ...x,
        _css: toCssColor(x.code),
      }));
      setColors(items);
    } catch (e) {
      setErr(e?.response?.data?.message || e?.message || "Không tải được danh sách màu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColors();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (row) => {
    setEditing(row);
    setModalOpen(true);
  };

  const onCreate = async (payload) => {
    await createColor(payload);
    await fetchColors();
  };

  const onUpdate = async (payload) => {
    await updateColor(editing.id, payload);
    await fetchColors();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa màu này?")) return;
    setErr("");
    try {
      await deleteColor(id);
      setColors((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      setErr(e?.response?.data?.message || e?.message || "Xóa màu thất bại");
    }
  };

  return (
    <div className="bg-[#F7D9A7] min-h-screen p-4 sm:p-6">
      <h2 className="text-2xl font-bold text-center text-[#4b3b27] mb-6">
        Quản lý màu sắc
      </h2>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-[#4b3b27]">Danh sách màu</h3>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-[#c97c0c] text-white px-4 py-2 rounded hover:bg-[#9b5c00]"
          >
            <PlusCircle size={18} /> Thêm màu
          </button>
        </div>

        {err && <p className="mb-3 text-sm text-red-600">{err}</p>}

        {loading ? (
          <p className="text-center text-gray-500 py-6 italic">Đang tải…</p>
        ) : colors.length === 0 ? (
          <p className="text-center text-gray-500 py-6 italic">Chưa có màu nào</p>
        ) : (
          <table className="w-full border border-gray-300 text-left text-sm mx-auto">
            <thead className="bg-[#f8e4b7]">
              <tr>
                <th className="p-2 border">Mã màu</th>
                <th className="p-2 border">Tên màu</th>
                <th className="p-2 border">Slug</th>
                {/* === THÊM (2): cột Trạng thái === */}
                <th className="p-2 border">Trạng thái</th>
                {/* === HẾT THÊM (2) === */}
                <th className="p-2 border text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {colors.map((c) => (
                <tr key={c.id} className="hover:bg-gray-100">
                  <td className="p-3 border">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full border"
                        style={{ background: c._css || INVALID_BG }}
                      />
                      <span className="text-gray-700">{c.code}</span>
                    </div>
                  </td>
                  <td className="p-3 border">{c.name}</td>
                  <td className="p-3 border">{c.slug}</td>
                  {/* === THÊM (3): hiển thị badge trạng thái === */}
                  <td className="p-3 border">
                    <StatusBadge status={c.status} />
                  </td>
                  {/* === HẾT THÊM (3) === */}
                  <td className="p-3 border text-center">
                    <div className="inline-flex items-center gap-3">
                      <button
                        onClick={() => openEdit(c)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Sửa"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Xóa"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal form (đã có sẵn component ColorForm) */}
      <ColorForm
        open={modalOpen}
        initial={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={editing ? onUpdate : onCreate}
      />
    </div>
  );
}
