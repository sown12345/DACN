import React, { useState, useEffect } from "react";
import { ImagePlus } from "lucide-react"; // thêm icon nhẹ nhàng

export default function Profile() {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem("adminData");
    return (
      JSON.parse(saved) || {
        name: "ĐACN",
        email: "admin@gmail.com",
        avatar: "https://i.postimg.cc/xjxYSSt1/purin.webp",
        role: "Quản trị viên",
      }
    );
  });

  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    localStorage.setItem("adminData", JSON.stringify(admin));
  }, [admin]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAdmin({ ...admin, avatar: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    setEditMode(false);
    alert("Cập nhật thông tin thành công");
  };

  return (
    <div className="bg-[#F7D9A7] flex justify-center pt-16 pb-10">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-3xl flex gap-8 items-center">
        {/* Avatar */}
        <div className="flex flex-col items-center">
          <img
            src={admin.avatar}
            alt="Avatar"
            className="w-32 h-32 rounded-full object-cover border-4 border-[#c97c0c] shadow-md"
          />

          {editMode && (
            <>
              <input
                type="file"
                accept="image/*"
                id="avatarInput"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <label
                htmlFor="avatarInput"
                className="mt-3 flex items-center gap-1 bg-[#c97c0c] hover:bg-[#9b5c00] text-white text-sm px-3 py-1.5 rounded cursor-pointer transition"
              >
                <ImagePlus size={14} />
                Chọn ảnh mới
              </label>
            </>
          )}
        </div>

        {/* Thông tin */}
        <div className="flex-1 space-y-3">
          {editMode ? (
            <>
              <div>
                <label className="block font-medium mb-1">Họ và tên</label>
                <input
                  type="text"
                  value={admin.name}
                  onChange={(e) => setAdmin({ ...admin, name: e.target.value })}
                  className="border rounded w-full p-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={admin.email}
                  onChange={(e) => setAdmin({ ...admin, email: e.target.value })}
                  className="border rounded w-full p-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Chức vụ</label>
                <input
                  type="text"
                  value={admin.role}
                  onChange={(e) => setAdmin({ ...admin, role: e.target.value })}
                  className="border rounded w-full p-2"
                />
              </div>

              <button
                onClick={handleSave}
                className="mt-3 bg-[#c97c0c] text-white px-5 py-2 rounded hover:bg-[#9b5c00] transition"
              >
                Lưu thay đổi
              </button>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-[#4b3b27]">
                {admin.name}
              </h2>
              <p className="text-gray-700">{admin.email}</p>
              <p className="italic text-gray-600">{admin.role}</p>

              <button
                onClick={() => setEditMode(true)}
                className="mt-3 bg-[#c97c0c] text-white px-5 py-2 rounded hover:bg-[#9b5c00] transition"
              >
                Chỉnh sửa thông tin
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
