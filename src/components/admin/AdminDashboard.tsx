import { useCallback, useEffect, useState } from "react";
import {
  adminService,
  type AdminDashboardData,
} from "../../services/adminService";
import { formatAdminDate, formatPrice, orderStatusLabel } from "./adminFormatting";

export default function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const dashboard = await adminService.getDashboard();
      setData(dashboard);
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Không thể tải dữ liệu tổng quan"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService
      .getDashboard()
      .then((dashboard) => {
        if (!active) return;
        setData(dashboard);
        setError("");
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Không thể tải dữ liệu tổng quan"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="admin-message">Đang tải tổng quan...</p>;
  }
  if (error) {
    return <p className="admin-message admin-error">{error}</p>;
  }
  if (!data) return null;

  const stats = [
    { label: "Sản phẩm", value: data.product_count },
    { label: "Danh mục", value: data.category_count },
    { label: "Tài khoản", value: data.user_count },
    { label: "Đơn hàng", value: data.order_count },
    { label: "Đơn chờ xử lý", value: data.pending_order_count },
    {
      label: "Doanh thu đơn hoàn tất",
      value: formatPrice(data.completed_revenue),
    },
  ];

  return (
    <div className="admin-content">
      <div className="admin-section-heading">
        <div>
          <h2>Tổng quan cửa hàng</h2>
          <p>Doanh thu được tính từ các đơn đã hoàn tất.</p>
        </div>
        <button className="btn btn-outline" onClick={() => void load()}>
          Làm mới
        </button>
      </div>

      <div className="admin-stat-grid">
        {stats.map((stat) => (
          <article className="admin-stat-card" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </div>

      <section className="admin-subsection">
        <h3>Đơn hàng gần đây</h3>
        {data.recent_orders.length === 0 ? (
          <p className="admin-message">Chưa có đơn hàng.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Ngày tạo</th>
                  <th>Trạng thái</th>
                  <th>Tổng tiền</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer_name}</td>
                    <td>{formatAdminDate(order.created_at)}</td>
                    <td>{orderStatusLabel(order.status)}</td>
                    <td>{formatPrice(order.total_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
