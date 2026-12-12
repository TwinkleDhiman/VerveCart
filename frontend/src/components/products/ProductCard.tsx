import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import type { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, FALLBACK_IMAGE } from '../../utils/format';
import { RatingStars } from '../common/RatingStars';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isWishlisted = wishlistIds.has(product.id);
  const outOfStock = product.stock <= 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (outOfStock || adding) return;
    setAdding(true);
    const ok = await addToCart(product.id, 1);
    setAdding(false);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product.id);
  };

  return (
    <div className="group relative flex flex-col rounded-2xl border border-[#E5E7EB] bg-white p-3.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-cardHover">
      <Link to={`/products/${product.id}`} className="relative block overflow-hidden rounded-xl bg-[#F8FAFC] aspect-square mb-3.5">
        <img
          src={product.image}
          alt={product.name}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {product.discountPercentage > 0 && (
            <span className="inline-flex items-center rounded-full bg-[#FF6B5E] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              -{product.discountPercentage}%
            </span>
          )}
          {product.isTrending && (
            <span className="inline-flex items-center rounded-full bg-[#FFC857] px-2.5 py-0.5 text-[11px] font-bold text-[#273444] shadow-sm">
              Trending
            </span>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 backdrop-blur-sm transition-all shadow-sm ${
            isWishlisted
              ? 'border-[#FF6B5E]/30 text-[#FF6B5E]'
              : 'border-[#E5E7EB] text-[#64748B] hover:text-[#FF6B5E]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#FF6B5E]' : ''}`} />
        </button>

        {outOfStock && (
          <div className="absolute inset-x-0 bottom-0 bg-white/90 backdrop-blur-sm py-1.5 text-center text-xs font-semibold text-[#FF6B5E]">
            Out of Stock
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#20B2AA]">
            {product.brand}
          </span>
          <span
            className={`text-[11px] font-medium ${
              outOfStock
                ? 'text-[#FF6B5E]'
                : product.stock <= 10
                  ? 'text-[#D97706]'
                  : 'text-[#78C6A3]'
            }`}
          >
            {outOfStock
              ? 'Sold out'
              : product.stock <= 10
                ? `Only ${product.stock} left`
                : 'In Stock'}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="font-display text-sm font-semibold text-[#273444] line-clamp-2 hover:text-[#FF6B5E] transition-colors mb-1.5"
        >
          {product.name}
        </Link>

        <div className="mb-3">
          <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-[#F8FAFC]">
          <div>
            <div className="text-base font-bold text-[#273444]">
              {formatPrice(product.price)}
            </div>
            {product.originalPrice > product.price && (
              <div className="text-xs text-[#64748B] line-through">
                {formatPrice(product.originalPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={handleAddToCart}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
              outOfStock
                ? 'bg-[#F8FAFC] text-[#64748B] cursor-not-allowed border border-[#E5E7EB]'
                : justAdded
                  ? 'bg-[#78C6A3] text-white'
                  : 'bg-[#FF6B5E] text-white hover:bg-[#F25548] shadow-sm active:scale-95'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                {adding ? 'Adding...' : 'Add'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
