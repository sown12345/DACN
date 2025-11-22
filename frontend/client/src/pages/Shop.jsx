import { useEffect, useState } from "react";
import httpClient from "../api/httpClient";
import { Link } from "react-router-dom";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // format giá: price & discount là Decimal bên BE nên có thể là string
  const formatPrice = (price, discount) => {
    const p = Number(price ?? 0);
    const d = Number(discount ?? 0);
    const final = d > 0 && d < p ? p - d : p;
    return final.toLocaleString("vi-VN") + "₫";
  };

  const getThumbnail = (product) => {
    // Ưu tiên thumbnail nếu sau này có, hiện tại dùng asset đầu tiên
    const firstAsset = product?.assets?.[0]?.asset;
    return firstAsset?.path || "";
  };

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const res = await httpClient.get("/client/products", {
          params: { page: 1, limit: 12 },
        });
        setProducts(res.data.items || []);
      } catch (err) {
        console.error(err);
        const msg =
          err?.response?.data?.message ||
          "Không tải được danh sách sản phẩm. Vui lòng thử lại.";
        setErrorMsg(msg);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  return (
    <div className="p-10">
      {/* giữ nguyên tiêu đề cũ */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold uppercase">sản phẩm</h1>
      </div>

      {/* thông báo lỗi */}
      {errorMsg && (
        <p className="text-center text-red-600 text-sm mb-4">{errorMsg}</p>
      )}

      {/* trạng thái loading */}
      {loading && (
        <p className="text-center text-sm text-gray-600">Đang tải sản phẩm...</p>
      )}

      {/* nếu không loading và không có sản phẩm */}
      {!loading && !errorMsg && products.length === 0 && (
        <p className="text-center text-sm text-gray-600">
          Hiện chưa có sản phẩm nào.
        </p>
      )}

      {/* danh sách sản phẩm – UI đơn giản, không phá layout tổng thể */}
      {!loading && products.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => {
            const img = getThumbnail(product);
            return (
              <div
                key={product.id}
                className="border rounded-lg overflow-hidden shadow-sm bg-white"
              >
                <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center overflow-hidden">
                  {img ? (
                    <img
                      src={img}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-gray-500">Không có ảnh</span>
                  )}
                </div>
                <div className="p-3">
                  <h2 className="text-sm font-semibold line-clamp-2 mb-2">
                    {product.name}
                  </h2>
                  <p className="text-sm font-bold text-[#8b5a1e]">
                    {formatPrice(product.price, product.discount)}
                  </p>

                  {/* Link sang trang chi tiết – tạm dùng slug */}
                  <div className="mt-3">
                    <Link
                      to={`/product/${product.slug}`}
                      className="inline-block text-xs px-3 py-1 border rounded-full text-[#8b5a1e] border-[#f5d7a1] hover:bg-[#fef3c7]"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
