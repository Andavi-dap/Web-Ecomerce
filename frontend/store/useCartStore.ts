import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  slug: string;
}

interface CartState {
  items: CartItem[];
  addItem: (product: { id: number; name: string; price: number; slug: string }) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
  syncWithBackend: (token: string) => Promise<void>;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product) =>
        set((state) => {
          const existing = state.items.find((item) => item.id === product.id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
              ),
            };
          }
          return { items: [...state.items, { ...product, quantity: 1 }] };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      clearCart: () => set({ items: [] }),
      syncWithBackend: async (token: string) => {
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
          // Send local items to backend
          for (const item of get().items) {
            await fetch(`${apiUrl}/cart`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({ product_id: item.id, quantity: item.quantity }),
            });
          }
          // Fetch merged cart from backend
          const res = await fetch(`${apiUrl}/cart`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
          const backendCart = await res.json();
          if (Array.isArray(backendCart)) {
            set({
              items: backendCart.map((i: any) => ({
                id: i.product.id,
                name: i.product.name,
                price: i.product.price,
                slug: i.product.slug,
                quantity: i.quantity,
              })),
            });
          }
        } catch (e) {
          console.error('Cart sync failed', e);
        }
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
