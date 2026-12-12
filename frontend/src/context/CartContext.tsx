import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import type { Cart } from '../types';

interface CartContextValue {
  cart: Cart | null;
  loading: boolean;
  couponCode: string | null;
  itemCount: number;
  fetchCart: (coupon?: string | null) => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  applyCouponCode: (code: string | null) => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState<string | null>(null);

  const fetchCart = useCallback(
    async (overrideCoupon?: string | null) => {
      if (!isAuthenticated) {
        setCart(null);
        return;
      }
      const activeCoupon = overrideCoupon !== undefined ? overrideCoupon : couponCode;
      try {
        setLoading(true);
        const query = activeCoupon ? `?coupon=${encodeURIComponent(activeCoupon)}` : '';
        const res = await api.get(`/cart${query}`);
        setCart(res.data.data.cart);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, couponCode]
  );

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setCart(null);
      setCouponCode(null);
    }
  }, [isAuthenticated, fetchCart]);

  const addToCart = async (productId: string, quantity = 1) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your cart.', 'info');
      return false;
    }
    try {
      const res = await api.post('/cart', { productId, quantity });
      setCart(res.data.data.cart);
      if (couponCode) {
        await fetchCart(couponCode);
      }
      showToast('Added to your shopping cart!', 'success');
      return true;
    } catch (err: any) {
      showToast(err.message || 'Could not add item to cart.', 'error');
      return false;
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    try {
      const res = await api.put(`/cart/${itemId}`, { quantity });
      setCart(res.data.data.cart);
      if (couponCode) {
        await fetchCart(couponCode);
      }
    } catch (err: any) {
      showToast(err.message || 'Could not update quantity.', 'error');
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      const res = await api.delete(`/cart/${itemId}`);
      setCart(res.data.data.cart);
      if (couponCode) {
        await fetchCart(couponCode);
      }
      showToast('Item removed from cart.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not remove item.', 'error');
    }
  };

  const applyCouponCode = async (code: string | null) => {
    setCouponCode(code);
    await fetchCart(code);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        couponCode,
        itemCount: cart?.itemCount || 0,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        applyCouponCode,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
