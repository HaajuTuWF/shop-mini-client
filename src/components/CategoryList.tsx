import type { Product } from "../data/products";

type Props = {
  items: Product[];
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
};

export default function CategoryList({
  items,
  selectedCategory = "",
  onSelectCategory,
}: Props) {
  const categories = Array.from(new Set(items.map((p) => p.category)));

  return (
    <section className="container category-section">
      <h2 className="section-title">Danh mục sản phẩm</h2>
      <div className="category-list">
        {categories.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              className={`category-chip ${isActive ? "active" : ""}`}
              onClick={() =>
                onSelectCategory?.(isActive ? "" : category)
              }
            >
              {category}
            </button>
          );
        })}
      </div>
    </section>
  );
}