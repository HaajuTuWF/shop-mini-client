import { useCallback, useEffect, useState } from "react";
import {
  adminService,
  type AdminOrder,
} from "../../services/adminService";
import {
  formatAdminDate,
  formatPrice,
  ORDER_STATUS_OPTIONS,
} from "./adminFormatting";

export default function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const orderRows = await adminService.getOrders();
      setOrders(orderRows);
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Không thể tải đơn hàng"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService
      .getOrders()
      .then((orderRows) => {
        if (!active) return;
        setOrders(orderRows);
        setError("");
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Không thể tải đơn hàng"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function changeStatus(orderId: number, status: string) {
    setSavingId(orderId);
    setError("");
    try {
      const updated = await adminService.updateOrderStatus(orderId, status);
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? updated : order))
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Không thể cập nhật trạng thái đơn hàng"
      );
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="admin-content">
      <div className="admin-section-heading">
        <div>
          <h2>Quản lý đơn hàng</h2>
          <p>Xem thông tin giao hàng, sản phẩm và cập nhật trạng thái.</p>
        </div>
        <button className="btn btn-outline" onClick={() => void load()}>
          Làm mới
        </button>
      </div>

      {error && <p className="admin-message admin-error">{error}</p>}
      {loading ? (
        <p className="admin-message">Đang tải đơn hàng...</p>
      ) : orders.length === 0 ? (
        <p className="admin-message">Chưa có đơn hàng.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table admin-orders-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Ngày tạo</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>
                    <strong>{order.customer_name}</strong>
                    <small className="admin-cell-secondary">
                      {order.customer_phone}
                    </small>
                  </td>
                  <td>{formatAdminDate(order.created_at)}</td>
                  <td>{formatPrice(order.total_amount)}</td>
                  <td>
                    <select
                      aria-label={`Trạng thái đơn hàng ${order.id}`}
                      value={order.status}
                      disabled={savingId === order.id}
                      onChange={(event) =>
                        void changeStatus(order.id, event.target.value)
                      }
                    >
                      {ORDER_STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {savingId === order.id && (
                      <small className="admin-cell-secondary">Đang lưu...</small>
                    )}
                  </td>
                  <td>
                    <details className="admin-order-details">
                      <summary>Xem</summary>
                      <div>
                        <p>
                          <strong>Địa chỉ:</strong> {order.customer_address}
                        </p>
                        <p>
                          <strong>Thanh toán:</strong>{" "}
                          {order.payment_method === "bank"
                            ? "Chuyển khoản"
                            : "COD"}
                        </p>
                        {order.note && (
                          <p>
                            <strong>Ghi chú:</strong> {order.note}
                          </p>
                        )}
                        <ul>
                          {(order.order_items || []).map((item) => (
                            <li key={item.id}>
                              {item.product_name} × {item.quantity} —{" "}
                              {formatPrice(item.subtotal)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
