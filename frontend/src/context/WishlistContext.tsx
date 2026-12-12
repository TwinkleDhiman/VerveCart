import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import type { WishlistItem } from '../types';

interface WishlistContextValue {
  items: WishlistItem[];
  wishlistIds: Set<string>;
  loading: boolean;
  fetchWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/wishlist');
      setItems(res.data.data.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const wishlistIds = new Set(items.map((i) => i.productId));

  const toggleWishlist = async (productId: string) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save items to your wishlist.', 'info');
      return;
    }
    try {
      if (wishlistIds.has(productId)) {
        await api.delete(`/wishlist/${productId}`);
        setItems((prev) => prev.filter((i) => i.productId !== productId));
        showToast('Removed from wishlist.', 'info');
      } else {
        await api.post('/wishlist', { productId });
        await fetchWishlist();
        showToast('Saved to wishlist!', 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Could not update wishlist.', 'error');
    }
  };

  const removeFromWishlist = async (productId: string) => {
    try {
      await api.delete(`/wishlist/${productId}`);
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      showToast('Removed from wishlist.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not remove item.', 'error');
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        wishlistIds,
        loading,
        fetchWishlist,
        toggleWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
