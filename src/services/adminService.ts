import { AUTH_SESSION_KEY } from "../context/auth-context";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export interface AdminProduct {
  id: number;
  name: string;
  price: number;
  stock: number;
  image_url: string;
  description: string;
  category_id: number | null;
  category: string;
  is_active: boolean;
}

export interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface AdminOrderItem {
  id: number;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface AdminOrder {
  id: number;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  note: string;
  payment_method: string;
  status: string;
  total_amount: number;
  created_at: string;
  order_items: AdminOrderItem[];
}

export interface AdminUser {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: "admin" | "customer";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminDashboardData {
  product_count: number;
  category_count: number;
  user_count: number;
  order_count: number;
  pending_order_count: number;
  completed_revenue: number;
  recent_orders: Array<{
    id: number;
    customer_name: string;
    total_amount: number;
    status: string;
    created_at: string;
  }>;
}

export interface ProductInput {
  name: string;
  category_id: number;
  price: number;
  stock: number;
  image_url: string;
  description: string;
}

export interface CategoryInput {
  name: string;
  description: string;
}

export interface UserUpdate {
  role?: "admin" | "customer";
  is_active?: boolean;
}

async function request<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const rawSession = sessionStorage.getItem(AUTH_SESSION_KEY);
  if (!rawSession) {
    throw new Error("Phiên đăng nhập không còn tồn tại. Vui lòng đăng nhập lại.");
  }

  let accessToken: string | undefined;
  try {
    accessToken = (
      JSON.parse(rawSession) as { access_token?: string }
    ).access_token;
  } catch {
    throw new Error("Phiên đăng nhập bị lỗi. Vui lòng đăng nhập lại.");
  }
  if (!accessToken) {
    throw new Error("Không tìm thấy access token. Vui lòng đăng nhập lại.");
  }

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${accessToken}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}/api${path}`, {
    ...init,
    headers,
  });
  if (response.status === 204) return undefined as T;

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      body && typeof body === "object" && "message" in body
        ? String(body.message)
        : `Yêu cầu thất bại (HTTP ${response.status})`;
    throw new Error(message);
  }
  return body as T;
}

export const adminService = {
  getDashboard: () => request<AdminDashboardData>("/admin/dashboard"),
  getProducts: () => request<AdminProduct[]>("/products"),
  createProduct: (input: ProductInput) =>
    request<AdminProduct>("/products", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateProduct: (id: number, input: ProductInput) =>
    request<AdminProduct>(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
  deleteProduct: (id: number) =>
    request<void>(`/products/${id}`, { method: "DELETE" }),
  getCategories: () => request<AdminCategory[]>("/admin/categories"),
  createCategory: (input: CategoryInput) =>
    request<AdminCategory>("/admin/categories", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateCategory: (id: number, input: CategoryInput) =>
    request<AdminCategory>(`/admin/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
  deleteCategory: (id: number) =>
    request<void>(`/admin/categories/${id}`, { method: "DELETE" }),
  getOrders: () => request<AdminOrder[]>("/orders"),
  updateOrderStatus: (id: number, status: string) =>
    request<AdminOrder>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getUsers: () => request<AdminUser[]>("/admin/users"),
  updateUser: (id: number, input: UserUpdate) =>
    request<AdminUser>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
};
