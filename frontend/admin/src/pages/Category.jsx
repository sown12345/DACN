// src/pages/Category.jsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { PlusCircle, Trash2, RefreshCcw, Pencil } from "lucide-react";
import { adminApi } from "../utils/api"; // dùng sẵn instance axios của bạn

// --- Helpers ---
const slugify = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

const normalize = (x) => ({
  ...x,
  id: typeof x.id === "string" ? Number(x.id) : x.id,
  parentId:
    x.parentId === null || x.parentId === undefined
      ? null
      : typeof x.parentId === "string"
        ? Number(x.parentId)
        : x.parentId,
  position: x.position ?? null,
});

// Build a tree from flat list
function buildTree(items) {
  const map = new Map();
  items.forEach((c) => map.set(Number(c.id), { ...c, children: [] }));
  const roots = [];
  items.forEach((c) => {
    const pid = c.parentId ? Number(c.parentId) : null;
    const node = map.get(Number(c.id));
    if (pid && map.has(pid)) map.get(pid).children.push(node);
    else roots.push(node);
  });
  const sortFn = (a, b) => {
    const pa = a.position ?? 0;
    const pb = b.position ?? 0;
    if (pa !== pb) return pa - pb;
    return String(a.name).localeCompare(String(b.name));
  };
  const walkSort = (nodes) => {
    nodes.sort(sortFn);
    nodes.forEach((n) => n.children && walkSort(n.children));
  };
  walkSort(roots);
  return roots;
}

// Flatten tree -> options for <select> (hiển thị đầy đủ các cấp)
function flattenTreeForSelect(nodes, depth = 0, out = []) {
  nodes.forEach((n) => {
    out.push({ id: n.id, label: `${"— ".repeat(depth)}${n.name}`, depth });
    if (n.children?.length) flattenTreeForSelect(n.children, depth + 1, out);
  });
  return out;
}

// --- API ngay trong file ---
async function apiListCategories(params = {}) {
  const { data } = await adminApi.get("/categories", { params });
  const arr = Array.isArray(data) ? data : data.items || [];
  return arr.map(normalize);
}

async function apiCreateCategory(payload) {
  const { data } = await adminApi.post("/categories", payload);
  return normalize(data);
}

async function apiUpdateCategory(id, payload) {
  const { data } = await adminApi.put(`/categories/${id}`, payload);
  return normalize(data);
}

async function apiDeleteCategory(id) {
  await adminApi.delete(`/categories/${id}`);
}

export default function Category() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // forms
  const [newParent, setNewParent] = useState("");
  const [newChild, setNewChild] = useState({ name: "", parentId: "" });
  const [editing, setEditing] = useState(null); // {id, name}

  const tree = useMemo(() => buildTree(items), [items]);
  const options = useMemo(() => flattenTreeForSelect(tree), [tree]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await apiListCategories();
      setItems(data);
    } catch (e) {
      setErr(e?.response?.data?.message || e?.message || "Không tải được danh mục");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // --- tính vị trí kế tiếp ở cùng parent ---
  const nextPosition = useCallback(
    (parentId) => {
      const pid = parentId ? Number(parentId) : null;
      const siblings = items.filter(
        (x) => (x.parentId ?? null) === (pid ?? null)
      );
      const maxPos = Math.max(-1, ...siblings.map((s) => s.position ?? -1));
      return maxPos + 1;
    },
    [items]
  );

  // --- kiểm tra trùng slug trong cùng 1 parent ---
  const isDupInSameParent = useCallback(
    (name, parentId) => {
      const s = slugify(name);
      const pid = parentId ? Number(parentId) : null;
      return items.some(
        (x) => (x.parentId ?? null) === (pid ?? null) && x.slug === s
      );
    },
    [items]
  );

  // --- Add Parent (optimistic) ---
  const handleAddParent = async () => {
    const name = newParent.trim();
    if (!name) return alert("Vui lòng nhập tên danh mục cha!");
    if (isDupInSameParent(name, null)) {
      return alert("Tên danh mục cha đã tồn tại!");
    }

    const slug = slugify(name);
    const optimistic = {
      id: -Date.now(),
      name,
      slug,
      parentId: null,
      position: nextPosition(null),
    };

    setItems((prev) => [...prev, optimistic]);
    setNewParent("");

    try {
      const created = await apiCreateCategory({
        name,
        slug,
        position: optimistic.position,
      });
      setItems((prev) => prev.map((x) => (x.id === optimistic.id ? created : x)));
    } catch (e) {
      setItems((prev) => prev.filter((x) => x.id !== optimistic.id));
      alert(e?.response?.data?.message || e?.message || "Tạo danh mục thất bại");
    }
  };

  // --- Add Child (optimistic + chọn cha theo cây đầy đủ) ---
  const handleAddChild = async () => {
    const name = newChild.name.trim();
    const parentId = Number(newChild.parentId || 0);
    if (!name || !parentId)
      return alert("Vui lòng nhập tên và chọn danh mục cha!");

    if (isDupInSameParent(name, parentId)) {
      return alert("Tên danh mục đã tồn tại trong cùng cấp!");
    }

    const slug = slugify(name);
    const optimistic = {
      id: -(Date.now() + 1), // id tạm < 0
      name,
      slug,
      parentId,
      position: nextPosition(parentId),
    };

    // Optimistic add
    setItems((prev) => [...prev, optimistic]);
    setNewChild({ name: "", parentId: "" });

    try {
      const created = await apiCreateCategory({
        name,
        slug,
        parentId,
        position: optimistic.position,
      });
      setItems((prev) => prev.map((x) => (x.id === optimistic.id ? created : x)));
    } catch (e) {
      // Revert nếu fail
      setItems((prev) => prev.filter((x) => x.id !== optimistic.id));
      alert(e?.response?.data?.message || e?.message || "Tạo danh mục con thất bại");
    }
  };

  // --- Edit / Save ---
  const startEdit = (cat) => setEditing({ id: cat.id, name: cat.name });
  const cancelEdit = () => setEditing(null);

  const saveEdit = async () => {
    if (!editing?.name?.trim()) return alert("Tên không được để trống");
    try {
      const payload = {
        name: editing.name.trim(),
        slug: slugify(editing.name),
      };
      const updated = await apiUpdateCategory(editing.id, payload);
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      setEditing(null);
    } catch (e) {
      alert(e?.response?.data?.message || e?.message || "Cập nhật thất bại");
    }
  };

  // --- Delete (đơn giản: refetch lại để đồng bộ cây) ---
  const handleDelete = async (id) => {
    if (!window.confirm("Xoá danh mục này? Các danh mục con sẽ được bỏ liên kết (set null)."))
      return;
    try {
      await apiDeleteCategory(id);
      await fetchAll();
    } catch (e) {
      alert(e?.response?.data?.message || e?.message || "Xoá danh mục thất bại");
    }
  };

  // --- UI ---
  const renderNode = (node, depth = 0) => (
    <li key={node.id} className="border-b last:border-b-0">
      <div
        className="flex items-center justify-between py-2 pl-2 pr-1"
        style={{ paddingLeft: 8 + depth * 16 }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs text-gray-500 shrink-0">#{node.id}</span>
          {editing?.id === node.id ? (
            <input
              className="border rounded px-2 py-1 text-sm w-full"
              value={editing.name}
              onChange={(e) => setEditing((s) => ({ ...s, name: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveEdit();
                if (e.key === "Escape") cancelEdit();
              }}
              autoFocus
            />
          ) : (
            <span className="font-medium truncate">{node.name}</span>
          )}
          {node.slug && (
            <span className="text-xs text-gray-400 shrink-0">({node.slug})</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {editing?.id === node.id ? (
            <>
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
            </>
          ) : (
            <>
              <button
                onClick={() => startEdit(node)}
                className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-blue-600 text-white hover:bg-blue-700"
              >
                <Pencil size={14} /> Sửa
              </button>
              <button
                onClick={() => handleDelete(node.id)}
                className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-red-600 text-white hover:bg-red-700"
              >
                <Trash2 size={14} /> Xoá
              </button>
            </>
          )}
        </div>
      </div>
      {node.children?.length > 0 && (
        <ul className="ml-2">
          {node.children.map((ch) => renderNode(ch, depth + 1))}
        </ul>
      )}
    </li>
  );

  return (
    <div className="w-full h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-[#4b3b27]">Quản lý danh mục</h2>
        <button
          onClick={fetchAll}
          className="flex items-center gap-1 bg-[#8b5a1e] text-white px-3 py-2 rounded hover:bg-[#a76d2b]"
        >
          <RefreshCcw size={16} /> Tải lại
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* CỘT TRÁI: thêm cha + thêm con */}
        <div>
          <div className="mb-6">
            <h3 className="font-semibold mb-2">Thêm danh mục cha</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newParent}
                onChange={(e) => setNewParent(e.target.value)}
                placeholder="Nhập tên danh mục cha..."
                className="border rounded px-3 py-2 w-full"
              />
              <button
                onClick={handleAddParent}
                className="flex items-center gap-1 bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700"
              >
                <PlusCircle size={18} /> Thêm
              </button>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold mb-2">Thêm danh mục con</h3>
            <div className="flex flex-col gap-2">
              <select
                className="border rounded px-3 py-2"
                value={newChild.parentId}
                onChange={(e) => setNewChild({ ...newChild, parentId: e.target.value })}
              >
                <option value="">-- Chọn danh mục cha --</option>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newChild.name}
                  onChange={(e) => setNewChild({ ...newChild, name: e.target.value })}
                  placeholder="Nhập tên danh mục con..."
                  className="border rounded px-3 py-2 w-full"
                />
                <button
                  onClick={handleAddChild}
                  className="flex items-center gap-1 bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700"
                >
                  <PlusCircle size={18} /> Thêm
                </button>
              </div>
            </div>
          </div>

          {err && <p className="text-sm text-red-600">{err}</p>}
        </div>

        {/* CỘT PHẢI: danh sách dạng cây */}
        <div className="min-h-[200px]">
          <h3 className="font-semibold mb-2">Cấu trúc danh mục</h3>
          {loading ? (
            <p className="text-gray-500 italic">Đang tải…</p>
          ) : tree.length === 0 ? (
            <p className="text-gray-500 italic">Chưa có danh mục nào</p>
          ) : (
            <ul className="rounded border divide-y">{tree.map((n) => renderNode(n, 0))}</ul>
          )}
        </div>
      </div>
    </div>
  );
}
