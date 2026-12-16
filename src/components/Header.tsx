import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/useAuth";
import { useCart } from "../hooks/useCart";

export default function Header() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          Haaju<span>Shop</span>
        </Link>
        <nav className="nav">
          <NavLink to="/" end>
            Trang chủ
          </NavLink>
          <NavLink to="/about">Giới thiệu</NavLink>
          {user?.role === "admin" && <NavLink to="/admin">Quản trị</NavLink>}
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              <span className="account-name">
                {user.full_name || user.email}
              </span>
              <button className="account-button" onClick={handleLogout}>
                Đăng xuất
              </button>
            </>
          ) : (
            <Link to="/login" className="account-button">
              Đăng nhập
            </Link>
          )}
          <Link to="/cart" className="cart-link">
            🛒 Giỏ hàng ({count})
          </Link>
        </div>
      </div>
    </header>
  );
}