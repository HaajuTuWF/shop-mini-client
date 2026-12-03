import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProductsByCategory } from "../services/productService";

export default function CategoryPage() {
  const { name } = useParams();
  const categoryName = decodeURIComponent(name ?? "");

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getProductsByCategory(categoryName)
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoryName]);

  if (loading) return <p className="container status">Đang tải danh mục...</p>;
  if (error) return <p className="container status error">{error}</p>;

  return (
    <div>
      <div className="container breadcrumb">
        <Link to="/" className="back-link">
          ← Về trang chủ
        </Link>
      </div>
      <ProductList title={`Danh mục: ${categoryName}`} items={items} />
    </div>
  );
}