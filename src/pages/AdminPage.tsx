import { useState } from "react";
import AdminCategories from "../components/admin/AdminCategories";
import AdminDashboard from "../components/admin/AdminDashboard";
import AdminOrders from "../components/admin/AdminOrders";
import AdminProducts from "../components/admin/AdminProducts";
import AdminUsers from "../components/admin/AdminUsers";
import { useAuth } from "../context/useAuth";

const adminSections = [
  { id: "dashboard", label: "Tổng quan" },
  { id: "products", label: "Sản phẩm" },
  { id: "categories", label: "Danh mục" },
  { id: "orders", label: "Đơn hàng" },
  { id: "users", label: "Tài khoản" },
] as const;

type AdminSection = (typeof adminSections)[number]["id"];

export default function AdminPage() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] =
    useState<AdminSection>("dashboard");

  return (
    <section className="container admin-page">
      <header className="admin-page-heading">
        <div>
          <p className="auth-eyebrow">HaajuShop · Khu vực quản trị</p>
          <h1>Quản Trị</h1>
          <p>
            Xin chào{user?.full_name ? `, ${user.full_name}` : ""} ·{" "}
            {user?.email}
          </p>
        </div>
      </header>

      <nav className="admin-tabs" aria-label="Các chức năng quản trị">
        {adminSections.map((section) => (
          <button
            key={section.id}
            className={activeSection === section.id ? "active" : ""}
            aria-current={activeSection === section.id ? "page" : undefined}
            onClick={() => setActiveSection(section.id)}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <div className="admin-panel">
        {activeSection === "dashboard" && <AdminDashboard />}
        {activeSection === "products" && <AdminProducts />}
        {activeSection === "categories" && <AdminCategories />}
        {activeSection === "orders" && <AdminOrders />}
        {activeSection === "users" && <AdminUsers />}
      </div>
    </section>
  );
}
