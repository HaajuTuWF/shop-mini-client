const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export function normalizeProduct(item) {
  const categoryName =
    typeof item.category === "string"
      ? item.category
      : item.category?.name || "Khác";

  return {
    ...item,
    id: item.id,
    name: item.name ?? "",
    price: Number(item.price ?? 0),
    stock: Number(item.stock ?? 0),
    category: categoryName,
    category_id: item.category_id ?? null,
    image_url:
      item.image_url ||
      `https://placehold.co/400x300?text=${encodeURIComponent(item.name || "ShopMini")}`,
    description: item.description || "",
  };
}

export async function fetchProducts({ keyword = "", category = "" } = {}) {
  const params = new URLSearchParams();
  if (keyword.trim()) params.set("keyword", keyword.trim());
  if (category && category !== "Tất cả") params.set("category", category);

  const query = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_URL}/api/products${query}`);

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || `Không tải được sản phẩm (HTTP ${res.status})`);
  }

  const data = await res.json();
  const list = Array.isArray(data) ? data : data.data || [];
  return list.map(normalizeProduct);
}

export async function fetchProductById(id) {
  const res = await fetch(`${API_URL}/api/products/${id}`);

  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || `Không tải được sản phẩm (HTTP ${res.status})`);
  }

  const data = await res.json();
  return normalizeProduct(data);
}

export async function fetchCategories() {
  const res = await fetch(`${API_URL}/api/categories`);

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || `Không tải được danh mục (HTTP ${res.status})`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}