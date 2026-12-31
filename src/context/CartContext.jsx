import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { computeCartSummary } from '../utils/format';

const CART_STORAGE_KEY = 'dailybasket_cart_v1';
const CartContext = createContext(null);

function loadStoredCart() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadStoredCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    const qty = Math.max(1, Number(quantity) || 1);
    setItems((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        const nextQty = Math.min(product.stock ?? 99, existing.quantity + qty);
        return prev.map((i) => (i._id === product._id ? { ...i, quantity: nextQty } : i));
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          discountPrice: product.discountPrice ?? null,
          image: product.images?.[0] || '/images/products/placeholder.png',
          stock: product.stock ?? 99,
          unit: product.unit || 'each',
          quantity: Math.min(product.stock ?? 99, qty),
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    const nextQty = Number(quantity);
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((i) => i._id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i._id === productId
          ? { ...i, quantity: Math.min(i.stock ?? 99, Math.max(1, nextQty)) }
          : i
      )
    );
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((i) => i._id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const summary = useMemo(() => computeCartSummary(items), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...summary,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
