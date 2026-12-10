import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function normalizeDetailProduct(raw: any): Product {
  const categoryName =
    typeof raw.category === "string"
      ? raw.category
      : raw.category?.name || "Khác";

  return {
    ...raw,
    id: Number(raw.id),
    name: raw.name ?? "",
    price: Number(raw.price ?? 0),
    stock: Number(raw.stock ?? 0),
    category: categoryName,
    image: raw.image || raw.image_url || "",
    description: raw.description || "",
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
  const data = await res.json();
  const item = data?.data ?? data;
  if (!item || item.id === undefined) return null;
  return normalizeDetailProduct(item);
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();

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
    add(product, quantity);
    navigate("/cart");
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
                Mua ngay
              </button>
              <button
                className="btn btn-outline"
                onClick={() => add(product, quantity)}
              >
                Thêm vào giỏ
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