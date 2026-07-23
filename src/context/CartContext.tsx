"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";

// عنصر داخل محتويات البوكس كما يُحفظ في السلة
export interface CartBoxItem {
  productId: string;
  name: string;
  quantity: number;
  image?: string;
  price?: number;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
  selectedOptions?: Record<string, string>;
  unique?: boolean; // قطعة فريدة (مثل الكمة) — الكمية ثابتة 1
  musar?: boolean; // منتج مصار
  freeDelivery?: boolean; // توصيل مجاني إلى المكتب لهذا المنتج
  freeDeliveryHome?: boolean; // توصيل مجاني إلى المنزل لهذا المنتج
  boxItems?: CartBoxItem[]; // محتويات البوكس (إن كان المنتج بوكسًا)
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  keyOf: (
    item: Pick<CartItem, "productId" | "selectedOptions" | "boxItems">
  ) => string;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "naslah_cart";

function itemKey(
  item: Pick<CartItem, "productId" | "selectedOptions" | "boxItems">
): string {
  const opts = item.selectedOptions
    ? Object.entries(item.selectedOptions)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join("|")
    : "";
  // نُضمّن محتويات البوكس المختارة في المفتاح حتى تُعامَل الاختيارات المختلفة كأسطر منفصلة
  const box = item.boxItems?.length
    ? "#box:" +
      [...item.boxItems]
        .map((b) => `${b.productId}x${b.quantity}`)
        .sort()
        .join(",")
    : "";
  return `${item.productId}__${opts}${box}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, loaded]);

  const addItem: CartContextValue["addItem"] = (item, quantity = 1) => {
    setItems((prev) => {
      const key = itemKey(item);
      const idx = prev.findIndex((i) => itemKey(i) === key);
      if (idx !== -1) {
        if (item.unique) return prev; // قطعة فريدة موجودة مسبقًا
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { ...item, quantity: item.unique ? 1 : quantity }];
    });
  };

  const removeItem: CartContextValue["removeItem"] = (key) => {
    setItems((prev) => prev.filter((i) => itemKey(i) !== key));
  };

  const updateQuantity: CartContextValue["updateQuantity"] = (key, quantity) => {
    setItems((prev) =>
      prev
        .map((i) =>
          itemKey(i) === key ? { ...i, quantity: Math.max(1, quantity) } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const clear = () => setItems([]);

  const { count, total } = useMemo(() => {
    return items.reduce(
      (acc, i) => {
        const price = Number(i.price) || 0;
        const qty = Number(i.quantity) || 0;
        acc.count += qty;
        acc.total += price * qty;
        return acc;
      },
      { count: 0, total: 0 }
    );
  }, [items]);

  const value: CartContextValue = {
    items,
    count,
    total,
    addItem,
    removeItem,
    updateQuantity,
    clear,
    keyOf: itemKey,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
