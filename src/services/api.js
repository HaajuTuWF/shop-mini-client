const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function normalizeText(str = "") {
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();
}

// Chuẩn hóa dữ liệu sản phẩm để tương thích cả dữ liệu cũ (Lab 1-4) lẫn API Supabase
export function normalizeProduct(item, fallbackCategories = []) {
  const categoryName =
    typeof item.category === "string"
      ? item.category
      : item.category?.name ||
        fallbackCategories.find((c) => c.id === item.category_id)?.name ||
        "Khác";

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
      item.image ||
      `https://placehold.co/400x300?text=${encodeURIComponent(item.name || "ShopMini")}`,
    description: item.description || "Sản phẩm chính hãng tại ShopMini.",
  };
}

export async function fetchProducts({ keyword = "", category = "", fallbackProducts = [] } = {}) {
  try {
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    if (category && category !== "Tất cả") params.set("category", category);

    const query = params.toString() ? `?${params.toString()}` : "";
    const res = await fetch(`${API_URL}/api/products${query}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const list = Array.isArray(data) ? data : data.data || [];
    return list.map((p) => normalizeProduct(p));
  } catch {
    // Fallback sang dữ liệu cũ nếu back-end chưa chạy
    const kw = normalizeText(keyword);
    const cat = normalizeText(category);

    return fallbackProducts
      .map((p) => normalizeProduct(p))
      .filter((p) => {
        const matchKw = !kw || normalizeText(p.name).includes(kw);
        const matchCat =
          !cat || cat === "tat ca" || normalizeText(p.category) === cat;
        return matchKw && matchCat;
      });
  }
}

export async function fetchProductById(id, fallbackProducts = []) {
  try {
    const res = await fetch(`${API_URL}/api/products/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return normalizeProduct(data);
  } catch {
    const found = fallbackProducts.find((p) => String(p.id) === String(id));
    return found ? normalizeProduct(found) : null;
  }
}

export async function fetchCategories(fallbackCategories = []) {
  try {
    const res = await fetch(`${API_URL}/api/categories`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return fallbackCategories;
  }
}