import { create } from 'zustand';
import { ScreenId, CartItem } from './types';

interface AppState {
  currentScreen: ScreenId;
  setCurrentScreen: (screen: ScreenId) => void;

  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateCartQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: () => number;

  selectedCustomerId: string | null;
  setSelectedCustomerId: (id: string | null) => void;

  unreadCount: number;
  setUnreadCount: (count: number) => void;

  kitchenStation: string;
  setKitchenStation: (station: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentScreen: 'customer-menu',
  setCurrentScreen: (screen) => set({ currentScreen: screen }),

  cart: [],
  addToCart: (item) =>
    set((state) => {
      const existing = state.cart.find((c) => c.id === item.id);
      if (existing) {
        return {
          cart: state.cart.map((c) =>
            c.id === item.id ? { ...c, quantity: c.quantity + item.quantity } : c
          ),
        };
      }
      return { cart: [...state.cart, item] };
    }),
  removeFromCart: (id) =>
    set((state) => ({ cart: state.cart.filter((c) => c.id !== id) })),
  updateCartQuantity: (id, quantity) =>
    set((state) => ({
      cart:
        quantity <= 0
          ? state.cart.filter((c) => c.id !== id)
          : state.cart.map((c) => (c.id === id ? { ...c, quantity } : c)),
    })),
  clearCart: () => set({ cart: [] }),
  cartTotal: () => get().cart.reduce((sum, item) => sum + item.price * item.quantity, 0),

  selectedCustomerId: null,
  setSelectedCustomerId: (id) => set({ selectedCustomerId: id }),

  unreadCount: 3,
  setUnreadCount: (count) => set({ unreadCount: count }),

  kitchenStation: 'all',
  setKitchenStation: (station) => set({ kitchenStation: station }),
}));