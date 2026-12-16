import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../context/useAuth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function normalizeDetailProduct(raw: unknown): Product | null {
  if (!raw || typeof raw !== "object" || !("id" in raw)) return null;
  const record = raw as Record<string, unknown>;
  const categoryName =
    typeof record.category === "string"
      ? record.category
      : record.category &&
          typeof record.category === "object" &&
          "name" in record.category &&
          typeof record.category.name === "string"
        ? record.category.name
        : "Khác";

  return {
    id: Number(record.id),
    name: typeof record.name === "string" ? record.name : "",
    price: Number(record.price ?? 0),
    stock: Number(record.stock ?? 0),
    category: categoryName,
    image:
      typeof record.image === "string"
        ? record.image
        : typeof record.image_url === "string"
          ? record.image_url
          : "",
    description:
      typeof record.description === "string" ? record.description : "",
  };
}

async function fetchProductDetailById(id: string): Promise<Product | null> {
  const res = await fetch(`${API_URL}/api/products/${encodeURIComponent(id)}`);
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(
      errBody.message || `Không tải được chi tiết sản phẩm (HTTP ${res.status})`
    );
  }
  const data: unknown = await res.json();
  const item =
    data && typeof data === "object" && "data" in data ? data.data : data;
  return normalizeDetailProduct(item);
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let cancelled = false;

    async function loadDetail() {
      if (!id) {
        setProduct(undefined);
        setRelatedProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setQuantity(1);

      try {
        const current = await fetchProductDetailById(id);
        if (cancelled) return;

        setProduct(current ?? undefined);

        if (current) {
          const all = await getProducts();
          if (cancelled) return;

          const related = all
            .filter(
              (p) =>
                p.category === current.category && Number(p.id) !== Number(current.id)
            )
            .slice(0, 3);
          setRelatedProducts(related);
        } else {
          setRelatedProducts([]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Không thể kết nối tới máy chủ API"
          );
          setProduct(undefined);
          setRelatedProducts([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDetail();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p className="container status">Đang tải...</p>;
  if (error) return <p className="container status error">{error}</p>;

  if (!product) {
    return (
      <div className="container status">
        <p>Không tìm thấy sản phẩm.</p>
        <Link to="/" className="back-link">
          ← Về trang chủ
        </Link>
      </div>
    );
  }

  const handleBuy = () => {
    if (!user) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }
    add(product, quantity);
    navigate("/cart");
  };

  const handleAddToCart = () => {
    if (!user) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }
    add(product, quantity);
  };

  return (
    <>
      <div className="container detail">
        <img src={product.image} alt={product.name} />
        <div className="detail-info">
          <Link
            to={`/category/${encodeURIComponent(product.category)}`}
            className="product-category product-category-link"
          >
            {product.category}
          </Link>
          <h1>{product.name}</h1>
          <p className="product-price detail-price">
            {formatPrice(product.price)}
          </p>
          <p className="detail-desc">{product.description}</p>
          <p>Còn lại: {product.stock} sản phẩm</p>

          {product.stock > 0 ? (
            <div className="detail-actions">
              <input
                type="number"
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setQuantity(
                    Math.max(1, Math.min(product.stock, val || 1))
                  );
                }}
              />
              <button className="btn" onClick={handleBuy}>
                {user ? "Mua ngay" : "Đăng nhập để mua"}
              </button>
              <button
                className="btn btn-outline"
                onClick={handleAddToCart}
              >
                {user ? "Thêm vào giỏ" : "Đăng nhập để mua"}
              </button>
            </div>
          ) : (
            <span className="badge-out">Hết hàng</span>
          )}
        </div>
      </div>

      <div className="related-section">
        <ProductList title="Sản phẩm tương tự" items={relatedProducts} />
      </div>
    </>
  );
}