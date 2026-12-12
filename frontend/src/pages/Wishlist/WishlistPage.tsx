import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { formatPrice, FALLBACK_IMAGE } from '../../utils/format';
import { Button } from '../../components/common/Button';

export const WishlistPage: React.FC = () => {
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = async (productId: string) => {
    const added = await addToCart(productId, 1);
    if (added) {
      await removeFromWishlist(productId);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-48 rounded-2xl bg-[#F8FAFC] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444]">
            My Wishlist ({items.length})
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Save your favorites and move them to your cart anytime.
          </p>
        </div>
        <Link to="/products">
          <Button variant="outline" size="sm">
            Continue Shopping
          </Button>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-[#E5E7EB] bg-[#F8FAFC] p-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF1F0] text-[#FF6B5E]">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#273444]">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-[#64748B] mt-1 mb-5">
            Tap the heart icon on any product to save it here.
          </p>
          <Link to="/products">
            <Button variant="primary">Explore Products</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map(({ product }) => (
            <div
              key={product.id}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-card flex flex-col"
            >
              <Link
                to={`/products/${product.id}`}
                className="aspect-square overflow-hidden rounded-xl bg-[#F8FAFC] mb-3"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                  }}
                  className="h-full w-full object-cover hover:scale-105 transition-transform"
                />
              </Link>
              <span className="text-[11px] font-bold uppercase text-[#20B2AA]">
                {product.brand}
              </span>
              <Link
                to={`/products/${product.id}`}
                className="font-display text-sm font-bold text-[#273444] hover:text-[#FF6B5E] line-clamp-2 mt-0.5 mb-2"
              >
                {product.name}
              </Link>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-base font-bold text-[#273444]">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-xs text-[#64748B] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>

              <div className="mt-auto flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  disabled={product.stock <= 0}
                  onClick={() => handleMoveToCart(product.id)}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {product.stock <= 0 ? 'Out of Stock' : 'Move to Cart'}
                </Button>
                <button
                  type="button"
                  onClick={() => removeFromWishlist(product.id)}
                  className="rounded-xl border border-[#E5E7EB] p-2 text-[#64748B] hover:border-red-300 hover:text-red-500 transition-colors"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
