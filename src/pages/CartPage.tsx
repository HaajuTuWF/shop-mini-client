import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import type { CartItem } from "../utils/cart";
import { formatPrice } from "../utils/format";

type OrderInfo = {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  note: string;
  paymentMethod: "cod" | "bank";
  items: CartItem[];
  total: number;
};

const ORDERS_STORAGE_KEY = "shopmini-orders";

function saveMockOrder(order: OrderInfo) {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    const prev: OrderInfo[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...prev]));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

export default function CartPage() {
  const { items, total, changeQuantity, remove, clear } = useCart();

  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank">("cod");
  const [formError, setFormError] = useState("");
  const [completedOrder, setCompletedOrder] = useState<OrderInfo | null>(null);

  const handleCheckoutSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nameTrim = customerName.trim();
    const phoneTrim = phone.trim();
    const addressTrim = address.trim();

    if (!nameTrim || !phoneTrim || !addressTrim) {
      setFormError("Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.");
      return;
    }

    if (!/^[0-9]{9,11}$/.test(phoneTrim)) {
      setFormError("Số điện thoại không hợp lệ (cần từ 9 đến 11 chữ số).");
      return;
    }

    const newOrder: OrderInfo = {
      id: `DH-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toLocaleString("vi-VN"),
      customerName: nameTrim,
      phone: phoneTrim,
      address: addressTrim,
      note: note.trim(),
      paymentMethod,
      items: [...items],
      total,
    };

    saveMockOrder(newOrder);
    setCompletedOrder(newOrder);
    setShowCheckout(false);
    setFormError("");
    clear();
  };

  // 1. Màn hình xác nhận sau khi đặt hàng thành công
  if (completedOrder) {
    return (
      <div className="container">
        <div className="order-success">
          <div className="order-success-icon">✓</div>
          <h2>Đặt hàng thành công!</h2>
          <p className="order-code">
            Mã đơn hàng: <strong>{completedOrder.id}</strong> · {completedOrder.createdAt}
          </p>

          <div className="order-info-box">
            <p>
              <strong>Người nhận:</strong> {completedOrder.customerName} ({completedOrder.phone})
            </p>
            <p>
              <strong>Địa chỉ:</strong> {completedOrder.address}
            </p>
            <p>
              <strong>Thanh toán:</strong>{" "}
              {completedOrder.paymentMethod === "cod"
                ? "Thanh toán khi nhận hàng (COD)"
                : "Chuyển khoản ngân hàng"}
            </p>
            {completedOrder.note && (
              <p>
                <strong>Ghi chú:</strong> {completedOrder.note}
              </p>
            )}
          </div>

          <ul className="order-items-summary">
            {completedOrder.items.map(({ product, quantity }) => (
              <li key={product.id}>
                <span>
                  {product.name} × {quantity}
                </span>
                <strong>{formatPrice(product.price * quantity)}</strong>
              </li>
            ))}
          </ul>

          <div className="order-final-total">
            <span>Tổng thanh toán</span>
            <strong>{formatPrice(completedOrder.total)}</strong>
          </div>

          <Link to="/" className="btn order-home-btn">
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    );
  }

  // 2. Giỏ hàng trống
  if (items.length === 0) {
    return (
      <div className="container status">
        <p>Giỏ hàng đang trống.</p>
        <Link to="/" className="back-link">
          ← Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  // 3. Bảng giỏ hàng & Popup đặt hàng
  return (
    <div className="container">
      <div className="cart-page-head">
        <h2 className="section-title">Giỏ hàng</h2>
        <button className="clear-btn" onClick={clear}>
          Xóa hết
        </button>
      </div>

      <table className="cart-table">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>Đơn giá</th>
            <th>Số lượng</th>
            <th>Thành tiền</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ product, quantity }) => (
            <tr key={product.id}>
              <td>
                <Link to={`/products/${product.id}`} className="cart-product-cell">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="cart-table-img"
                  />
                  <span>{product.name}</span>
                </Link>
              </td>
              <td>{formatPrice(product.price)}</td>
              <td>
                <div className="qty">
                  <button onClick={() => changeQuantity(product.id, quantity - 1)}>
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    onClick={() => changeQuantity(product.id, quantity + 1)}
                    disabled={quantity >= product.stock}
                  >
                    +
                  </button>
                </div>
              </td>
              <td>{formatPrice(product.price * quantity)}</td>
              <td>
                <button className="link-btn" onClick={() => remove(product.id)}>
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-summary">
        <span>
          Tổng cộng: <strong>{formatPrice(total)}</strong>
        </span>
        <button className="btn" onClick={() => setShowCheckout(true)}>
          Đặt hàng
        </button>
      </div>

      {showCheckout && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCheckout(false)}
        >
          <div
            className="checkout-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="checkout-modal-head">
              <h3>Thông tin đặt hàng</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowCheckout(false)}
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>

            <form className="checkout-form" onSubmit={handleCheckoutSubmit}>
              <label>
                Họ và tên *
                <input
                  type="text"
                  placeholder="Nguyễn Văn A"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </label>

              <label>
                Số điện thoại *
                <input
                  type="tel"
                  placeholder="0901234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>

              <label>
                Địa chỉ giao hàng *
                <input
                  type="text"
                  placeholder="Số nhà, đường, phường/xã, quận/huyện..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </label>

              <label>
                Phương thức thanh toán
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as "cod" | "bank")
                  }
                >
                  <option value="cod">Thanh toán khi nhận hàng (COD)</option>
                  <option value="bank">Chuyển khoản ngân hàng</option>
                </select>
              </label>

              <label>
                Ghi chú (tùy chọn)
                <textarea
                  rows={2}
                  placeholder="Giao giờ hành chính..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>

              {formError && <p className="form-error">{formError}</p>}

              <div className="checkout-footer">
                <span>
                  Tổng: <strong>{formatPrice(total)}</strong>
                </span>
                <div className="checkout-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowCheckout(false)}
                  >
                    Hủy
                  </button>
                  <button type="submit" className="btn">
                    Xác nhận đặt hàng
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}