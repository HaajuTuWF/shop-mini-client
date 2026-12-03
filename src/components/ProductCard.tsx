import { Link } from "react-router";
import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const { add } = useCart();
  const outOfStock = product.stock === 0;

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
          onClick={() => add(product)}
        >
          {outOfStock ? "Hết hàng" : "Thêm vào giỏ"}
        </button>
      </div>
    </div>
  );
}