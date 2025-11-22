import { useEffect, useMemo, useState } from "react";
import { X, Upload } from "lucide-react";
import { listCategories } from "../api/categories";
import { uploadAssets } from "../api/assets";
import { createProduct, updateProduct, attachCategory, attachAsset, getProduct, } from "../api/products";

const slugify = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

const buildCatPaths = (categories = []) => {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const labelOf = (c) => {
    if (!c) return "";
    const parent = c.parentId ? byId.get(c.parentId) : null;
    return parent ? `${parent.name} › ${c.name}` : c.name;
  };
  return categories
    .map((c) => ({ ...c, _label: labelOf(c) }))
    .sort((a, b) => a._label.localeCompare(b._label, "vi"));
};

export default function AddProduct(props) {
  const { onClose, onSaved, setActiveTab, setProducts, editingProduct } = props;

  const [form, setForm] = useState({
    name: "",
    slug: "",
    price: "",
    description: "",
    status: "ACTIVE",
    categoryId: "",
  });
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    (async () => {
      const cats = await listCategories();
      setCategories(cats);
    })();
  }, []);

  useEffect(() => {
    if (editingProduct) {
      const firstCatId =
        editingProduct.categories?.[0]?.category?.id ??
        editingProduct.categories?.[0]?.categoryId ??
        "";
      setForm((f) => ({
        ...f,
        name: editingProduct.name ?? "",
        slug: editingProduct.slug ?? "",
        price: editingProduct.price ?? "",
        description: editingProduct.description ?? "",
        status: editingProduct.status ?? "ACTIVE",
        categoryId: firstCatId ? String(firstCatId) : "",
      }));
    }
  }, [editingProduct]);

  const catPaths = useMemo(() => buildCatPaths(categories), [categories]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: name === "price" ? (value === "" ? "" : Number(value)) : value,
      ...(name === "name" && !editingProduct ? { slug: slugify(value) } : null),
    }));
  };

  const exit = () => {
    if (onClose) onClose();
    else if (setActiveTab) setActiveTab("products");
  };

  const afterSaved = async (savedId) => {
    // Cập nhật danh sách ngoài nếu AdminLayout có truyền vào
    if (setProducts) {
      try {
        const fresh = await getProduct(savedId);
        setProducts((prev = []) => {
          const has = prev.some((x) => x.id === fresh.id);
          return has ? prev.map((x) => (x.id === fresh.id ? fresh : x)) : [fresh, ...prev];
        });
      } catch { }
    }
    if (onSaved) onSaved();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: String(form.name || "").trim(),
        slug: form.slug || slugify(form.name),
        price: form.price === "" ? 0 : Number(form.price),
        description: String(form.description || "").trim(),
        status: form.status || "ACTIVE",
      };

      let saved;
      if (editingProduct?.id) saved = await updateProduct(editingProduct.id, payload);
      else saved = await createProduct(payload);

      // attach category nếu chọn
      if (form.categoryId) {
        try {
          await attachCategory(saved.id, Number(form.categoryId));
        } catch { }
      }

      // upload & gán asset
      if (selectedFiles.length) {
        setUploading(true);
        const assets = await uploadAssets(selectedFiles);
        for (const a of assets) {
          await attachAsset(saved.id, a.id);
        }
        setUploading(false);
      }

      await afterSaved(saved.id);
      exit();
    } catch (err) {
      alert(err?.response?.data?.message || err.message || "Lỗi lưu sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white w-full max-w-3xl rounded-lg shadow-lg max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-semibold">
            {editingProduct ? "Sửa sản phẩm" : "Thêm sản phẩm"}
          </h2>
          <button className="p-1 hover:bg-gray-100 rounded" onClick={exit}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto max-h-[75vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tên sản phẩm</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Slug</label>
              <input
                name="slug"
                value={form.slug}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                placeholder="tu-dong-neu-de-trong"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Giá</label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Trạng thái</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="DRAFT">DRAFT</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Mô tả</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2 min-h-[88px]"
              />
            </div>
          </div>

          {/* Danh mục: 1 select gộp “Cha › Con” */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Danh mục</label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">— Chọn danh mục —</option>
                {catPaths.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c._label}
                  </option>
                ))}
              </select>
            </div>

            {/* Upload ảnh (tuỳ chọn) */}
            <div>
              <label className="block text-sm font-medium mb-1">Ảnh (tùy chọn)</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  multiple
                  onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                />
                {selectedFiles.length > 0 && (
                  <span className="text-xs text-gray-600">
                    {selectedFiles.length} file(s)
                  </span>
                )}
              </div>
              {uploading && (
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                  <Upload size={14} /> Đang tải ảnh...
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 justify-end pt-2 border-t">
            <button type="button" onClick={exit} className="px-4 py-2 rounded border">
              Hủy
            </button>
            <button
              disabled={loading}
              className="px-4 py-2 rounded bg-[#c97c0c] text-white hover:bg-[#9b5c00] disabled:opacity-60"
            >
              {loading ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
