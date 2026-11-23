import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { MenuItem } from "../lib/types";

export interface CartLine {
  item: MenuItem;
  qty: number;
}

interface Cart {
  slug: string | null;
  restaurantName: string;
  lines: CartLine[];
}

interface CartValue extends Cart {
  count: number;
  total: number;
  add: (slug: string, restaurantName: string, item: MenuItem) => void;
  setQty: (itemId: string, qty: number) => void;
  clear: () => void;
}

const KEY = "supamenu.cart";
const EMPTY: Cart = { slug: null, restaurantName: "", lines: [] };

const load = (): Cart => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "") as Cart;
  } catch {
    return EMPTY;
  }
};

const CartContext = createContext<CartValue | null>(null);

/** One cart at a time; adding a dish from a different restaurant starts a fresh cart. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const value = useMemo<CartValue>(
    () => ({
      ...cart,
      count: cart.lines.reduce((s, l) => s + l.qty, 0),
      total: cart.lines.reduce((s, l) => s + l.qty * l.item.price, 0),
      add: (slug, restaurantName, item) =>
        setCart((c) => {
          const base = c.slug === slug ? c : { slug, restaurantName, lines: [] };
          const existing = base.lines.find((l) => l.item._id === item._id);
          return {
            ...base,
            lines: existing
              ? base.lines.map((l) => (l.item._id === item._id ? { ...l, qty: Math.min(50, l.qty + 1) } : l))
              : [...base.lines, { item, qty: 1 }],
          };
        }),
      setQty: (id, qty) =>
        setCart((c) => ({
          ...c,
          lines: qty <= 0 ? c.lines.filter((l) => l.item._id !== id) : c.lines.map((l) => (l.item._id === id ? { ...l, qty: Math.min(50, qty) } : l)),
        })),
      clear: () => setCart(EMPTY),
    }),
    [cart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
