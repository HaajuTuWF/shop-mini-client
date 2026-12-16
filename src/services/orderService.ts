const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export interface OrderItemInput {
  product_id: number | string;
  quantity: number;
}

export interface CreateOrderPayload {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  note?: string;
  items: OrderItemInput[];
}

export interface CreateOrderResponse {
  message: string;
  order: {
    id: number;
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    note: string;
    total_amount: number;
    status: string;
    created_at: string;
  };
  items: Array<{
    id: number;
    order_id: number;
    product_id: number;
    product_name: string;
    unit_price: number;
    quantity: number;
    subtotal: number;
  }>;
}

export async function createOrder(
  payload: CreateOrderPayload
): Promise<CreateOrderResponse> {
  const res = await fetch(`${API_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Đặt hàng thất bại (HTTP ${res.status})`);
  }

  return data as CreateOrderResponse;
}