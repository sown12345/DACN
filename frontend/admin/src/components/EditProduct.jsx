import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function EditProduct() {
  const { id } = useParams();
  const [form, setForm] = useState({
    name: "Áo thun nam cotton",
    price: 350000,
    description: "Áo thun chất liệu cotton, co giãn thoải mái.",
  });

  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    window.alert(`Cập nhật thành công sản phẩm có ID: ${id}`);
    navigate("/products");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center items-center p-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-lg"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-[#4b3b27]">
          Chỉnh sửa sản phẩm #{id}
        </h2>

        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Tên sản phẩm"
          className="w-full p-3 border rounded mb-4 focus:outline-none focus:ring-1 focus:ring-[#c97c0c]"
        />

        <input
          type="number"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          placeholder="Giá sản phẩm"
          className="w-full p-3 border rounded mb-4 focus:outline-none focus:ring-1 focus:ring-[#c97c0c]"
        />

        <textarea
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
          placeholder="Mô tả sản phẩm"
          className="w-full p-3 border rounded mb-4 h-28 resize-none focus:outline-none focus:ring-1 focus:ring-[#c97c0c]"
        />

        <button
          type="submit"
          className="w-full bg-[#c97c0c] text-white p-3 rounded hover:bg-[#9b5c00] transition"
        >
          Lưu thay đổi
        </button>
      </form>
    </div>
  );
}
