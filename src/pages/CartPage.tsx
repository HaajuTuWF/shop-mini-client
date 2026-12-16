import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import type { CartItem } from "../utils/cart";
import { formatPrice } from "../utils/format";
import { AUTH_SESSION_KEY } from "../context/auth-context";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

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
  paymentInstructions?: {
    bank_name: string;
    bank_code: string;
    account_number: string;
    account_name: string;
    amount: number;
    transfer_content: string;
    qr_data_url: string | null;
    qr_error?: string;
  };
};

export default function CartPage() {
  const { items, total, changeQuantity, remove, clear } = useCart();

  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank">("cod");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderInfo | null>(null);

  const handleCheckoutSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nameTrim = customerName.trim();
    const phoneTrim = phone.trim();
    const addressTrim = address.trim();

    if (!nameTrim || !phoneTrim || !addressTrim) {
      setFormError(
        "Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ giao hàng."
      );
      return;
    }

    if (!/^[0-9]{9,11}$/.test(phoneTrim)) {
      setFormError("Số điện thoại không hợp lệ (cần từ 9 đến 11 chữ số).");
      return;
    }

    if (items.length === 0) {
      setFormError("Giỏ hàng đang trống.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      const savedSession = sessionStorage.getItem(AUTH_SESSION_KEY);
      if (!savedSession) {
        throw new Error("Vui lòng đăng nhập để đặt hàng");
      }

      let accessToken: string | undefined;
      try {
        accessToken = (
          JSON.parse(savedSession) as { access_token?: string }
        ).access_token;
      } catch {
        throw new Error("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      }
      if (!accessToken) {
        throw new Error("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      }

      const res = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          customer_name: nameTrim,
          customer_phone: phoneTrim,
          customer_address: addressTrim,
          note: note.trim(),
          payment_method: paymentMethod,
          items: items.map(({ product, quantity }) => ({
            product_id: product.id,
            quantity,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.message || `Không thể lưu đơn hàng (HTTP ${res.status})`
        );
      }

      const savedOrder = data.order ?? {};
      const orderId = savedOrder.id
        ? `DH-${savedOrder.id}`
        : `DH-${Date.now().toString().slice(-6)}`;

      const newOrder: OrderInfo = {
        id: orderId,
        createdAt: savedOrder.created_at
          ? new Date(savedOrder.created_at).toLocaleString("vi-VN")
          : new Date().toLocaleString("vi-VN"),
        customerName: savedOrder.customer_name || nameTrim,
        phone: savedOrder.customer_phone || phoneTrim,
        address: savedOrder.customer_address || addressTrim,
        note: savedOrder.note ?? note.trim(),
        paymentMethod:
          savedOrder.payment_method === "bank" ? "bank" : paymentMethod,
        items: [...items],
        total:
          savedOrder.total_amount !== undefined
            ? Number(savedOrder.total_amount)
            : total,
        paymentInstructions: data.payment_instructions,
      };

      setCompletedOrder(newOrder);
      setShowCheckout(false);
      setFormError("");
      setCustomerName("");
      setPhone("");
      setAddress("");
      setNote("");
      clear();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Lỗi kết nối khi gửi đơn hàng tới máy chủ."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // 1. Màn hình xác nhận sau khi đặt hàng thành công
  if (completedOrder) {
    return (
      <div className="container">
        <div
          className={`order-success${completedOrder.paymentMethod === "bank" ? " order-success-bank" : ""}`}
        >
          <div className="order-success-icon">✓</div>
          <h2>
            {completedOrder.paymentMethod === "bank"
              ? "Đơn hàng đã được tạo"
              : "Đặt hàng thành công!"}
          </h2>
          <p className="order-code">
            Mã đơn hàng: <strong>{completedOrder.id}</strong> ·{" "}
            {completedOrder.createdAt}
          </p>

          <div className="order-info-box">
            <p>
              <strong>Người nhận:</strong> {completedOrder.customerName} (
              {completedOrder.phone})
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

          {completedOrder.paymentMethod === "bank" && (
            <section className="bank-transfer-panel" aria-labelledby="bank-transfer-title">
              <h3 id="bank-transfer-title">Thông tin chuyển khoản</h3>
              <p>
                Vui lòng chuyển đúng số tiền và nội dung bên dưới. Đơn hàng sẽ
                được xác nhận sau khi cửa hàng kiểm tra giao dịch.
              </p>
              {completedOrder.paymentInstructions ? (
                <div className="bank-transfer-details">
                  {completedOrder.paymentInstructions.qr_data_url ? (
                    <img
                      className="bank-transfer-qr"
                      src={completedOrder.paymentInstructions.qr_data_url}
                      alt={`Mã QR chuyển ${formatPrice(completedOrder.paymentInstructions.amount)} đến ${completedOrder.paymentInstructions.bank_name}`}
                    />
                  ) : (
                    <p className="form-error" role="alert">
                      {completedOrder.paymentInstructions.qr_error ||
                        "Không thể tạo mã QR; vui lòng dùng thông tin tài khoản bên dưới."}
                    </p>
                  )}
                  <dl>
                    <div>
                      <dt>Ngân hàng</dt>
                      <dd>{completedOrder.paymentInstructions.bank_name}</dd>
                    </div>
                    <div>
                      <dt>Chủ tài khoản</dt>
                      <dd>{completedOrder.paymentInstructions.account_name}</dd>
                    </div>
                    <div>
                      <dt>Số tài khoản</dt>
                      <dd>{completedOrder.paymentInstructions.account_number}</dd>
                    </div>
                    <div>
                      <dt>Số tiền</dt>
                      <dd>{formatPrice(completedOrder.paymentInstructions.amount)}</dd>
                    </div>
                    <div>
                      <dt>Nội dung chuyển khoản</dt>
                      <dd>{completedOrder.paymentInstructions.transfer_content}</dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <p className="form-error" role="alert">
                  Đơn hàng đã được tạo nhưng chưa nhận được hướng dẫn chuyển
                  khoản. Vui lòng liên hệ cửa hàng và cung cấp mã đơn hàng.
                </p>
              )}
            </section>
          )}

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
        <button className="clear-btn" onClick={clear} disabled={submitting}>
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
                <Link
                  to={`/products/${product.id}`}
                  className="cart-product-cell"
                >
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
                  <button
                    onClick={() => changeQuantity(product.id, quantity - 1)}
                    disabled={submitting}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    onClick={() => changeQuantity(product.id, quantity + 1)}
                    disabled={submitting || quantity >= product.stock}
                  >
                    +
                  </button>
                </div>
              </td>
              <td>{formatPrice(product.price * quantity)}</td>
              <td>
                <button
                  className="link-btn"
                  onClick={() => remove(product.id)}
                  disabled={submitting}
                >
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
          onClick={() => !submitting && setShowCheckout(false)}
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
                disabled={submitting}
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
                  disabled={submitting}
                />
              </label>

              <label>
                Số điện thoại *
                <input
                  type="tel"
                  placeholder="0901234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={submitting}
                />
              </label>

              <label>
                Địa chỉ giao hàng *
                <input
                  type="text"
                  placeholder="Số nhà, đường, phường/xã, quận/huyện..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={submitting}
                />
              </label>

              <label>
                Phương thức thanh toán
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as "cod" | "bank")
                  }
                  disabled={submitting}
                >
                  <option value="cod">Thanh toán khi nhận hàng (COD)</option>
                  <option value="bank">Chuyển khoản ngân hàng</option>
                </select>
              </label>
              {paymentMethod === "bank" && (
                <p className="bank-transfer-hint">
                  Mã QR, số tiền và nội dung chuyển khoản sẽ hiển thị sau khi
                  tạo đơn hàng.
                </p>
              )}

              <label>
                Ghi chú (tùy chọn)
                <textarea
                  rows={2}
                  placeholder="Giao giờ hành chính..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={submitting}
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
                    disabled={submitting}
                  >
                    Hủy
                  </button>
                  <button type="submit" className="btn" disabled={submitting}>
                    {submitting ? "Đang lưu đơn..." : "Xác nhận đặt hàng"}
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