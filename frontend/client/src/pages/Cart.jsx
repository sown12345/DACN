import React, { useState, useEffect } from "react";
import { Trash2, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import httpClient from "../api/httpClient";

export default function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Lấy giỏ hàng từ backend
  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        setErrorMsg("");
        const res = await httpClient.get("/client/cart-items");
        // res.data: mảng CartItem
        setCart(res.data || []);
      } catch (err) {
        console.error(err);
        const status = err?.response?.status;
        if (status === 401) {
          // Chưa đăng nhập 
          navigate("/login");
        } else {
          setErrorMsg(
            err?.response?.data?.message ||
            "Không tải được giỏ hàng. Vui lòng thử lại."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [navigate]);

  // Tính giá 1 item (ưu tiên giá biến thể ProductItem, fallback giá sản phẩm)
  const getItemPrice = (item) => {
    const pi = item.productItem || {};
    const product = pi.product || {};
    const basePrice = pi.price ?? product.price ?? 0;
    const baseDiscount = pi.discount ?? product.discount ?? 0;
    const p = Number(basePrice || 0);
    const d = Number(baseDiscount || 0);
    return d > 0 && d < p ? p - d : p;
  };

  // Tổng tiền
  const total = cart.reduce(
    (sum, item) => sum + getItemPrice(item) * item.quantity,
    0
  );

  // Xoá 1 dòng trong giỏ
  const handleRemove = async (id) => {
    try {
      await httpClient.delete(`/client/cart-items/${id}`);
      setCart((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      alert("Không xoá được sản phẩm khỏi giỏ. Vui lòng thử lại.");
    }
  };

  // Đổi số lượng
  const handleQuantityChange = async (id, value) => {
    const newQty = Math.max(1, Number(value) || 1);

    // Cập nhật tạm UI
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: newQty } : item
      )
    );

    try {
      await httpClient.put(`/client/cart-items/${id}`, { quantity: newQty });
    } catch (err) {
      console.error(err);
      alert("Không cập nhật được số lượng. Vui lòng thử lại.");
    }
  };

  const handleCheckout = () => {
    navigate("/order");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center">
        <p className="text-sm text-[#8b5a1e]">Đang tải giỏ hàng...</p>
      </div>
    );
  }

  // Lấy thông tin hiển thị từ CartItem
  const mapCartItemToUI = (item) => {
    const pi = item.productItem || {};
    const product = pi.product || {};
    const color = pi.color || {};
    const size = pi.size || {};
    const price = getItemPrice(item);

    const image =
      product.thumbnail?.path ||
      product.thumbnail?.url ||
      "";

    return {
      id: item.id,
      name: product.name || "Sản phẩm",
      image,
      sizeName: size.name || "Không có",
      colorName: color.name || "Không có",
      colorCode: color.code || "#ffffff",
      quantity: item.quantity,
      price,
    };
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] p-6 ">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate("/shop")}
          className="flex items-center gap-1 text-[#8b5a1e] hover:text-[#a76d2b] transition"
        >
          <ArrowLeft size={18} /> Quay lại mua sắm
        </button>
        <h1 className="text-xl font-bold text-[#4b3b27]">
          Giỏ hàng của bạn
        </h1>
        <div className="w-28"></div>
      </div>

      {errorMsg && (
        <p className="text-center text-red-600 text-sm mt-4">{errorMsg}</p>
      )}

      {cart.length === 0 ? (
        <div className="text-center text-gray-600 mt-20">
          🛒 Giỏ hàng của bạn đang trống
        </div>
      ) : (
        <div className="min-h-screen bg-[#FFF8E7] flex justify-center md:p-8">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-4xl p-6 border border-[#f0d9a6]">
            {cart.map((raw) => {
              const item = mapCartItemToUI(raw);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between border-b border-[#f0d9a6] last:border-none py-4"
                >
                  <div className="flex items-center gap-4">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg border border-[#f0d9a6]"
                      />
                    ) : (
                      <div className="w-20 h-20 flex items-center justify-center rounded-lg border border-[#f0d9a6] bg-[#fef6dd] text-[10px] text-[#8b5a1e]">
                        Không có ảnh
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-[#4b3b27]">
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Size: {item.sizeName} |{" "}
                        <span className="inline-flex items-center ml-1 gap-1">
                          Màu:{" "}
                          <span
                            className="inline-block w-3 h-3 rounded-full border"
                            style={{ backgroundColor: item.colorCode }}
                            title={item.colorName}
                          ></span>
                        </span>
                      </p>
                      <p className="text-sm text-[#8b5a1e] font-medium">
                        {item.price.toLocaleString("vi-VN")}₫
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handleQuantityChange(item.id, e.target.value)
                      }
                      className="w-14 border border-[#e6c97b] rounded px-1 text-center"
                    />
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="text-red-500 hover:text-red-600 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Tổng tiền */}
            <div className="mt-6 flex flex-col items-end gap-3">
              <p className="text-lg font-semibold text-[#4b3b27]">
                Tổng cộng:{" "}
                <span className="text-[#8b5a1e]">
                  {total.toLocaleString("vi-VN")}₫
                </span>
              </p>
              <button
                onClick={handleCheckout}
                className="px-6 py-3 bg-[#8b5a1e] text-white rounded-lg hover:bg-[#a76d2b] transition"
              >
                Tiến hành thanh toán
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
