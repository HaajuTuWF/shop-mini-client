import { useCallback, useEffect, useState } from "react";
import {
  adminService,
  type AdminCategory,
} from "../../services/adminService";

interface CategoryForm {
  name: string;
  description: string;
}

const emptyForm: CategoryForm = { name: "", description: "" };

export default function AdminCategories() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const categoryRows = await adminService.getCategories();
      setCategories(categoryRows);
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Không thể tải danh mục"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService
      .getCategories()
      .then((categoryRows) => {
        if (!active) return;
        setCategories(categoryRows);
        setError("");
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Không thể tải danh mục"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function startEdit(category: AdminCategory) {
    setEditingId(category.id);
    setForm({ name: category.name, description: category.description || "" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const input = {
        name: form.name.trim(),
        description: form.description.trim(),
      };
      if (editingId === null) {
        await adminService.createCategory(input);
      } else {
        await adminService.updateCategory(editingId, input);
      }
      resetForm();
      await load();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Không thể lưu danh mục"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: AdminCategory) {
    if (!window.confirm(`Xóa danh mục "${category.name}"?`)) return;
    setError("");
    try {
      await adminService.deleteCategory(category.id);
      await load();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Không thể xóa danh mục"
      );
    }
  }

  return (
    <div className="admin-content">
      <div className="admin-section-heading">
        <div>
          <h2>Quản lý danh mục</h2>
          <p>Danh mục đang có sản phẩm sẽ không thể bị xóa.</p>
        </div>
      </div>

      {error && <p className="admin-message admin-error">{error}</p>}

      <form className="admin-form admin-category-form" onSubmit={handleSubmit}>
        <h3>{editingId === null ? "Thêm danh mục" : `Sửa danh mục #${editingId}`}</h3>
        <div className="admin-form-grid">
          <label>
            Tên danh mục
            <input
              required
              maxLength={100}
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
            />
          </label>
          <label>
            Mô tả
            <input
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
            />
          </label>
        </div>
        <div className="admin-form-actions">
          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Đang lưu..." : editingId === null ? "Thêm danh mục" : "Lưu thay đổi"}
          </button>
          {editingId !== null && (
            <button
              className="btn btn-outline"
              type="button"
              onClick={resetForm}
              disabled={saving}
            >
              Hủy sửa
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="admin-message">Đang tải danh mục...</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên danh mục</th>
                <th>Slug</th>
                <th>Mô tả</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>{category.id}</td>
                  <td>{category.name}</td>
                  <td>{category.slug}</td>
                  <td>{category.description}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        className="admin-text-button"
                        onClick={() => startEdit(category)}
                      >
                        Sửa
                      </button>
                      <button
                        className="admin-text-button admin-danger-text"
                        onClick={() => void handleDelete(category)}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={5} className="admin-empty">
                    Chưa có danh mục.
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
