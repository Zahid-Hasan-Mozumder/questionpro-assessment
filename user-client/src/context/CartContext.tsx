'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartService } from '@/api/cart.service';
import { useAuth } from './AuthContext';
import { CartItem, CartSummary } from '@/types/cart';

interface CartContextType {
  items: CartItem[];
  summary: CartSummary | null;
  loading: boolean;
  refreshCart: () => Promise<void>;
  addItem: (groceryItemId: string, quantity: number) => Promise<void>;
  updateItem: (itemId: string, updates: { quantity?: number; isChecked?: boolean }) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [summary, setSummary] = useState<CartSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const { user, loading: authLoading } = useAuth();

  const refreshCart = async () => {
    if (authLoading || !user) {
      setItems([]);
      setSummary(null);
      return;
    }

    setLoading(true);
    try {
      // Per spec: on any cart view, call BOTH getCart and getSummary
      const [cartData, summaryData] = await Promise.all([
        cartService.getCart(),
        cartService.getSummary(),
      ]);
      setItems(cartData?.items || []);
      setSummary(summaryData);
    } catch (error: any) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setItems([]);
        setSummary(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      refreshCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  const addItem = async (groceryItemId: string, quantity: number) => {
    await cartService.addItem({ groceryItemId, quantity });
    await refreshCart();
  };

  // Per spec: on any cart operation (update/remove/etc), call the mutation then getSummary
  const updateItem = async (itemId: string, updates: { quantity?: number; isChecked?: boolean }) => {
    await cartService.updateItem(itemId, updates);
    // Refresh both cart items AND summary
    await refreshCart();
  };

  const removeItem = async (itemId: string) => {
    await cartService.removeItem(itemId);
    // Refresh both cart items AND summary
    await refreshCart();
  };

  const clearCart = async () => {
    await cartService.clearCart();
    await refreshCart();
  };

  const totalItems = items.length;

  return (
    <CartContext.Provider value={{
      items,
      summary,
      loading,
      refreshCart,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      totalItems,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
