import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Product } from "../data/products";
import type { CartItem } from "../utils/cart";
import {
  addToCart,
  calcTotal,
  countItems,
  removeFromCart,
  updateQuantity,
} from "../utils/cart";

export type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (product: Product, quantity?: number) => void;
  changeQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

export const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "shopmini-cart";

function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value: CartContextValue = {
    items,
    count: countItems(items),
    total: calcTotal(items),
    add: (product, quantity = 1) =>
      setItems((prev) => addToCart(prev, product, quantity)),
    changeQuantity: (id, quantity) =>
      setItems((prev) => updateQuantity(prev, id, quantity)),
    remove: (id) => setItems((prev) => removeFromCart(prev, id)),
    clear: () => setItems([]),
  };

  return <CartContext value={value}>{children}</CartContext>;
}