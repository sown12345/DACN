import React, { useEffect, useMemo, useState, useCallback } from "react";
import { PlusCircle, Trash2, RefreshCcw, Pencil, Search } from "lucide-react";
import { listSizes, createSize, updateSize, deleteSize } from "../api/sizes";

const slugify = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

const sameId = (a, b) => String(a) === String(b); // so sánh id an toàn

export default function Size() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // form thêm mới
  const [newName, setNewName] = useState("");
  const [newStatus, setNewStatus] = useState("ACTIVE"); // enum Status trên BE

  // tìm kiếm
  const [q, setQ] = useState("");
  const [pendingQ, setPendingQ] = useState("");

  // edit inline
  const [editing, setEditing] = useState(null); // { id, name, status }

  // sort theo tên (BE không có position cho Size)
  const sorted = useMemo(() => {
    const copy = [...items];
    copy.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    return copy;
  }, [items]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await listSizes(q ? { q } : undefined);
      // Chuẩn hóa dữ liệu trả về
      const list = Array.isArray(data) ? data : (data?.items || []);
      setItems(list);
    } catch (e) {
      setErr(e?.response?.data?.message || e?.message || "Không tải được kích thước");
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Kiểm tra trùng slug toàn cục
  const isDup = useCallback(
    (name) => {
      const s = slugify(name);
      return items.some((x) => x.slug === s);
    },
    [items]
  );

  // Thêm mới (optimistic)
  const handleAdd = async () => {
    const name = newName.trim();
    if (!name) return alert("Vui lòng nhập tên kích thước!");
    if (isDup(name)) return alert("Tên/slug kích thước đã tồn tại!");

    const slug = slugify(name);
    const optimistic = {
      id: -Date.now(), // id tạm để hiển thị ngay
      name,
      slug,
      status: newStatus || "ACTIVE",
    };

    setItems((prev) => [...prev, optimistic]);
    setNewName("");

    try {
      const created = await createSize({
        name,
        slug,
        status: optimistic.status,
      });
      // thay item tạm bằng item thật (dùng sameId)
      setItems((prev) => prev.map((x) => (sameId(x.id, optimistic.id) ? created : x)));
    } catch (e) {
      setItems((prev) => prev.filter((x) => !sameId(x.id, optimistic.id)));
      alert(e?.response?.data?.message || e?.message || "Tạo kích thước thất bại");
    }
  };

  // Sửa
  const startEdit = (row) =>
    setEditing({ id: row.id, name: row.name, status: row.status || "ACTIVE" });
  const cancelEdit = () => setEditing(null);

  const saveEdit = async () => {
    const name = editing?.name?.trim();
    if (!name) return alert("Tên không được để trống");

    const s = slugify(name);
    if (items.some((x) => x.slug === s && !sameId(x.id, editing.id))) {
      return alert("Slug đã tồn tại, vui lòng chọn tên khác");
    }

    try {
      const updated = await updateSize(editing.id, {
        name,
        slug: s,
        status: editing.status,
      });
      setItems((prev) => prev.map((x) => (sameId(x.id, updated.id) ? updated : x)));
      setEditing(null);
    } catch (e) {
      alert(e?.response?.data?.message || e?.message || "Cập nhật thất bại");
    }
  };

  // Xoá
  const handleDelete = async (id) => {
    if (!window.confirm("Xoá kích thước này?")) return;
    try {
      await deleteSize(id);
      setItems((prev) => prev.filter((x) => !sameId(x.id, id)));
    } catch (e) {
      alert(e?.response?.data?.message || e?.message || "Xoá thất bại");
    }
  };

  // Tìm kiếm
  const applySearch = () => setQ(pendingQ.trim());
  const clearSearch = () => {
    setPendingQ("");
    if (q) setQ("");
  };

  return (
    <div className="w-full h-full">
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <h2 className="text-2xl font-bold text-[#4b3b27]">Quản lý kích thước</h2>

        <div className="flex items-center gap-2">
          <div className="flex items-center border rounded px-2 py-1 bg-white">
            <Search size={16} className="mr-1" />
            <input
              className="outline-none text-sm"
              placeholder="Tìm theo tên/slug…"
              value={pendingQ}
              onChange={(e) => setPendingQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applySearch()}
            />
          </div>
          <button
            onClick={applySearch}
            className="px-3 py-2 text-sm rounded bg-gray-200 hover:bg-gray-300"
          >
            Tìm
          </button>
          <button
            onClick={clearSearch}
            className="px-3 py-2 text-sm rounded bg-gray-200 hover:bg-gray-300"
          >
            Xoá lọc
          </button>

          <button
            onClick={fetchAll}
            className="flex items-center gap-1 bg-[#8b5a1e] text-white px-3 py-2 rounded hover:bg-[#a76d2b]"
          >
            <RefreshCcw size={16} /> Tải lại
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
        {/* Thêm mới */}
        <div className="flex gap-2 flex-wrap">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder='Nhập kích thước (VD: "S", "M", "L", "EU-42")…'
            className="border rounded px-3 py-2 grow"
          />
          <select
            className="border rounded px-3 py-2"
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            title="Trạng thái"
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="ARCHIVED">ARCHIVED</option>
            <option value="DRAFT">DRAFT</option>
          </select>
          <button
            onClick={handleAdd}
            className="flex items-center gap-1 bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700"
          >
            <PlusCircle size={18} /> Thêm
          </button>
        </div>

        {err && <p className="text-sm text-red-600">{err}</p>}

        {/* Bảng danh sách */}
        <div className="overflow-auto">
          <table className="min-w-full border rounded">
            <thead className="bg-gray-50">
              <tr className="text-left">
                <th className="px-3 py-2 border-b w-20">ID</th>
                <th className="px-3 py-2 border-b">Tên</th>
                <th className="px-3 py-2 border-b">Slug</th>
                <th className="px-3 py-2 border-b w-36">Trạng thái</th>
                <th className="px-3 py-2 border-b w-44">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-3 py-4 text-gray-500 italic">
                    Đang tải…
                  </td>
                </tr>
              ) : sorted.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-3 py-4 text-gray-500 italic">
                    Chưa có kích thước nào
                  </td>
                </tr>
              ) : (
                sorted.map((row) => (
                  <tr key={row.id} className="border-t">
                    <td className="px-3 py-2">#{row.id}</td>
                    <td className="px-3 py-2">
                      {editing?.id && sameId(editing.id, row.id) ? (
                        <input
                          className="border rounded px-2 py-1 text-sm w-full"
                          value={editing.name}
                          onChange={(e) =>
                            setEditing((s) => ({ ...s, name: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit();
                            if (e.key === "Escape") cancelEdit();
                          }}
                          autoFocus
                        />
                      ) : (
                        <span className="font-medium">{row.name}</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-gray-600">{row.slug}</td>
                    <td className="px-3 py-2">
                      {editing?.id && sameId(editing.id, row.id) ? (
                        <select
                          className="border rounded px-2 py-1 text-sm"
                          value={editing.status}
                          onChange={(e) =>
                            setEditing((s) => ({ ...s, status: e.target.value }))
                          }
                        >
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="INACTIVE">INACTIVE</option>
                          <option value="ARCHIVED">ARCHIVED</option>
                          <option value="DRAFT">DRAFT</option>
                        </select>
                      ) : (
                        <span
                          className={
                            row.status === "ACTIVE"
                              ? "px-2 py-1 text-xs rounded bg-green-100 text-green-700"
                              : row.status === "INACTIVE"
                                ? "px-2 py-1 text-xs rounded bg-yellow-100 text-yellow-700"
                                : row.status === "DRAFT"
                                  ? "px-2 py-1 text-xs rounded bg-blue-100 text-blue-700"
                                  : "px-2 py-1 text-xs rounded bg-gray-100 text-gray-700"
                          }
                        >
                          {row.status || "ACTIVE"}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {editing?.id && sameId(editing.id, row.id) ? (
                        <div className="flex gap-2">
                          <button
                            onClick={saveEdit}
                            className="text-white bg-green-600 hover:bg-green-700 px-2 py-1 rounded text-xs"
                          >
                            Lưu
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="text-gray-700 bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded text-xs"
                          >
                            Huỷ
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEdit(row)}
                            className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-blue-600 text-white hover:bg-blue-700"
                          >
                            <Pencil size={14} /> Sửa
                          </button>
                          <button
                            onClick={() => handleDelete(row.id)}
                            className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-red-600 text-white hover:bg-red-700"
                          >
                            <Trash2 size={14} /> Xoá
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
