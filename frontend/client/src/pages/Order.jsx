import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import httpClient from "../api/httpClient";

export default function Order() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    cityId: null,
    districtId: null,
    wardId: null,
  });

  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("CASH"); // 👈 CASH | VNPAY

  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const shippingFee = 20000;

  // ===== Helpers giống Cart.jsx =====
  const getItemPrice = (item) => {
    const pi = item.productItem || {};
    const product = pi.product || {};
    const basePrice = pi.price ?? product.price ?? 0;
    const baseDiscount = pi.discount ?? product.discount ?? 0;
    const p = Number(basePrice || 0);
    const d = Number(baseDiscount || 0);
    return d > 0 && d < p ? p - d : p;
  };

  const mapCartItemToUI = (item) => {
    const pi = item.productItem || {};
    const product = pi.product || {};
    const color = pi.color || {};
    const size = pi.size || {};
    const price = getItemPrice(item);

    const image =
      product.thumbnail?.path ||
      product.thumbnail?.url ||
      product.assets?.[0]?.asset?.path ||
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

  const uiCart = cart.map(mapCartItemToUI);

  const subtotal = uiCart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount + shippingFee;

  // ===== Lấy giỏ hàng + thông tin giao hàng từ BE =====
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        const [cartRes, customerRes, addrRes] = await Promise.all([
          httpClient.get("/client/cart-items"),
          httpClient.get("/client/customers/me"),
          httpClient.get("/client/addresses"),
        ]);

        setCart(cartRes.data || []);
        const cust = customerRes.data || null;
        setCustomer(cust);

        const addresses = addrRes.data || [];
        const defaultAddr =
          addresses.find((a) => a.isDefault) || addresses[0] || null;

        if (defaultAddr) {
          setForm({
            name: defaultAddr.fullName || cust?.fullName || "",
            phone: defaultAddr.phone || cust?.phone || "",
            address: defaultAddr.address || "",
            cityId: defaultAddr.cityId ?? null,
            districtId: defaultAddr.districtId ?? null,
            wardId: defaultAddr.wardId ?? null,
          });
        } else {
          setForm({
            name: cust?.fullName || "",
            phone: cust?.phone || "",
            address: "",
            cityId: null,
            districtId: null,
            wardId: null,
          });
        }
      } catch (err) {
        console.error(err);
        const status = err?.response?.status;
        if (status === 401) {
          navigate("/login");
        } else {
          setErrorMsg(
            err?.response?.data?.message ||
            "Không tải được dữ liệu đơn hàng. Vui lòng thử lại."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  // ===== Khuyến mãi (chỉ FE) =====
  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === "GIAM10") {
      setDiscount(10);
    } else {
      setDiscount(0);
      alert("Mã khuyến mãi không hợp lệ.");
    }
  };

  // ===== Xác nhận đặt hàng =====
  const handleOrder = async () => {
    if (uiCart.length === 0) {
      alert("Giỏ hàng trống!");
      return;
    }

    if (!form.name || !form.phone || !form.address) {
      alert(
        "Vui lòng cập nhật đầy đủ họ tên, số điện thoại và địa chỉ giao hàng (trong trang Thông tin tài khoản / Địa chỉ)."
      );
      return;
    }

    const payload = {
      fullName: form.name,
      email: customer?.email || null,
      phone: form.phone,
      address: form.address,
      cityId: form.cityId,
      districtId: form.districtId,
      wardId: form.wardId,
      note: null,
      shippingFee,
    };

    try {
      setPlacing(true);

      if (paymentMethod === "CASH") {
        // luồng cũ
        const res = await httpClient.post("/client/orders", {
          ...payload,
          paymentMethod: "CASH",
        });
        const order = res.data;
        alert("Đặt hàng thành công!");
        navigate(`/order/${order.id}`);
      } else {
        // VNPAY: gọi API tạo URL
        const res = await httpClient.post(
          "/client/orders/vnpay-checkout",
          payload
        );
        const { paymentUrl, orderId } = res.data;

        // chuyển hướng sang trang thanh toán VNPAY
        window.location.href = paymentUrl;
      }
    } catch (err) {
      console.error(err);
      const status = err?.response?.status;
      if (status === 401) {
        alert("Vui lòng đăng nhập trước khi đặt hàng.");
        navigate("/login");
      } else {
        alert(
          err?.response?.data?.message ||
          "Không thể tạo đơn hàng. Vui lòng thử lại."
        );
      }
    } finally {
      setPlacing(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center">
        <p className="text-sm text-[#8b5a1e]">Đang tải dữ liệu đơn hàng...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF8E7] flex flex-col items-center p-6">
      <div className="flex items-center justify-between w-full max-w-5xl mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-[#8b5a1e] hover:text-[#a76d2b] transition"
        >
          <ArrowLeft size={18} /> Quay lại
        </button>
        <h1 className="font-bold text-[#4b3b27]">Xác nhận đơn hàng</h1>
        <div className="w-24"></div>
      </div>

      {errorMsg && (
        <p className="text-sm text-red-600 mb-4 text-center">{errorMsg}</p>
      )}

      <div className="bg-white rounded-2xl shadow-lg w-full max-w-5xl p-6 flex flex-col md:flex-row gap-8">
        {/* Danh sách sản phẩm */}
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-[#4b3b27] mb-4">
            Sản phẩm của bạn
          </h2>
          {uiCart.length === 0 ? (
            <p className="text-gray-600">Giỏ hàng trống.</p>
          ) : (
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {uiCart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between border-b border-[#f0d9a6] pb-3"
                >
                  <div className="flex items-center gap-4">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg border"
                      />
                    ) : (
                      <div className="w-16 h-16 flex items-center justify-center rounded-lg border bg-[#fef6dd] text-[10px] text-[#8b5a1e]">
                        Không có ảnh
                      </div>
                    )}
                    <div>
                      <h3 className="font-medium text-[#4b3b27]">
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
                        SL: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[#4b3b27] font-semibold">
                    {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Thông tin + thanh toán + tổng tiền */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            {/* Thông tin giao hàng */}
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-[#4b3b27] mb-4">
                Thông tin giao hàng
              </h2>
              <button
                onClick={() => navigate("/profile")}
                className="text-sm text-[#8b5a1e] hover:text-[#a76d2b]"
              >
                Chỉnh sửa
              </button>
            </div>

            <div className="flex flex-col gap-3 text-sm">
              <p className="text-[#4b3b27]">Họ và tên: {form.name}</p>
              <p className="text-[#4b3b27]">SĐT: {form.phone}</p>
              <p className="text-[#4b3b27]">Địa chỉ: {form.address}</p>
            </div>

            {/* Mã khuyến mãi */}
            <div className="mt-4">
              <label className="text-sm font-medium text-[#4b3b27]">
                Mã khuyến mãi
              </label>
              <div className="flex gap-2 mt-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Nhập mã"
                  className="flex-1 border border-[#e6c97b] rounded-lg p-2 text-sm"
                />
                <button
                  onClick={handleApplyPromo}
                  className="px-4 py-2 bg-[#f8e6c1] text-[#4b3b27] rounded-lg hover:bg-[#fde68a] text-sm font-medium"
                >
                  Áp dụng
                </button>
              </div>
            </div>

            {/* Phương thức thanh toán */}
            <div className="mt-4">
              <h3 className="text-sm font-medium text-[#4b3b27] mb-2">
                Phương thức thanh toán
              </h3>
              <div className="flex flex-col gap-2 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CASH"
                    checked={paymentMethod === "CASH"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Thanh toán khi nhận hàng (Tiền mặt)</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="VNPAY"
                    checked={paymentMethod === "VNPAY"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Thanh toán online qua VNPAY</span>
                </label>
              </div>
            </div>
          </div>

          {/* Tổng tiền */}
          <div className="mt-6 border-t border-[#f0d9a6] pt-4 space-y-2">
            <p className="flex justify-between text-sm text-[#4b3b27]">
              <span>Tạm tính:</span>
              <span>{subtotal.toLocaleString("vi-VN")}₫</span>
            </p>
            {discount > 0 && (
              <p className="flex justify-between text-sm text-green-600">
                <span>Giảm giá ({discount}%):</span>
                <span>-{discountAmount.toLocaleString("vi-VN")}₫</span>
              </p>
            )}
            <p className="flex justify-between text-sm text-[#4b3b27]">
              <span>Phí vận chuyển:</span>
              <span>{shippingFee.toLocaleString("vi-VN")}₫</span>
            </p>
            <p className="flex justify-between font-semibold text-[#8b5a1e] text-base">
              <span>Tổng cộng:</span>
              <span>{total.toLocaleString("vi-VN")}₫</span>
            </p>

            <button
              onClick={handleOrder}
              disabled={placing}
              className="w-full mt-4 bg-[#8b5a1e] text-white py-3 rounded-lg hover:bg-[#a76d2b] transition text-sm font-medium disabled:opacity-60"
            >
              {placing ? "Đang xử lý..." : "Xác nhận đặt hàng"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
