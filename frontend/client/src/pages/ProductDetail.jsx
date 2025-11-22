import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import httpClient from "../api/httpClient";

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState("");
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [adding, setAdding] = useState(false);

  // ===== Helpers =====
  const formatPrice = (price, discount) => {
    const p = Number(price ?? 0);
    const d = Number(discount ?? 0);
    const final = d > 0 && d < p ? p - d : p;
    return final.toLocaleString("vi-VN") + "₫";
  };

  const getImages = (prod) => {
    if (!prod) return [];
    return (prod.assets || [])
      .map((pa) => pa.asset?.path)
      .filter(Boolean);
  };

  const getColors = (prod) => {
    if (!prod) return [];
    const map = new Map();
    (prod.variants || []).forEach((v) => {
      if (v.color && !map.has(v.color.id)) {
        map.set(v.color.id, v.color);
      }
    });
    return Array.from(map.values());
  };

  // colorId = null -> trả toàn bộ size; có colorId -> chỉ size của màu đó
  const getSizes = (prod, colorId = null) => {
    if (!prod) return [];
    const map = new Map();

    (prod.variants || []).forEach((v) => {
      if (colorId && v.color?.id !== colorId) return;
      if (v.size && !map.has(v.size.id)) {
        map.set(v.size.id, v.size);
      }
    });

    return Array.from(map.values());
  };

  const findVariantForSelection = () => {
    if (!product) return null;
    const variants = product.variants || [];

    return variants.find((v) => {
      const matchColor = selectedColor ? v.color?.id === selectedColor.id : true;
      const matchSize = selectedSize ? v.size?.id === selectedSize.id : true;
      return matchColor && matchSize;
    });
  };

  // ===== Fetch product from backend =====
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const res = await httpClient.get(`/client/products/${slug}`);
        const data = res.data;
        if (!data) {
          setErrorMsg("Sản phẩm không tồn tại.");
          return;
        }
        setProduct(data);

        const imgs = getImages(data);
        if (imgs.length > 0) setMainImage(imgs[0]);
      } catch (err) {
        console.error(err);
        const msg =
          err?.response?.data?.message ||
          "Không tải được thông tin sản phẩm. Vui lòng thử lại.";
        setErrorMsg(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  // ===== Thêm vào giỏ hàng (API thật) =====
  const handleAddToCart = async () => {
    if (!product) return;

    // Nếu có nhiều màu / size thì bắt user chọn cho chắc
    const colors = getColors(product);
    const sizesAll = getSizes(product, null);

    if (colors.length > 0 && !selectedColor) {
      alert("Vui lòng chọn màu trước khi thêm vào giỏ hàng.");
      return;
    }
    if (sizesAll.length > 0 && !selectedSize) {
      alert("Vui lòng chọn kích thước trước khi thêm vào giỏ hàng.");
      return;
    }

    const variant = findVariantForSelection();
    if (!variant) {
      alert("Không tìm thấy biến thể phù hợp với màu / kích thước đã chọn.");
      return;
    }

    const productItemId = variant.id;
    const qty = Math.max(1, Number(quantity) || 1);

    try {
      setAdding(true);
      await httpClient.post("/client/cart-items", {
        productItemId,
        quantity: qty,
      });

      if (window.confirm("Đã thêm vào giỏ. Bạn có muốn xem giỏ hàng không?")) {
        navigate("/cart");
      }
    } catch (err) {
      console.error(err);
      const status = err?.response?.status;
      if (status === 401) {
        alert("Vui lòng đăng nhập trước khi thêm vào giỏ hàng.");
        navigate("/login");
      } else {
        alert(
          err?.response?.data?.message ||
          "Không thể thêm vào giỏ hàng. Vui lòng thử lại."
        );
      }
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FFF8E7]">
        <p className="text-sm text-[#8b5a1e]">Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#FFF8E7] px-4">
        <p className="text-sm text-red-600 mb-3">{errorMsg}</p>
        <button
          onClick={() => navigate("/shop")}
          className="px-4 py-2 bg-[#8b5a1e] text-white rounded text-sm hover:bg-[#a76d2b]"
        >
          Quay lại cửa hàng
        </button>
      </div>
    );
  }

  if (!product) return null;

  const images = getImages(product);
  const colors = getColors(product);
  const sizes = getSizes(product, selectedColor?.id || null);

  return (
    <div className="min-h-screen bg-[#FFF8E7] py-10 px-4">
      <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-lg p-6 md:p-10 border border-yellow-200">
        {/* Breadcrumb + nút quay lại */}
        <div className="flex items-center justify-between mb-4 text-xs text-[#8b5a1e]">
          <div>
            <button
              onClick={() => navigate("/")}
              className="hover:underline mr-1"
            >
              Trang chủ
            </button>
            /
            <button
              onClick={() => navigate("/shop")}
              className="hover:underline mx-1"
            >
              Sản phẩm
            </button>
            / <span className="font-semibold">{product.name}</span>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="px-3 py-1 bg-yellow-100 text-[#8b5a1e] rounded-full hover:bg-yellow-200"
          >
            Quay lại
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
          {/* Cột trái: ảnh chính + thumbnail */}
          <div>
            <div className="w-full h-[360px] md:h-[420px] bg-yellow-100 rounded-3xl flex items-center justify-center overflow-hidden border border-yellow-200 shadow-inner">
              {mainImage ? (
                <img
                  src={mainImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-[#8b5a1e]">
                  Chưa có hình ảnh sản phẩm
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 mt-4 justify-center md:justify-start">
                {images.slice(0, 4).map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setMainImage(img)}
                    className={`w-16 h-16 rounded-2xl overflow-hidden border-2 transition-all duration-200 ${mainImage === img
                        ? "border-[#d4a017] scale-105 ring-2 ring-[#fcd34d]"
                        : "border-yellow-200 hover:border-[#fbbf24]"
                      }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name}-${index}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cột phải: thông tin sản phẩm */}
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl md:text-3xl font-bold text-[#4b3b27]">
              {product.name}
            </h2>

            {product.descriptionShort && (
              <p className="text-sm text-[#6b4e1c] leading-relaxed">
                {product.descriptionShort}
              </p>
            )}

            {/* Giá */}
            <div className="flex items-center gap-3 mt-2">
              <span className="text-2xl font-extrabold text-[#d97706]">
                {formatPrice(product.price, product.discount)}
              </span>
              {product.discount && Number(product.discount) > 0 && (
                <span className="text-sm line-through text-gray-400">
                  {Number(product.price ?? 0).toLocaleString("vi-VN")}₫
                </span>
              )}
            </div>

            {/* Màu sắc */}
            {colors.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold text-[#4b3b27] mb-2">
                  Màu sắc
                  {selectedColor && (
                    <span className="ml-2 font-normal text-xs text-[#6b4e1c]">
                      ({selectedColor.name})
                    </span>
                  )}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => {
                        setSelectedColor(color);
                        const sizesForColor = getSizes(product, color.id);
                        if (
                          selectedSize &&
                          !sizesForColor.some((s) => s.id === selectedSize.id)
                        ) {
                          setSelectedSize(null);
                        }
                      }}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all duration-200 ${selectedColor?.id === color.id
                          ? "bg-[#d4a017] text-white border-[#b58a14] ring-2 ring-[#fcd34d]"
                          : "bg-yellow-100 text-yellow-900 border-yellow-300 hover:bg-yellow-200"
                        }`}
                    >
                      {color.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Kích thước */}
            {sizes.length > 0 && (
              <div className="mt-5">
                <h4 className="font-semibold text-[#4b3b27] mb-2">
                  Kích thước
                  {selectedSize && (
                    <span className="ml-2 font-normal text-xs text-[#6b4e1c]">
                      ({selectedSize.name})
                    </span>
                  )}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size.id}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all duration-200 ${selectedSize?.id === size.id
                          ? "bg-[#d4a017] text-white border-[#b58a14] ring-2 ring-[#fcd34d]"
                          : "bg-yellow-100 text-yellow-900 border-yellow-300 hover:bg-yellow-200"
                        }`}
                    >
                      {size.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Số lượng */}
            <div className="mt-5">
              <h4 className="font-semibold text-[#4b3b27] mb-2">Số lượng</h4>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity((q) => (q > 1 ? q - 1 : q))}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-yellow-100 text-[#8b5a1e] text-lg font-bold hover:bg-yellow-200"
                >
                  -
                </button>
                <span className="w-10 text-center text-lg font-semibold text-[#4b3b27]">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-yellow-100 text-[#8b5a1e] text-lg font-bold hover:bg-yellow-200"
                >
                  +
                </button>
              </div>
            </div>

            {/* Nút hành động */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className="flex-1 px-4 py-3 bg-[#8b5a1e] text-white rounded-lg hover:bg-[#a76d2b] text-sm font-medium shadow disabled:opacity-60"
              >
                {adding ? "Đang thêm..." : "Thêm vào giỏ"}
              </button>
              <button className="flex-1 px-4 py-3 bg-[#fde68a] text-[#4b3b27] rounded-lg hover:bg-[#fcd34d] text-sm font-medium shadow">
                Mua ngay
              </button>
              <button className="p-3 rounded-full border border-[#8b5a1e] hover:bg-[#fde68a] shadow">
                <Heart size={18} className="text-[#8b5a1e]" />
              </button>
            </div>

            {/* Mô tả chi tiết */}
            {product.description && (
              <div className="mt-6 border-t border-yellow-200 pt-4">
                <h4 className="font-semibold text-[#4b3b27] mb-2">
                  Mô tả sản phẩm
                </h4>
                <p className="text-sm text-[#6b4e1c] leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
