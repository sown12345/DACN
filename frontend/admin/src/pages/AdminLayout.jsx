import React, { useEffect, useMemo, useState } from "react";
import { Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AddProduct from "../components/AddProduct";
import Products from "./Products";
import Account from "./Account";
import Category from "./Category";
import Size from "./Size";
import Color from "./Color";
import Profile from "./Profile";

import useAuth from "../auth/useAuth";
import RequirePerm from "../auth/RequirePerm";
import { PERMS } from "../auth/permissions";

export default function AdminLayout() {
  const { profile, hasPerm, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const navigate = useNavigate();

  // Định nghĩa các tab & quyền yêu cầu
  const NAV = useMemo(
    () => [
      { key: "profile", label: "THÔNG TIN CÁ NHÂN", render: <Profile /> },
      { key: "account", label: "TÀI KHOẢN & QUYỀN", render: <Account />, perm: PERMS.USER_MANAGE },
      {
        key: "products", label: "SẢN PHẨM", render: (
          <Products
            products={products}
            setProducts={setProducts}
            setActiveTab={setActiveTab}
            setEditingProduct={setEditingProduct}
          />
        ), perm: PERMS.PRODUCT_READ
      },
      { key: "category", label: "DANH MỤC", render: <Category />, perm: PERMS.PRODUCT_READ },
      { key: "size", label: "KÍCH THƯỚC", render: <Size />, perm: PERMS.PRODUCT_READ },
      { key: "color", label: "MÀU SẮC", render: <Color />, perm: PERMS.PRODUCT_READ },
      // 'add' và 'edit' là trạng thái nội bộ, KHÔNG hiện ở sidebar
      { key: "add", label: null, hidden: true, needs: [PERMS.PRODUCT_WRITE] },
      { key: "edit", label: null, hidden: true, needs: [PERMS.PRODUCT_WRITE] },
    ],
    [products]
  );

  // Lọc menu theo quyền
  const menu = useMemo(
    () => NAV.filter(it => !it.hidden && (!it.perm || hasPerm(it.perm))),
    [NAV, hasPerm]
  );

  // Khi menu thay đổi, nếu tab hiện tại không còn hợp lệ → chuyển về tab đầu tiên hợp lệ
  useEffect(() => {
    const current = NAV.find(x => x.key === activeTab);
    const allowed = !current?.perm || hasPerm(current.perm);
    if (!allowed && menu.length) setActiveTab(menu[0].key);
  }, [activeTab, NAV, hasPerm, menu]);

  const handleLogout = () => {
    if (window.confirm("Bạn có chắc muốn đăng xuất không?")) {
      logout();
      navigate("/login", { replace: true });
    }
  };

  const renderContent = () => {
    // 'add' / 'edit' được gate riêng theo product:write
    if (activeTab === "add") {
      return (
        <RequirePerm any={[PERMS.PRODUCT_WRITE]} fallback={<Forbidden />}>
          <AddProduct
            setActiveTab={setActiveTab}
            products={products}
            setProducts={setProducts}
          />
        </RequirePerm>
      );
    }
    if (activeTab === "edit") {
      return (
        <RequirePerm any={[PERMS.PRODUCT_WRITE]} fallback={<Forbidden />}>
          <AddProduct
            setActiveTab={setActiveTab}
            products={products}
            setProducts={setProducts}
            editingProduct={editingProduct}
            setEditingProduct={setEditingProduct}
          />
        </RequirePerm>
      );
    }

    const found = NAV.find(x => x.key === activeTab);
    if (!found) return null;

    // Nếu tab yêu cầu quyền nhưng user không có → 403
    if (found.perm && !hasPerm(found.perm)) return <Forbidden />;

    return found.render;
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#F7D9A7] text-sm">
      {/* Header */}
      <header className="h-14 sticky top-0 z-20 flex items-center justify-between bg-[#f8e6c1] border-b-2 border-[#8b5a1e] px-4 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="bg-[#8b5a1e] text-white p-2 rounded hover:bg-[#a76d2b]"
            aria-label="Toggle sidebar"
            title="Thu gọn/Mở rộng menu"
          >
            <Menu size={18} />
          </button>
          <h1 className="text-base md:text-lg font-bold text-[#4b3b27]">Trang Quản Trị</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:block text-[#4b3b27]">
            {profile?.fullname || profile?.email} {profile?.role ? `— ${profile.role}` : ""}
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-3 py-1.5 rounded hover:bg-red-600 text-xs"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 min-h-0 flex">
        {sidebarOpen && (
          <aside className="shrink-0 w-56 md:w-64 lg:w-72 bg-[#fff8dc] p-3 md:p-4 shadow-md border-r border-[#e6c97b] overflow-y-auto">
            {menu.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`block w-full text-left px-3 py-2 rounded mb-1 transition ${activeTab === item.key
                  ? "bg-[#fde68a] font-semibold text-[#4b3b27]"
                  : "hover:bg-[#fef3c7]"
                  }`}
              >
                {item.label}
              </button>
            ))}
          </aside>
        )}

        <main className="flex-1 min-w-0 min-h-0 overflow-y-auto p-3 md:p-5">
          <div className="mx-auto w-full max-w-[1400px]">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
}

function Forbidden() {
  return (
    <div className="p-6 rounded border bg-white/70 text-red-700 font-medium">
      403 — Bạn không có quyền truy cập nội dung này.
    </div>
  );
}
