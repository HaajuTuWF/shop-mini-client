import { Navigate, Route, Routes, useLocation } from "react-router";
import type { ReactNode } from "react";
import Layout from "./components/Layout";
import AuthPage from "./pages/AuthPage";
import AdminPage from "./pages/AdminPage";
import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CategoryPage from "./pages/CategoryPage";
import CartPage from "./pages/CartPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import { useAuth } from "./context/useAuth";
import "./App.css";

function AdminRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="container status">Đang kiểm tra quyền truy cập...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return <AdminPage />;
}

function AuthenticatedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="container status">Đang kiểm tra phiên đăng nhập...</p>;
  }
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}${location.hash}` }}
        replace
      />
    );
  }
  return children;
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<AuthPage mode="login" />} />
        <Route path="register" element={<AuthPage mode="register" />} />
        <Route path="admin" element={<AdminRoute />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="category/:name" element={<CategoryPage />} />
        <Route
          path="cart"
          element={
            <AuthenticatedRoute>
              <CartPage />
            </AuthenticatedRoute>
          }
        />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;