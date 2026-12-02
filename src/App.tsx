import { useState } from "react";
import Header from "./components/Header";
import Banner from "./components/Banner";
import CategoryList from "./components/CategoryList";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import CartPanel from "./components/CartPanel";
import Footer from "./components/Footer";
import { products } from "./data/products";
import type { Product } from "./data/products";
import { filterProducts, getCategories } from "./utils/product";
import type { SortOrder } from "./utils/product";
import {
  addToCart,
  countItems,
  removeFromCart,
  updateQuantity,
} from "./utils/cart";
import type { CartItem } from "./utils/cart";
import "./App.css";

function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showCart, setShowCart] = useState(false);

  // Kiểm tra người dùng có đang tìm kiếm / lọc hay không
  const isFiltering = Boolean(
    keyword.trim() || category || sort || inStockOnly
  );

  // Danh sách dùng cho Lab 3 (khi tìm kiếm / lọc)
  const visibleProducts = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
  }).filter((p) => (inStockOnly ? p.stock > 0 : true));

  // Các khu sản phẩm từ Lab 2
  const cheapProducts = filterProducts(products, {
    maxPrice: 300000,
    sort: "asc",
  });
  const electronics = filterProducts(products, { category: "Điện tử" });
  const lowStockProducts = products.filter(
    (p) => p.stock >= 1 && p.stock <= 5
  );

  const handleAdd = (product: Product) => {
    setCart((prev) => addToCart(prev, product));
    setShowCart(true);
  };

  const handleChangeQuantity = (productId: number, quantity: number) => {
    setCart((prev) => updateQuantity(prev, productId, quantity));
  };

  const handleRemove = (productId: number) => {
    setCart((prev) => removeFromCart(prev, productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  return (
    <>
      <Header
        cartCount={countItems(cart)}
        onCartClick={() => setShowCart(!showCart)}
      />
      <Banner />
      <main id="products">
        <CategoryList
          items={products}
          selectedCategory={category}
          onSelectCategory={setCategory}
        />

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
          <ProductList
            title="Kết quả lọc sản phẩm"
            items={visibleProducts}
            onAdd={handleAdd}
          />
        ) : (
          <>
            <ProductList
              title="Sản phẩm nổi bật"
              items={products}
              onAdd={handleAdd}
            />
            <ProductList
              title="Giá dưới 300.000 đ"
              items={cheapProducts}
              onAdd={handleAdd}
            />
            <ProductList
              title="Đồ điện tử"
              items={electronics}
              onAdd={handleAdd}
            />
            <ProductList
              title="Sản phẩm sắp hết hàng"
              items={lowStockProducts}
              onAdd={handleAdd}
            />
          </>
        )}
      </main>
      {showCart && (
        <CartPanel
          items={cart}
          onChangeQuantity={handleChangeQuantity}
          onRemove={handleRemove}
          onClear={handleClearCart}
          onClose={() => setShowCart(false)}
        />
      )}
      <Footer />
    </>
  );
}

export default App;