import type { Product } from "../data/products";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function normalizeText(str = ""): string {
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();
}

function mapProduct(raw: any): Product {
  const categoryName =
    typeof raw.category === "string"
      ? raw.category
      : raw.category?.name || "Khác";

  return {
    ...raw,
    id: Number(raw.id),
    name: raw.name ?? "",
    price: Number(raw.price ?? 0),
    stock: Number(raw.stock ?? 0),
    category: categoryName,
    image: raw.image || raw.image_url || "",
    description: raw.description || "",
  };
}

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/api/products`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Lỗi tải sản phẩm (HTTP ${res.status})`);
  }
  const data = await res.json();
  const list = Array.isArray(data) ? data : data.data || [];
  return list.map(mapProduct);
}

export async function getProductById(
  id: string | number
): Promise<Product | null> {
  const res = await fetch(
    `${API_URL}/api/products/${encodeURIComponent(String(id))}`
  );
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.message || `Lỗi tải chi tiết sản phẩm (HTTP ${res.status})`
    );
  }
  const data = await res.json();
  const item = data?.data ?? data;
  if (!item || item.id === undefined) return null;
  return mapProduct(item);
}

export async function getProductsByCategory(
  category: string
): Promise<Product[]> {
  const params = new URLSearchParams();
  if (category && category !== "Tất cả") {
    params.set("category", category);
  }

  const query = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_URL}/api/products${query}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.message || `Lỗi tải sản phẩm theo danh mục (HTTP ${res.status})`
    );
  }

  const data = await res.json();
  const list = Array.isArray(data) ? data : data.data || [];
  const mapped = list.map(mapProduct);

  if (!category || category === "Tất cả") {
    return mapped;
  }

  const target = normalizeText(category);
return mapped.filter((p: Product) => normalizeText(p.category) === target);
}