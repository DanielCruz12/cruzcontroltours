// Slice del carrito de la tienda: estado local con persistencia en
// localStorage. El pedido se cierra por WhatsApp (sin backend).
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type CartItem = {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
  qty: number;
};

export type CartToast = {
  key: number;
  title: string;
  qty: number;
};

export type CartState = {
  items: CartItem[];
  /** true cuando ya se leyó localStorage (evita parpadeos). */
  hydrated: boolean;
  /** Último producto agregado (lo muestra <CartToast />). */
  toast: CartToast | null;
  toastSeq: number;
};

const STORAGE_KEY = "cct-cart-v1";
const MAX_QTY = 99;

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.subtitle === "string" &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.image === "string" &&
    typeof item.qty === "number" &&
    Number.isInteger(item.qty) &&
    item.qty >= 1 &&
    item.qty <= MAX_QTY
  );
}

function loadCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed.filter((entry) => {
      if (!isCartItem(entry) || seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    });
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Sin almacenamiento: el carrito igual funciona en memoria.
  }
}

const initialState: CartState = {
  items: [],
  hydrated: false,
  toast: null,
  toastSeq: 0,
};

export type AddItemPayload = Omit<CartItem, "qty"> & { qty?: number };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    /** Lee localStorage una vez al montar (ver <CartHydrator />). */
    hydrate(state) {
      if (state.hydrated) return;
      state.items = loadCart();
      state.hydrated = true;
    },
    addItem(state, action: PayloadAction<AddItemPayload>) {
      const { qty = 1, ...product } = action.payload;
      const amount = Math.min(MAX_QTY, Math.max(1, Math.floor(qty)));
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.qty = Math.min(MAX_QTY, existing.qty + amount);
      } else {
        state.items.push({ ...product, qty: amount });
      }
      saveCart(state.items);
      const line = state.items.find((item) => item.id === product.id);
      state.toastSeq += 1;
      state.toast = {
        key: state.toastSeq,
        title: product.title,
        qty: line?.qty ?? amount,
      };
    },
    dismissToast(state) {
      state.toast = null;
    },
    setQty(state, action: PayloadAction<{ id: string; qty: number }>) {
      const { id, qty } = action.payload;
      if (qty <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        const item = state.items.find((entry) => entry.id === id);
        if (item) item.qty = Math.min(MAX_QTY, Math.floor(qty));
      }
      saveCart(state.items);
    },
    removeItem(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
      saveCart(state.items);
    },
    clearCart(state) {
      state.items = [];
      saveCart(state.items);
    },
  },
});

export const { hydrate, addItem, setQty, removeItem, clearCart, dismissToast } =
  cartSlice.actions;

export default cartSlice.reducer;

// Selectores (estado mínimo para no importar el RootState aquí).
export const selectCartItems = (state: { cart: CartState }) => state.cart.items;
export const selectCartToast = (state: { cart: CartState }) => state.cart.toast;
export const selectCartHydrated = (state: { cart: CartState }) =>
  state.cart.hydrated;
export const selectCartCount = (state: { cart: CartState }) =>
  state.cart.items.reduce((total, item) => total + item.qty, 0);
export const selectCartTotal = (state: { cart: CartState }) =>
  state.cart.items.reduce((total, item) => total + item.qty * item.price, 0);
