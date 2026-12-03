import { Link, NavLink } from "react-router";
import { useCart } from "../hooks/useCart";

export default function Header() {
  const { count } = useCart();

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
        </nav>
        <Link to="/cart" className="cart-link">
          🛒 Giỏ hàng ({count})
        </Link>
      </div>
    </header>
  );
}