import React, { useEffect, useState } from "react";
import { PlusCircle, Pencil, Trash2, Images, Boxes } from "lucide-react";
import {
  listProducts,
  deleteProduct,
  getProduct,
  setThumbnail,
  clearThumbnail,
  attachAsset,
  detachAsset,
} from "../api/products";
import AddProduct from "../components/AddProduct";
import { uploadAssets } from "../api/assets";
import ProductVariants from "../components/ProductVariants";

function numberFmt(n) {
  try {
    return new Intl.NumberFormat("vi-VN").format(n ?? 0);
  } catch {
    return String(n);
  }
}

// === Helpers cho ảnh ===
function getAssetUrl(a) {
  return a?.url || a?.secure_url || a?.path || a?.fileUrl || a?.location || "";
}
function extractAssetsFromProduct(p) {
  const candidates = [p?.assets, p?.productAssets, p?.images, p?.assetsFlat];
  const out = [];
  for (const list of candidates) {
    if (!Array.isArray(list)) continue;
    for (const it of list) {
      const a = it?.asset ?? it;
      if (!a) continue;
      const url = getAssetUrl(a);
      if (!url) continue;
      out.push({ id: a.id, url, publicId: a.publicId || a.public_id || a.key || "" });
    }
  }
  const seen = new Set();
  const uniq = [];
  for (const x of out) {
    const key = x.id != null ? `id:${x.id}` : `url:${x.url}`;
    if (seen.has(key)) continue;
    seen.add(key);
    uniq.push(x);
  }
  return uniq;
}

export default function Products() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [activeAssets, setActiveAssets] = useState(null);
  const [activeVariants, setActiveVariants] = useState(null);

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const { items, meta } = await listProducts({ page, limit, q: q || undefined });
      setItems(items);
      setMeta(meta);
    } catch (e) {
      alert(e?.response?.data?.message || e.message || "Lỗi tải sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, limit]);

  const onDelete = async (id) => {
    if (!window.confirm("Xóa sản phẩm này?")) return;
    try {
      await deleteProduct(String(id));
      await fetchData(meta.page);
    } catch (e) {
      alert(e?.response?.data?.message || e.message || "Không thể xóa");
    }
  };

  const onEdit = async (id) => {
    const data = await getProduct(String(id));
    setEditing(data);
    setShowForm(true);
  };

  const refreshRow = async (id) => {
    const p = await getProduct(String(id));
    setItems((arr) => arr.map((x) => (String(x.id) === String(id) ? p : x)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm theo tên/slug..."
            className="border rounded px-3 py-2 w-64"
          />
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="border rounded px-2 py-2"
          >
            {[10, 20, 30, 50].map((n) => (
              <option key={n} value={n}>
                {n}/trang
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 bg-[#c97c0c] text-white px-3 py-2 rounded hover:bg-[#9b5c00]"
        >
          <PlusCircle size={18} /> Thêm sản phẩm
        </button>
      </div>

      <div className="overflow-auto border rounded">
        <table className="min-w-[800px] w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-2 border">ID</th>
              <th className="text-left p-2 border">Tên</th>
              <th className="text-left p-2 border">Giá</th>
              <th className="text-left p-2 border">Danh mục</th>
              <th className="text-left p-2 border">Ảnh</th>
              <th className="text-left p-2 border">Biến thể</th>
              <th className="text-right p-2 border">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="odd:bg-white even:bg-gray-50">
                <td className="p-2 border">{p.id}</td>
                <td className="p-2 border">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-gray-500">{p.slug}</div>
                </td>
                <td className="p-2 border">{numberFmt(p.price)} đ</td>
                <td className="p-2 border">
                  <div className="text-xs text-gray-700">
                    {(p.categories || [])
                      .map((pc) => pc.category?.name)
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </div>
                </td>
                <td className="p-2 border">
                  {(() => {
                    const fromList = extractAssetsFromProduct(p)[0]?.url || null;
                    const fallback =
                      p.thumbnail?.url ||
                      p.assetsFlat?.[0]?.url ||
                      (p.assets?.[0]?.asset?.url || p.assets?.[0]?.url) ||
                      null;
                    const src = fromList || fallback;
                    return src ? (
                      <img src={src} alt="" className="w-12 h-12 object-cover rounded" />
                    ) : (
                      <span className="text-gray-400">—</span>
                    );
                  })()}
                </td>
                <td className="p-2 border">
                  <span className="inline-block px-2 py-1 rounded bg-gray-100">
                    {(p.variants || []).length}
                  </span>
                </td>
                <td className="p-2 border">
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      className="px-2 py-1 rounded border"
                      onClick={() => setActiveAssets(p)}
                      title="Quản lý ảnh"
                    >
                      <Images size={16} />
                    </button>
                    <button
                      className="px-2 py-1 rounded border"
                      onClick={() => setActiveVariants(p)}
                      title="Biến thể"
                    >
                      <Boxes size={16} />
                    </button>
                    <button
                      className="px-2 py-1 rounded border"
                      onClick={() => onEdit(p.id)}
                      title="Sửa"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      className="px-2 py-1 rounded border text-red-600"
                      onClick={() => onDelete(p.id)}
                      title="Xóa"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-gray-500">
                  {loading ? "Đang tải..." : "Không có dữ liệu"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <div>Tổng: {meta.total}</div>
        <div className="flex items-center gap-1">
          {Array.from({ length: meta.pages || 1 }, (_, i) => i + 1).map((pg) => (
            <button
              key={pg}
              onClick={() => fetchData(pg)}
              className={
                "px-2 py-1 rounded border " +
                (pg === meta.page ? "bg-gray-200" : "bg-white")
              }
            >
              {pg}
            </button>
          ))}
        </div>
      </div>

      {showForm && (
        <AddProduct
          editingProduct={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => fetchData(meta.page)}
        />
      )}

      {/* Modal Ảnh */}
      {activeAssets && (
        <AssetsModal
          product={activeAssets}
          onClose={() => setActiveAssets(null)}
          onChanged={() => refreshRow(activeAssets.id)}
        />
      )}

      {/* Modal Biến thể */}
      {activeVariants && (
        <ProductVariants
          product={activeVariants}
          onClose={() => setActiveVariants(null)}
          onChanged={() => refreshRow(activeVariants.id)}
        />
      )}
    </div>
  );
}

// ================= Assets Modal =================
function AssetsModal({ product, onClose, onChanged }) {
  const [files, setFiles] = useState([]);
  const [working, setWorking] = useState(false);      // upload
  const [thumbing, setThumbing] = useState(null);     // assetId đang set thumb
  const [clearing, setClearing] = useState(false);    // đang xóa thumbnail
  const [toast, setToast] = useState(null);           // { type:'success'|'error', text }
  const [current, setCurrent] = useState(product);

  const notify = (text, type = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 2200);
  };

  const getUrl = (a) =>
    a?.url || a?.secure_url || a?.path || a?.fileUrl || a?.location || "";

  const isThumb = (a) => {
    const t = current?.thumbnail;
    if (!t) return false;
    return (
      (t.id != null && a.id != null && String(t.id) === String(a.id)) ||
      (!!t.url && !!a.url && t.url === a.url) ||
      (!!t.publicId && !!a.publicId && t.publicId === a.publicId)
    );
  };

  useEffect(() => {
    (async () => {
      setCurrent(await getProduct(String(product.id)));
    })();
  }, [product.id]);

  const onUpload = async () => {
    if (!files.length) return;
    setWorking(true);
    try {
      const assets = await uploadAssets(files);
      for (const a of assets) {
        await attachAsset(String(product.id), String(a.id));
      }
      await onRefresh();
      setFiles([]);
      notify("Đã tải lên & gán ảnh.", "success");
    } catch (e) {
      notify(e?.response?.data?.message || "Upload thất bại", "error");
    } finally {
      setWorking(false);
    }
  };

  const onSetThumb = async (assetId) => {
    setThumbing(assetId);
    try {
      await setThumbnail(String(product.id), String(assetId));
      await onRefresh();
      notify("Đặt thumbnail thành công.", "success");
    } catch (e) {
      notify(e?.response?.data?.message || "Đặt thumbnail thất bại", "error");
    } finally {
      setThumbing(null);
    }
  };

  const onClearThumb = async () => {
    setClearing(true);
    try {
      await clearThumbnail(String(product.id));
      await onRefresh();
      notify("Đã xóa thumbnail.", "success");
    } catch (e) {
      notify(e?.response?.data?.message || "Xóa thumbnail thất bại", "error");
    } finally {
      setClearing(false);
    }
  };

  const onRefresh = async () => {
    const p = await getProduct(String(product.id));
    setCurrent(p);
    onChanged?.();
  };

  // Gom ảnh
  const candidates = [current?.assets, current?.productAssets, current?.images, current?.assetsFlat];
  const imgs = [];
  for (const list of candidates) {
    if (!Array.isArray(list)) continue;
    for (const it of list) {
      const a = it?.asset ?? it;
      if (!a) continue;
      const url = getUrl(a);
      if (!url) continue;
      imgs.push({ id: a.id, url, publicId: a.publicId || a.public_id || a.key || "" });
    }
  }
  const seen = new Set();
  const uniqImgs = imgs.filter((x) => {
    const key = x.id != null ? `id:${x.id}` : `url:${x.url}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      {/* Toast */}
      {toast && (
        <div
          className={
            "fixed top-3 right-3 z-[60] rounded px-3 py-2 shadow text-white " +
            (toast.type === "success" ? "bg-green-600" : "bg-red-600")
          }
        >
          {toast.text}
        </div>
      )}

      <div className="bg-white w-full max-w-3xl rounded-lg shadow-lg max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-semibold">Ảnh sản phẩm: {current?.name}</h2>
          <button onClick={onClose} className="px-3 py-1 border rounded">
            Đóng
          </button>
        </div>
        <div className="p-4 space-y-4 overflow-auto max-h-[75vh]">
          <div className="flex items-center gap-2">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
            <button
              disabled={working}
              onClick={onUpload}
              className="px-3 py-2 rounded bg-[#c97c0c] text-white disabled:opacity-60"
            >
              {working ? "Đang tải..." : "Tải lên & gán"}
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {uniqImgs.map((a) => {
              const _isThumb = isThumb(a);
              return (
                <div
                  key={a.id ?? a.url}
                  className={
                    "border rounded p-2 flex flex-col items-center gap-2 " +
                    (_isThumb ? "ring-2 ring-amber-500" : "")
                  }
                >
                  <img src={a.url} alt="" className="w-28 h-28 object-cover rounded" />
                  <div className="flex items-center gap-2 w-full">
                    {a.publicId && (
                      <div className="text-xs text-gray-600 truncate">{a.publicId}</div>
                    )}
                    {_isThumb && (
                      <span className="ml-auto text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                        Thumbnail
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {a.id != null && (
                      <>
                        <button
                          className="px-2 py-1 rounded border disabled:opacity-60"
                          disabled={thumbing === a.id}
                          onClick={() => onSetThumb(a.id)}
                        >
                          {thumbing === a.id ? "Đang đặt..." : "Đặt làm thumb"}
                        </button>
                        <button
                          className="px-2 py-1 rounded border"
                          onClick={() =>
                            detachAsset(String(product.id), String(a.id))
                              .then(() => {
                                onRefresh();
                                notify("Đã gỡ ảnh khỏi sản phẩm.", "success");
                              })
                              .catch((e) =>
                                notify(e?.response?.data?.message || "Gỡ thất bại", "error")
                              )
                          }
                        >
                          Gỡ
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            {!uniqImgs.length && (
              <div className="col-span-full text-center text-gray-500">Chưa có ảnh</div>
            )}
          </div>

          <div>
            <button
              className="text-sm underline disabled:opacity-60"
              disabled={clearing}
              onClick={onClearThumb}
            >
              {clearing ? "Đang xóa..." : "Xóa thumbnail"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
