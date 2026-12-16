import { useCallback, useEffect, useMemo, useState } from "react";
import {
  adminService,
  type AdminCategory,
  type AdminProduct,
} from "../../services/adminService";
import { formatPrice } from "./adminFormatting";

interface ProductForm {
  name: string;
  category_id: string;
  price: string;
  stock: string;
  image_url: string;
  description: string;
}

const emptyForm: ProductForm = {
  name: "",
  category_id: "",
  price: "",
  stock: "0",
  image_url: "",
  description: "",
};

export default function AdminProducts() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [productRows, categoryRows] = await Promise.all([
        adminService.getProducts(),
        adminService.getCategories(),
      ]);
      setProducts(productRows);
      setCategories(categoryRows);
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Không thể tải sản phẩm"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([adminService.getProducts(), adminService.getCategories()])
      .then(([productRows, categoryRows]) => {
        if (!active) return;
        setProducts(productRows);
        setCategories(categoryRows);
        setError("");
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Không thể tải sản phẩm"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(() => {
    const target = keyword.trim().toLocaleLowerCase();
    if (!target) return products;
    return products.filter(
      (product) =>
        product.name.toLocaleLowerCase().includes(target) ||
        product.category.toLocaleLowerCase().includes(target)
    );
  }, [keyword, products]);

  function startEdit(product: AdminProduct) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category_id: product.category_id === null ? "" : String(product.category_id),
      price: String(product.price),
      stock: String(product.stock),
      image_url: product.image_url || "",
      description: product.description || "",
    });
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
        category_id: Number(form.category_id),
        price: Number(form.price),
        stock: Number(form.stock),
        image_url: form.image_url.trim(),
        description: form.description.trim(),
      };
      if (editingId === null) {
        await adminService.createProduct(input);
      } else {
        await adminService.updateProduct(editingId, input);
      }
      resetForm();
      await load();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Không thể lưu sản phẩm"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: AdminProduct) {
    if (!window.confirm(`Xóa sản phẩm "${product.name}"?`)) return;
    setError("");
    try {
      await adminService.deleteProduct(product.id);
      await load();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Không thể xóa sản phẩm"
      );
    }
  }

  return (
    <div className="admin-content">
      <div className="admin-section-heading">
        <div>
          <h2>Quản lý sản phẩm</h2>
          <p>Thêm mới, chỉnh sửa thông tin, giá và tồn kho.</p>
        </div>
        <input
          className="admin-search"
          aria-label="Tìm sản phẩm"
          placeholder="Tìm sản phẩm..."
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
      </div>

      {error && <p className="admin-message admin-error">{error}</p>}

      <form className="admin-form" onSubmit={handleSubmit}>
        <h3>{editingId === null ? "Thêm sản phẩm" : `Sửa sản phẩm #${editingId}`}</h3>
        <div className="admin-form-grid">
          <label>
            Tên sản phẩm
            <input
              required
              maxLength={150}
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
            />
          </label>
          <label>
            Danh mục
            <select
              required
              value={form.category_id}
              onChange={(event) =>
                setForm({ ...form, category_id: event.target.value })
              }
            >
              <option value="">Chọn danh mục</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Giá
            <input
              required
              type="number"
              min="0"
              step="1"
              value={form.price}
              onChange={(event) =>
                setForm({ ...form, price: event.target.value })
              }
            />
          </label>
          <label>
            Tồn kho
            <input
              required
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(event) =>
                setForm({ ...form, stock: event.target.value })
              }
            />
          </label>
          <label className="admin-form-wide">
            URL hình ảnh
            <input
              type="url"
              value={form.image_url}
              onChange={(event) =>
                setForm({ ...form, image_url: event.target.value })
              }
            />
          </label>
          <label className="admin-form-wide">
            Mô tả
            <textarea
              rows={3}
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
            />
          </label>
        </div>
        <div className="admin-form-actions">
          <button className="btn" type="submit" disabled={saving || !categories.length}>
            {saving ? "Đang lưu..." : editingId === null ? "Thêm sản phẩm" : "Lưu thay đổi"}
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
          {!categories.length && (
            <span className="admin-inline-note">
              Hãy tạo danh mục trước khi thêm sản phẩm.
            </span>
          )}
        </div>
      </form>

      {loading ? (
        <p className="admin-message">Đang tải sản phẩm...</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Danh mục</th>
                <th>Giá</th>
                <th>Tồn kho</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product-cell">
                      {product.image_url && (
                        <img src={product.image_url} alt="" loading="lazy" />
                      )}
                      <span>
                        <strong>{product.name}</strong>
                        <small>#{product.id}</small>
                      </span>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td>{formatPrice(product.price)}</td>
                  <td>{product.stock}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        className="admin-text-button"
                        onClick={() => startEdit(product)}
                      >
                        Sửa
                      </button>
                      <button
                        className="admin-text-button admin-danger-text"
                        onClick={() => void handleDelete(product)}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="admin-empty">
                    Không tìm thấy sản phẩm.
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
