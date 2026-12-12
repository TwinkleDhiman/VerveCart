import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Truck,
  Minus,
  Plus,
  Star,
  ChevronRight,
} from 'lucide-react';
import api from '../../services/api';
import type { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice, formatDate, FALLBACK_IMAGE } from '../../utils/format';
import { RatingStars } from '../../components/common/RatingStars';
import { ProductCard } from '../../components/products/ProductCard';
import { Button } from '../../components/common/Button';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submittingCart, setSubmittingCart] = useState(false);

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.get(`/products/${id}`);
      const p: Product = res.data.data.product;
      setProduct(p);
      setRelated(res.data.data.relatedProducts || []);
      const gallery = Array.isArray(p.images) && p.images.length > 0 ? p.images : [p.image];
      setActiveImage(gallery[0]);
      setQuantity(1);
    } catch (err: any) {
      showToast(err.message || 'Product not found.', 'error');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-square rounded-3xl bg-[#F8FAFC]" />
          <div className="space-y-4 py-4">
            <div className="h-4 w-24 bg-[#E5E7EB] rounded" />
            <div className="h-8 w-3/4 bg-[#E5E7EB] rounded" />
            <div className="h-6 w-32 bg-[#E5E7EB] rounded" />
            <div className="h-24 w-full bg-[#F8FAFC] rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const gallery =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image];
  const isWishlisted = wishlistIds.has(product.id);
  const outOfStock = product.stock <= 0;
  const specsEntries = product.specs ? Object.entries(product.specs) : [];

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }
    setSubmittingCart(true);
    await addToCart(product.id, quantity);
    setSubmittingCart(false);
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }
    setSubmittingCart(true);
    const ok = await addToCart(product.id, quantity);
    setSubmittingCart(false);
    if (ok) {
      navigate('/checkout');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/products/${product.id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      showToast('Thank you! Your review has been saved.', 'success');
      setReviewComment('');
      await loadProduct();
    } catch (err: any) {
      showToast(err.message || 'Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#64748B] mb-6">
        <Link to="/" className="hover:text-[#FF6B5E]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-[#FF6B5E]">Products</Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/products?category=${product.category.slug}`} className="hover:text-[#FF6B5E]">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#273444] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#E5E7EB] bg-[#F8FAFC]">
            <img
              src={activeImage || product.image}
              alt={product.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
              }}
              className="h-full w-full object-cover"
            />
            {product.discountPercentage > 0 && (
              <span className="absolute top-4 left-4 rounded-full bg-[#FF6B5E] px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                Save {product.discountPercentage}%
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                    activeImage === imgUrl
                      ? 'border-[#FF6B5E] shadow-sm'
                      : 'border-[#E5E7EB] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center gap-3 mb-2">
            <span className="rounded-full bg-[#E9F8F7] px-3 py-1 text-xs font-bold text-[#20B2AA]">
              {product.brand}
            </span>
            {product.category && (
              <span className="text-xs font-medium text-[#64748B]">
                {product.category.name}
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444] leading-tight mb-3">
            {product.name}
          </h1>

          <div className="flex items-center gap-4 mb-5">
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="md" />
            <span className="text-xs text-[#64748B]">{product.soldCount} sold</span>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB] p-5 mb-6">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-[#273444]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-base text-[#64748B] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {product.discountPercentage > 0 && (
                <span className="rounded-full bg-[#EEF8F3] px-2.5 py-0.5 text-xs font-bold text-[#2F855A]">
                  {product.discountPercentage}% OFF
                </span>
              )}
            </div>
            <p
              className={`mt-2 text-xs font-semibold ${
                outOfStock ? 'text-[#FF6B5E]' : 'text-[#20B2AA]'
              }`}
            >
              {outOfStock
                ? 'Currently Out of Stock'
                : `In Stock — ${product.stock} unit(s) ready to ship`}
            </p>
          </div>

          <p className="text-sm sm:text-base text-[#64748B] leading-relaxed mb-6">
            {product.description}
          </p>

          {/* Quantity + Action Buttons */}
          <div className="space-y-4 mb-6">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-[#273444]">Quantity:</span>
              <div className="inline-flex items-center rounded-xl border border-[#E5E7EB] bg-white">
                <button
                  type="button"
                  disabled={quantity <= 1 || outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#273444] hover:bg-[#F8FAFC] disabled:opacity-40 rounded-l-xl"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold text-[#273444]">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= product.stock || outOfStock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="p-2.5 text-[#273444] hover:bg-[#F8FAFC] disabled:opacity-40 rounded-r-xl"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={outOfStock}
                loading={submittingCart}
                onClick={handleAddToCart}
              >
                <ShoppingBag className="w-5 h-5" />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                disabled={outOfStock || submittingCart}
                onClick={handleBuyNow}
              >
                <Zap className="w-5 h-5" />
                Buy Now
              </Button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex items-center justify-center rounded-xl border px-4 py-3.5 transition-colors shrink-0 ${
                  isWishlisted
                    ? 'border-[#FF6B5E] bg-[#FFF1F0] text-[#FF6B5E]'
                    : 'border-[#E5E7EB] bg-white text-[#64748B] hover:border-[#FF6B5E] hover:text-[#FF6B5E]'
                }`}
                aria-label="Toggle Wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-[#FF6B5E]' : ''}`} />
              </button>
            </div>
          </div>

          {/* Delivery Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#E5E7EB]">
            <div className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] p-3">
              <Truck className="w-5 h-5 text-[#20B2AA] shrink-0" />
              <div className="text-xs">
                <p className="font-semibold text-[#273444]">Free Delivery $99+</p>
                <p className="text-[#64748B]">Estimated 3-5 business days</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] p-3">
              <ShieldCheck className="w-5 h-5 text-[#4DA8DA] shrink-0" />
              <div className="text-xs">
                <p className="font-semibold text-[#273444]">Genuine Warranty</p>
                <p className="text-[#64748B]">30-day easy returns included</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Reviews */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Specifications */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-[#273444] mb-4">
              Product Specifications
            </h2>
            {specsEntries.length === 0 ? (
              <p className="text-sm text-[#64748B]">Standard manufacturer specifications.</p>
            ) : (
              <dl className="divide-y divide-[#F8FAFC]">
                {specsEntries.map(([key, val]) => (
                  <div key={key} className="py-3 flex justify-between gap-4 text-sm">
                    <dt className="font-medium text-[#64748B]">{key}</dt>
                    <dd className="font-semibold text-[#273444] text-right">{String(val)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-[#273444] mb-4">
              Customer Reviews ({product.reviews?.length || 0})
            </h2>

            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="mb-6 rounded-xl bg-[#F8FAFC] p-4 border border-[#E5E7EB]">
                <p className="text-sm font-semibold text-[#273444] mb-2">Write a Review</p>
                <div className="flex items-center gap-1.5 mb-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? 'fill-[#FFC857] text-[#FFC857]'
                            : 'fill-[#E5E7EB] text-[#E5E7EB]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  className="w-full rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm focus:border-[#20B2AA] focus:outline-none mb-3"
                />
                <Button type="submit" size="sm" variant="secondary" loading={submittingReview}>
                  Submit Review
                </Button>
              </form>
            ) : (
              <p className="text-sm text-[#64748B] mb-5">
                <Link to="/login" className="text-[#FF6B5E] font-semibold hover:underline">
                  Sign in
                </Link>{' '}
                to share a review for this item.
              </p>
            )}

            <div className="space-y-4">
              {!product.reviews || product.reviews.length === 0 ? (
                <p className="text-sm text-[#64748B]">No reviews yet. Be the first to review!</p>
              ) : (
                product.reviews.map((rev) => (
                  <div key={rev.id} className="border-t border-[#F8FAFC] pt-4 first:border-t-0 first:pt-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-[#273444]">{rev.user.name}</span>
                      <span className="text-xs text-[#64748B]">{formatDate(rev.createdAt)}</span>
                    </div>
                    <RatingStars rating={rev.rating} />
                    <p className="text-sm text-[#64748B] mt-2">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-[#273444] mb-6">
            Related Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
