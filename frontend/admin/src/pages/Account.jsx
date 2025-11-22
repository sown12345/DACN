import React, { useEffect, useMemo, useState } from "react";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import { listRoles, createRole, updateRole, deleteRole } from "../api/roles";
import {
  listAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
  changePassword,
} from "../api/accounts";
import { ALL_PERMS, PERMS } from "../auth/permissions";
import RequirePerm from "../auth/RequirePerm";

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

export default function Account() {
  // Roles
  const [roles, setRoles] = useState([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);

  // Accounts
  const [query, setQuery] = useState({
    search: "",
    page: 1,
    limit: 10,
    status: "",
    roleId: "",
  });
  const [accRes, setAccRes] = useState({
    data: [],
    pagination: { total: 0, page: 1, limit: 10 },
  });
  const [loadingAcc, setLoadingAcc] = useState(false);
  const [showAccModal, setShowAccModal] = useState(false);
  const [editingAcc, setEditingAcc] = useState(null);
  const [pwdFor, setPwdFor] = useState(null); // account to change pwd

  async function refreshRoles() {
    setLoadingRoles(true);
    try {
      setRoles(await listRoles());
    } catch (e) {
      alert(e?.response?.data?.message || e.message || "Lỗi tải nhóm quyền");
    } finally {
      setLoadingRoles(false);
    }
  }

  async function refreshAccounts(overrides = {}) {
    setLoadingAcc(true);
    try {
      const roleId = overrides.roleId ?? query.roleId ?? undefined;
      const status = overrides.status ?? query.status ?? undefined;

      const params = { ...query, ...overrides, roleId, status };
      const res = await listAccounts(params);
      setAccRes(res);
    } catch (e) {
      alert(e?.response?.data?.message || e.message || "Lỗi tải tài khoản");
    } finally {
      setLoadingAcc(false);
    }
  }

  useEffect(() => {
    refreshRoles();
  }, []);
  useEffect(() => {
    refreshAccounts();
    // eslint-disable-next-line
  }, [query.page, query.limit, query.roleId, query.status]);

  // ===== Role Modal
  function RoleModal({ onClose, init }) {
    const [form, setForm] = useState(
      () =>
        init || {
          name: "",
          description: "",
          permission: [],
          status: "ACTIVE",
        }
    );
    const isEdit = !!init?.id;

    function togglePerm(p) {
      setForm((f) => {
        const set = new Set(f.permission || []);
        if (set.has(p)) set.delete(p);
        else set.add(p);
        return { ...f, permission: Array.from(set) };
      });
    }
    async function onSubmit(e) {
      e.preventDefault();
      try {
        if (isEdit) await updateRole(init.id, form);
        else await createRole(form);
        onClose();
        refreshRoles();
      } catch (e) {
        alert(e?.response?.data?.message || e.message || "Lỗi lưu nhóm quyền");
      }
    }

    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-3 z-50">
        <div className="bg-white rounded-lg shadow max-w-2xl w-full p-4">
          <div className="text-lg font-semibold mb-3">
            {isEdit ? "Sửa nhóm quyền" : "Tạo nhóm quyền"}
          </div>
          <form onSubmit={onSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="text-sm">
                Tên nhóm
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full border rounded px-2 py-1.5"
                  required
                />
              </label>
              <label className="text-sm">
                Trạng thái
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="mt-1 w-full border rounded px-2 py-1.5"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </label>
            </div>
            <label className="text-sm block">
              Mô tả
              <textarea
                value={form.description || ""}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="mt-1 w-full border rounded px-2 py-1.5"
                rows={2}
              />
            </label>

            <div>
              <div className="font-medium text-sm mb-1">Quyền</div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {ALL_PERMS.map((p) => (
                  <label
                    key={p}
                    className={cls(
                      "flex items-center gap-2 border rounded px-2 py-1.5",
                      (form.permission || []).includes(p) &&
                      "bg-yellow-50 border-yellow-300"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={(form.permission || []).includes(p)}
                      onChange={() => togglePerm(p)}
                    />
                    <span className="text-sm">{p}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded border"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-yellow-700 text-white"
              >
                {isEdit ? "Lưu" : "Tạo"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ===== Account Modal
  function AccountModal({ onClose, init }) {
    const isEdit = !!init?.id;
    const [form, setForm] = useState(() => {
      const base = {
        email: "",
        fullName: "",
        password: "",
        roleId: "",
        status: "ACTIVE",
      };
      if (!init) return base;
      return {
        ...base,
        email: init.email || "",
        fullName: init.fullName ?? init.fullname ?? "",
        roleId: init.roleId || init.role?.id || "",
        status: init.status || "ACTIVE",
      };
    });

    async function onSubmit(e) {
      e.preventDefault();
      try {
        if (isEdit) {
          const payload = {
            email: form.email,
            fullName: form.fullName,
            roleId: form.roleId || null,
            status: form.status,
          };
          await updateAccount(init.id, payload);
        } else {
          const payload = {
            email: form.email,
            fullName: form.fullName,
            password: form.password,
            roleId: form.roleId || null,
            status: form.status,
          };
          await createAccount(payload);
        }
        onClose();
        refreshAccounts();
      } catch (e) {
        alert(e?.response?.data?.message || e.message || "Lỗi lưu tài khoản");
      }
    }

    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-3 z-50">
        <div className="bg-white rounded-lg shadow max-w-xl w-full p-4">
          <div className="text-lg font-semibold mb-3">
            {isEdit ? "Sửa tài khoản" : "Tạo tài khoản"}
          </div>
          <form onSubmit={onSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="text-sm">
                Email
                <input
                  type="email"
                  value={form.email || ""}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className="mt-1 w-full border rounded px-2 py-1.5"
                  required
                />
              </label>
              <label className="text-sm">
                Họ tên
                <input
                  value={form.fullName || ""}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  className="mt-1 w-full border rounded px-2 py-1.5"
                />
              </label>
              <label className="text-sm">
                Nhóm quyền (Role)
                <select
                  value={form.roleId || ""}
                  onChange={(e) =>
                    setForm({ ...form, roleId: e.target.value })
                  }
                  className="mt-1 w-full border rounded px-2 py-1.5"
                >
                  <option value="">— Chưa gán —</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                Trạng thái
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="mt-1 w-full border rounded px-2 py-1.5"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </label>
              {!isEdit && (
                <label className="text-sm md:col-span-2">
                  Mật khẩu
                  <input
                    type="password"
                    value={form.password || ""}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className="mt-1 w-full border rounded px-2 py-1.5"
                    required
                  />
                </label>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded border"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-yellow-700 text-white"
              >
                {isEdit ? "Lưu" : "Tạo"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ===== Change Password Modal
  function PasswordModal({ acc, onClose }) {
    const [pwd, setPwd] = useState("");
    async function onSubmit(e) {
      e.preventDefault();
      try {
        await changePassword(acc.id, pwd);
        onClose();
      } catch (e) {
        alert(e?.response?.data?.message || e.message || "Lỗi đổi mật khẩu");
      }
    }
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-3 z-50">
        <div className="bg-white rounded-lg shadow max-w-md w-full p-4">
          <div className="text-lg font-semibold mb-3">
            Đổi mật khẩu — {acc?.email}
          </div>
          <form onSubmit={onSubmit} className="space-y-3">
            <label className="text-sm">
              Mật khẩu mới
              <input
                type="password"
                className="mt-1 w-full border rounded px-2 py-1.5"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                required
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="px-3 py-1.5 rounded border"
                onClick={onClose}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-yellow-700 text-white"
              >
                Cập nhật
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ===== UI
  return (
    <div className="space-y-4">
      {/* Accounts */}
      <div className="bg-white shadow rounded-lg p-3 border border-yellow-300">
        <div className="flex items-center justify-between">
          <div className="font-semibold text-lg">Tài khoản</div>
          <RequirePerm any={[PERMS.USER_MANAGE]}>
            <button
              onClick={() => {
                setEditingAcc(null);
                setShowAccModal(true);
              }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-yellow-700 text-white hover:bg-yellow-800 text-sm"
            >
              <FaPlus size={14} /> Tạo tài khoản
            </button>
          </RequirePerm>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <input
            placeholder="Tìm theo email/họ tên..."
            className="border rounded px-2 py-1.5"
            value={query.search}
            onChange={(e) =>
              setQuery((q) => ({ ...q, search: e.target.value, page: 1 }))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") refreshAccounts({ page: 1 });
            }}
          />
          <select
            className="border rounded px-2 py-1.5"
            value={query.roleId}
            onChange={(e) =>
              setQuery((q) => ({ ...q, roleId: e.target.value, page: 1 }))
            }
          >
            <option value="">— Tất cả vai trò —</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            className="border rounded px-2 py-1.5"
            value={query.status}
            onChange={(e) =>
              setQuery((q) => ({ ...q, status: e.target.value, page: 1 }))
            }
          >
            <option value="">— Tất cả trạng thái —</option>
            {["ACTIVE", "INACTIVE", "DRAFT", "ARCHIVED"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            onClick={() => refreshAccounts({ page: 1 })}
            className="px-3 py-1.5 rounded border"
          >
            Lọc
          </button>
        </div>

        {/* Table */}
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-[700px] w-full text-sm">
            <thead className="bg-yellow-50">
              <tr className="[&_th]:text-left [&_th]:px-3 [&_th]:py-2">
                <th>Email</th>
                <th>Họ tên</th>
                <th>Vai trò</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th className="text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="[&_td]:px-3 [&_td]:py-2">
              {accRes.data.map((acc) => (
                <tr key={acc.id} className="border-b last:border-0">
                  <td>{acc.email}</td>
                  <td>{acc.fullName ?? acc.fullname}</td>
                  <td>
                    {acc.role?.name || <span className="text-gray-400">—</span>}
                  </td>
                  <td>{acc.status}</td>
                  <td>{new Date(acc.createdAt).toLocaleString()}</td>
                  <td className="text-right space-x-1">
                    <RequirePerm any={[PERMS.USER_MANAGE]}>
                      <button
                        onClick={() => {
                          setEditingAcc(acc);
                          setShowAccModal(true);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 border rounded"
                      >
                        <FaEdit size={12} /> Sửa
                      </button>
                      <button
                        onClick={() => setPwdFor(acc)}
                        className="inline-flex items-center gap-1 px-2 py-1 border rounded"
                      >
                        🔑 Mật khẩu
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm("Xoá tài khoản này?")) {
                            try {
                              await deleteAccount(acc.id);
                              refreshAccounts();
                            } catch (e) {
                              alert(
                                e?.response?.data?.message || e.message
                              );
                            }
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 border rounded text-red-600"
                      >
                        <FaTrash size={12} /> Xoá
                      </button>
                    </RequirePerm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-sm text-gray-600">
            Tổng: {accRes.pagination.total}
          </div>
          <div className="flex items-center gap-2">
            <button
              className="px-2 py-1 border rounded disabled:opacity-50"
              disabled={query.page <= 1}
              onClick={() => setQuery((q) => ({ ...q, page: q.page - 1 }))}
            >
              Trước
            </button>
            <div className="text-sm">Trang {query.page}</div>
            <button
              className="px-2 py-1 border rounded disabled:opacity-50"
              disabled={accRes.pagination.total <= query.page * query.limit}
              onClick={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}
            >
              Sau
            </button>
          </div>
        </div>
      </div>

      {/* Roles */}
      <div className="bg-white shadow rounded-lg p-3 border border-yellow-300">
        <div className="flex items-center justify-between">
          <div className="font-semibold text-lg">Nhóm quyền (Roles)</div>
          <RequirePerm any={[PERMS.USER_MANAGE]}>
            <button
              onClick={() => {
                setEditingRole(null);
                setShowRoleModal(true);
              }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-yellow-700 text-white hover:bg-yellow-800 text-sm"
            >
              <FaPlus size={14} /> Tạo nhóm quyền
            </button>
          </RequirePerm>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="min-w-[700px] w-full text-sm">
            <thead className="bg-yellow-50">
              <tr className="[&_th]:text-left [&_th]:px-3 [&_th]:py-2">
                <th>Tên</th>
                <th>Mô tả</th>
                <th>Quyền</th>
                <th>Trạng thái</th>
                <th className="text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="[&_td]:px-3 [&_td]:py-2">
              {roles.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="font-medium">{r.name}</td>
                  <td>{r.description || <span className="text-gray-400">—</span>}</td>
                  <td className="max-w-[420px]">
                    <div className="flex flex-wrap gap-1">
                      {(r.permission || []).length === 0 ? (
                        <span className="text-gray-400">—</span>
                      ) : (
                        (r.permission || []).map((p) => (
                          <span
                            key={p}
                            className="px-2 py-0.5 rounded bg-yellow-100 border border-yellow-300"
                          >
                            {p}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                  <td>{r.status}</td>
                  <td className="text-right space-x-2">
                    <RequirePerm any={[PERMS.USER_MANAGE]}>
                      <button
                        onClick={() => {
                          setEditingRole(r);
                          setShowRoleModal(true);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 border rounded"
                      >
                        <FaEdit size={12} /> Sửa
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm("Xoá nhóm quyền này? (Không xoá tài khoản)")) {
                            try {
                              await deleteRole(r.id);
                              refreshRoles();
                            } catch (e) {
                              alert(e?.response?.data?.message || e.message);
                            }
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 border rounded text-red-600"
                      >
                        <FaTrash size={12} /> Xoá
                      </button>
                    </RequirePerm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showRoleModal && (
        <RoleModal init={editingRole} onClose={() => setShowRoleModal(false)} />
      )}
      {showAccModal && (
        <AccountModal init={editingAcc} onClose={() => setShowAccModal(false)} />
      )}
      {pwdFor && <PasswordModal acc={pwdFor} onClose={() => setPwdFor(null)} />}
    </div>
  );
}
