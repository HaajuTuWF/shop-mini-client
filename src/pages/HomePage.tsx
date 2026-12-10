import { useEffect, useState } from "react";
import Banner from "../components/Banner";
import CategoryList from "../components/CategoryList";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { filterProducts, getCategories } from "../utils/product";
import type { SortOrder } from "../utils/product";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError("");
      try {
        const data = await getProducts();
        if (active) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          const message =
            err instanceof Error
              ? err.message
              : "Không thể kết nối tới máy chủ API";
          setError(message);
          setProducts([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="container status">Đang tải sản phẩm từ hệ thống...</p>;
  }

  if (error) {
    return (
      <p className="container status error">
        Lỗi tải dữ liệu: {error} (Kiểm tra server tại http://localhost:4000)
      </p>
    );
  }

  const isFiltering = Boolean(
    keyword.trim() || category || sort || inStockOnly
  );

  const visibleProducts = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
  }).filter((p) => (inStockOnly ? p.stock > 0 : true));

  const cheapProducts = filterProducts(products, {
    maxPrice: 300000,
    sort: "asc",
  });
  const electronics = filterProducts(products, { category: "Điện tử" });
  const lowStockProducts = products.filter(
    (p) => p.stock >= 1 && p.stock <= 5
  );

  return (
    <>
      <Banner />
      <div id="products">
        <CategoryList items={products} />

        <SearchBar
          keyword={keyword}
          category={category}
          sort={sort}
          inStockOnly={inStockOnly}
          categories={getCategories(products)}
          onKeywordChange={setKeyword}
          onCategoryChange={setCategory}
          onSortChange={setSort}
          onInStockOnlyChange={setInStockOnly}
        />

        {isFiltering ? (
          <ProductList title="Kết quả lọc sản phẩm" items={visibleProducts} />
        ) : (
          <>
            <ProductList title="Sản phẩm nổi bật" items={products} />
            <ProductList title="Giá dưới 300.000 đ" items={cheapProducts} />
            <ProductList title="Đồ điện tử" items={electronics} />
            <ProductList
              title="Sản phẩm sắp hết hàng"
              items={lowStockProducts}
            />
          </>
        )}
      </div>
    </>
  );
}