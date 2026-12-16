import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import {
  adminService,
  type AdminUser,
  type UserUpdate,
} from "../../services/adminService";
import { formatAdminDate } from "./adminFormatting";

interface UserDraft {
  role: "admin" | "customer";
  is_active: boolean;
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [drafts, setDrafts] = useState<Record<number, UserDraft>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const userRows = await adminService.getUsers();
      setUsers(userRows);
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Không thể tải tài khoản"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService
      .getUsers()
      .then((userRows) => {
        if (!active) return;
        setUsers(userRows);
        setError("");
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Không thể tải tài khoản"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function getDraft(account: AdminUser): UserDraft {
    return (
      drafts[account.id] || {
        role: account.role,
        is_active: account.is_active,
      }
    );
  }

  function setDraft(account: AdminUser, patch: Partial<UserDraft>) {
    setDrafts((current) => ({
      ...current,
      [account.id]: {
        ...(current[account.id] || {
          role: account.role,
          is_active: account.is_active,
        }),
        ...patch,
      },
    }));
  }

  async function saveUser(account: AdminUser) {
    const changes = getDraft(account);
    const update: UserUpdate = {};
    if (changes.role !== account.role) update.role = changes.role;
    if (changes.is_active !== account.is_active) {
      update.is_active = changes.is_active;
    }
    if (Object.keys(update).length === 0) return;

    setSavingId(account.id);
    setError("");
    setMessage("");
    try {
      const updated = await adminService.updateUser(account.id, update);
      setUsers((current) =>
        current.map((item) => (item.id === account.id ? updated : item))
      );
      setDrafts((current) => {
        const next = { ...current };
        delete next[account.id];
        return next;
      });
      setMessage(`Đã cập nhật ${updated.email}`);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Không thể cập nhật tài khoản"
      );
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="admin-content">
      <div className="admin-section-heading">
        <div>
          <h2>Quản lý tài khoản</h2>
          <p>Đổi role hoặc bật/tắt tài khoản. Mật khẩu không được hiển thị.</p>
        </div>
        <button className="btn btn-outline" onClick={() => void load()}>
          Làm mới
        </button>
      </div>

      {error && <p className="admin-message admin-error">{error}</p>}
      {message && <p className="admin-message admin-success">{message}</p>}
      {loading ? (
        <p className="admin-message">Đang tải tài khoản...</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Tài khoản</th>
                <th>Số điện thoại</th>
                <th>Ngày tạo</th>
                <th>Role</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {users.map((account) => {
                const draft = getDraft(account);
                const isCurrentUser = account.email === currentUser?.email;
                const isDirty =
                  draft.role !== account.role ||
                  draft.is_active !== account.is_active;

                return (
                  <tr key={account.id}>
                    <td>
                      <strong>{account.full_name || "Chưa có tên"}</strong>
                      <small className="admin-cell-secondary">
                        {account.email}
                        {isCurrentUser ? " · Bạn" : ""}
                      </small>
                    </td>
                    <td>{account.phone || "—"}</td>
                    <td>{formatAdminDate(account.created_at)}</td>
                    <td>
                      <select
                        aria-label={`Role của ${account.email}`}
                        value={draft.role}
                        onChange={(event) =>
                          setDraft(account, {
                            role: event.target.value as UserDraft["role"],
                          })
                        }
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      <select
                        aria-label={`Trạng thái ${account.email}`}
                        value={String(draft.is_active)}
                        onChange={(event) =>
                          setDraft(account, {
                            is_active: event.target.value === "true",
                          })
                        }
                      >
                        <option value="true">Đang hoạt động</option>
                        <option value="false">Đã vô hiệu hóa</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="btn admin-small-button"
                        disabled={!isDirty || savingId === account.id}
                        onClick={() => void saveUser(account)}
                      >
                        {savingId === account.id ? "Đang lưu..." : "Lưu"}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="admin-empty">
                    Chưa có tài khoản.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
