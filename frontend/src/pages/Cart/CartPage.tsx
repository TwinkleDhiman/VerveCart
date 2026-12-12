import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  ArrowRight,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import type { Coupon } from '../../types';
import { formatPrice, FALLBACK_IMAGE } from '../../utils/format';
import { Button } from '../../components/common/Button';

export const CartPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { cart, loading, updateQuantity, removeItem, applyCouponCode, couponCode } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState(couponCode || '');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    api
      .get('/coupons')
      .then((res) => setAvailableCoupons(res.data.data.coupons || []))
      .catch(() => {});
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF1F0] text-[#FF6B5E]">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#273444]">
          Sign in to view your shopping cart
        </h1>
        <p className="text-sm text-[#64748B] mt-2 mb-6">
          Your cart syncs automatically across sessions once you log in.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/login" state={{ from: '/cart' }}>
            <Button variant="primary">Sign In</Button>
          </Link>
          <Link to="/products">
            <Button variant="outline">Browse Products</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (loading && !cart) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-64 rounded-2xl bg-[#F8FAFC] animate-pulse" />
      </div>
    );
  }

  const items = cart?.items || [];
  const summary = cart?.summary;

  const handleApplyCoupon = async (codeToApply?: string) => {
    const code = (codeToApply ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setApplyingCoupon(true);
    try {
      await api.post('/coupons/validate', {
        code,
        subtotal: summary?.subtotal || 0,
      });
      setCouponInput(code);
      await applyCouponCode(code);
      showToast(`Coupon ${code} applied!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Invalid coupon code.', 'error');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = async () => {
    setCouponInput('');
    await applyCouponCode(null);
    showToast('Coupon removed.', 'info');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E9F8F7] text-[#20B2AA]">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#273444]">Your cart is empty</h1>
        <p className="text-sm text-[#64748B] mt-2 mb-6">
          Looks like you haven't added anything yet. Explore our latest finds!
        </p>
        <Link to="/products">
          <Button variant="primary">Start Shopping</Button>
        </Link>
      </div>
    );
  }

  const freeShippingRemaining = Math.max(
    0,
    (summary?.freeShippingThreshold || 99) - ((summary?.subtotal || 0) - (summary?.couponDiscount || 0))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444] mb-6">
        Shopping Cart ({cart?.itemCount || 0} items)
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {/* Free Shipping Progress */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 flex items-center gap-3">
            <Truck className="w-5 h-5 text-[#20B2AA] shrink-0" />
            <div className="flex-1 text-sm">
              {freeShippingRemaining === 0 ? (
                <span className="font-semibold text-[#20B2AA]">
                  You've unlocked FREE standard shipping!
                </span>
              ) : (
                <span className="text-[#273444]">
                  Add <strong className="text-[#FF6B5E]">{formatPrice(freeShippingRemaining)}</strong>{' '}
                  more to qualify for free shipping!
                </span>
              )}
            </div>
          </div>

          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-card"
            >
              <Link
                to={`/products/${item.product.id}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                  }}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold uppercase text-[#20B2AA]">
                  {item.product.brand}
                </p>
                <Link
                  to={`/products/${item.product.id}`}
                  className="font-display text-base font-bold text-[#273444] hover:text-[#FF6B5E] line-clamp-1"
                >
                  {item.product.name}
                </Link>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-bold text-[#273444]">
                    {formatPrice(item.product.price)}
                  </span>
                  {item.product.originalPrice > item.product.price && (
                    <span className="text-xs text-[#64748B] line-through">
                      {formatPrice(item.product.originalPrice)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  {item.product.stock} available in stock
                </p>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F8FAFC]">
                <div className="inline-flex items-center rounded-xl border border-[#E5E7EB] bg-[#F8FAFC]">
                  <button
                    type="button"
                    disabled={item.quantity <= 1}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-2 text-[#273444] hover:bg-white disabled:opacity-40 rounded-l-xl"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-[#273444]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={item.quantity >= item.product.stock}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-2 text-[#273444] hover:bg-white disabled:opacity-40 rounded-r-xl"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[75px]">
                  <div className="text-sm font-bold text-[#273444]">
                    {formatPrice(item.lineTotal)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="p-2 text-[#64748B] hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#20B2AA] hover:underline"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary & Coupon */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card sticky top-28">
            <h2 className="font-display text-lg font-bold text-[#273444] mb-4">
              Order Summary
            </h2>

            {/* Coupon Input */}
            <div className="mb-5">
              <label className="text-xs font-semibold text-[#64748B] block mb-1.5">
                Have a promo code?
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-9 pr-3 py-2 text-sm uppercase focus:bg-white focus:border-[#20B2AA] focus:outline-none"
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  loading={applyingCoupon}
                  onClick={() => handleApplyCoupon()}
                >
                  Apply
                </Button>
              </div>

              {summary?.appliedCoupon && (
                <div className="mt-2 flex items-center justify-between rounded-xl bg-[#EEF8F3] px-3 py-1.5 text-xs font-semibold text-[#2F855A]">
                  <span>Applied: {summary.appliedCoupon.code}</span>
                  <button type="button" onClick={handleRemoveCoupon} aria-label="Remove coupon">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {availableCoupons.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {availableCoupons.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className="rounded-lg border border-dashed border-[#20B2AA] bg-[#E9F8F7] px-2 py-1 text-[11px] font-bold text-[#273444] hover:bg-[#20B2AA] hover:text-white transition-colors"
                      title={c.description}
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-[#E5E7EB] pt-4 text-sm">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#273444]">
                  {formatPrice(summary?.subtotal || 0)}
                </span>
              </div>

              {(summary?.productSavings || 0) > 0 && (
                <div className="flex justify-between text-[#78C6A3]">
                  <span>Catalog Discount Savings</span>
                  <span className="font-semibold">-{formatPrice(summary?.productSavings || 0)}</span>
                </div>
              )}

              {(summary?.couponDiscount || 0) > 0 && (
                <div className="flex justify-between text-[#20B2AA]">
                  <span>Coupon Discount</span>
                  <span className="font-semibold">-{formatPrice(summary?.couponDiscount || 0)}</span>
                </div>
              )}

              <div className="flex justify-between text-[#64748B]">
                <span>Shipping</span>
                <span className="font-semibold text-[#273444]">
                  {(summary?.shippingCost || 0) === 0 ? (
                    <span className="text-[#20B2AA]">FREE</span>
                  ) : (
                    formatPrice(summary?.shippingCost || 0)
                  )}
                </span>
              </div>

              <div className="flex justify-between border-t border-[#E5E7EB] pt-3 text-base font-bold text-[#273444]">
                <span>Total Payable</span>
                <span className="text-lg text-[#FF6B5E]">
                  {formatPrice(summary?.finalAmount || 0)}
                </span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              className="mt-6"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
