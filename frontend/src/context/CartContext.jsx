import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "velvet_paper_cart_v2";
const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((variantId, quantity = 1, maxStock = Infinity) => {
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    setItems((prev) => {
      const existing = prev.find((i) => i.variantId === variantId);
      if (existing) {
        const nextQty = Math.min(existing.quantity + qty, maxStock);
        return prev.map((i) => (i.variantId === variantId ? { ...i, quantity: nextQty } : i));
      }
      return [...prev, { variantId, quantity: Math.min(qty, maxStock) }];
    });
  }, []);

  const setQuantity = useCallback((variantId, quantity, maxStock = Infinity) => {
    const qty = Math.floor(Number(quantity) || 0);
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.variantId !== variantId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(qty, maxStock) } : i))
    );
  }, []);

  const removeItem = useCallback((variantId) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const syncWithQuote = useCallback((quotedItems) => {
    const next = quotedItems
      .filter((q) => q.quantity > 0)
      .map((q) => ({ variantId: q.variantId, quantity: q.quantity }));

    setItems((prev) => {
      const sameLength = prev.length === next.length;
      const sameValues =
        sameLength &&
        prev.every((p, idx) => p.variantId === next[idx].variantId && p.quantity === next[idx].quantity);
      return sameValues ? prev : next;
    });
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const count = useMemo(
    () => items.reduce((acc, item) => acc + (item.quantity || 0), 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, count, addItem, setQuantity, removeItem, syncWithQuote, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider.");
  return ctx;
}
