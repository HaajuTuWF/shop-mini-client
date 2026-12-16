import { Link, useNavigate } from "react-router";
import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../context/useAuth";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const { add } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const outOfStock = product.stock === 0;

  function handleAddToCart() {
    if (!user) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }
    add(product);
  }

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-image-wrapper">
        <img src={product.image} alt={product.name} />
        {outOfStock && <span className="out-of-stock-badge">Hết hàng</span>}
      </Link>
      <div className="product-body">
        <Link
          to={`/category/${encodeURIComponent(product.category)}`}
          className="product-category product-category-link"
        >
          {product.category}
        </Link>
        <Link to={`/products/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>
        <p className="product-price">{formatPrice(product.price)}</p>
        {outOfStock && <span className="badge-out">Hết hàng</span>}
        <button
          className="btn"
          disabled={outOfStock}
          onClick={handleAddToCart}
        >
          {outOfStock
            ? "Hết hàng"
            : user
              ? "Thêm vào giỏ"
              : "Đăng nhập để mua"}
        </button>
      </div>
    </div>
  );
}