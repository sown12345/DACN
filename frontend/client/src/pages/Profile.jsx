import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import httpClient from "../api/httpClient";

export default function Profile() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [defaultAddress, setDefaultAddress] = useState(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
  });
  const [editing, setEditing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // ===== Helpers =====

  // tính tổng tiền 1 đơn từ items + shippingFee
  const calcOrderTotal = (order) => {
    if (!order.items || !Array.isArray(order.items)) return 0;
    const itemsTotal = order.items.reduce((sum, item) => {
      const p = Number(item.price ?? 0);
      const d = Number(item.discount ?? 0);
      const final = d > 0 && d < p ? p - d : p;
      return sum + final * item.quantity;
    }, 0);
    const ship = Number(order.shippingFee ?? 0);
    return itemsTotal + ship;
  };

  const addressDisplay = defaultAddress
    ? `${defaultAddress.fullName || ""}${defaultAddress.fullName ? " - " : ""
    }${defaultAddress.phone || ""}\n${defaultAddress.address || ""}`
    : "Chưa có địa chỉ mặc định. Vui lòng thêm trong phần quản lý địa chỉ.";

  // ===== Fetch dữ liệu profile từ backend =====
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        const [meRes, addrRes, ordersRes] = await Promise.all([
          httpClient.get("/client/customers/me"),
          httpClient.get("/client/addresses"),
          httpClient.get("/client/orders"),
        ]);

        const me = meRes.data;
        setCustomer(me);
        setForm({
          fullName: me.fullName || "",
          email: me.email || "",
          phone: me.phone || "",
        });

        const addresses = addrRes.data || [];
        const def =
          addresses.find((a) => a.isDefault) || addresses[0] || null;
        setDefaultAddress(def);

        setOrders(ordersRes.data || []);
      } catch (err) {
        console.error(err);
        const status = err?.response?.status;
        if (status === 401) {
          // chưa đăng nhập
          navigate("/login");
        } else {
          setErrorMsg(
            err?.response?.data?.message ||
            "Không tải được thông tin tài khoản. Vui lòng thử lại."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // ===== Form handlers =====
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!form.fullName || !form.email) {
      alert("⚠️ Vui lòng điền đầy đủ họ và tên, email!");
      return;
    }
    try {
      setSaving(true);
      const payload = {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone || null,
      };
      const res = await httpClient.put("/client/customers/me", payload);
      const updated = res.data;
      setCustomer(updated);

      // Cập nhật lại localStorage "user" cho Navbar dùng
      localStorage.setItem("user", JSON.stringify(updated));

      alert("✅ Cập nhật thông tin thành công!");
      setEditing(false);
    } catch (err) {
      console.error(err);
      alert(
        err?.response?.data?.message ||
        "Cập nhật thông tin thất bại, vui lòng thử lại."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center">
        <p className="text-sm text-[#8b5a1e]">Đang tải thông tin tài khoản...</p>
      </div>
    );
  }

  const displayName =
    customer?.fullName || customer?.username || "Khách hàng";

  return (
    <div className="min-h-screen bg-[#FFF8E7] flex flex-col items-center p-6">
      <div className="bg-white shadow-lg rounded-2xl w-full max-w-4xl p-6 flex flex-col gap-6">
        {/* Header */}
        <h1 className="text-2xl font-bold text-[#4b3b27] mb-2">
          Xin chào, {displayName}
        </h1>
        {errorMsg && (
          <p className="text-sm text-red-600 mb-2">{errorMsg}</p>
        )}

        {/* Thông tin user */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex flex-col gap-2">
            <label className="text-sm font-medium text-[#4b3b27]">
              Tên đăng nhập:
            </label>
            <p className="text-[#4b3b27]">
              {customer?.username || "(Chưa có)"}
            </p>

            <label className="text-sm font-medium text-[#4b3b27]">
              Họ và tên:
            </label>
            {editing ? (
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                className="border border-[#e6c97b] rounded-lg p-2 text-sm"
              />
            ) : (
              <p className="text-[#4b3b27]">
                {form.fullName || "(Chưa cập nhật)"}
              </p>
            )}

            <label className="text-sm font-medium text-[#4b3b27]">
              Email:
            </label>
            {editing ? (
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="border border-[#e6c97b] rounded-lg p-2 text-sm"
              />
            ) : (
              <p className="text-[#4b3b27]">
                {form.email || "(Chưa cập nhật)"}
              </p>
            )}

            <label className="text-sm font-medium text-[#4b3b27]">
              Số điện thoại:
            </label>
            {editing ? (
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="border border-[#e6c97b] rounded-lg p-2 text-sm"
              />
            ) : (
              <p className="text-[#4b3b27]">
                {form.phone || "(Chưa cập nhật)"}
              </p>
            )}

            <label className="text-sm font-medium text-[#4b3b27]">
              Địa chỉ mặc định:
            </label>
            <p className="text-[#4b3b27] whitespace-pre-line text-sm">
              {addressDisplay}
            </p>
            <button
              type="button"
              onClick={() => navigate("/addresses")}
              className="mt-4 bg-[#8b5a1e] text-white py-2 rounded-lg hover:bg-[#a76d2b] transition text-sm font-medium disabled:opacity-60"
            >
              Quản lý địa chỉ giao hàng
            </button>

            <button
              onClick={() => {
                if (editing) handleSave();
                else setEditing(true);
              }}
              disabled={saving}
              className="mt-4 bg-[#8b5a1e] text-white py-2 rounded-lg hover:bg-[#a76d2b] transition text-sm font-medium disabled:opacity-60"
            >
              {editing
                ? saving
                  ? "Đang lưu..."
                  : "Lưu thông tin"
                : "Chỉnh sửa thông tin"}
            </button>
          </div>
        </div>

        {/* Danh sách đơn hàng */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold text-[#4b3b27] mb-3">
            Các đơn hàng của tôi
          </h2>
          {orders.length === 0 ? (
            <p className="text-gray-500">Bạn chưa có đơn hàng nào.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {orders.map((order) => {
                const total = calcOrderTotal(order);
                const itemsCount = order.items ? order.items.length : 0;
                return (
                  <div
                    key={order.id}
                    className="border border-[#f0d9a6] rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 shadow hover:shadow-md transition"
                  >
                    <div className="flex-1">
                      <p className="text-[#4b3b27] font-medium">
                        Mã đơn: {order.id}
                      </p>
                      <p className="text-[#4b3b27] text-sm">
                        Số sản phẩm: {itemsCount} | Tổng:{" "}
                        {total.toLocaleString("vi-VN")}₫
                      </p>
                      <p className="text-[#4b3b27] text-xs mt-1">
                        Trạng thái:{" "}
                        <span className="font-semibold">
                          {order.status || "WAIT_CONFIRMATION"}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => navigate(`/order/${order.id}`)}
                        className="px-3 py-1 bg-[#fde68a] text-[#4b3b27] rounded-lg hover:bg-[#fcd34d] text-sm font-medium transition"
                      >
                        Xem trạng thái
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
