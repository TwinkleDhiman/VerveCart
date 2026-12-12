import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Plus,
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  Tag,
} from 'lucide-react';
import api from '../../services/api';
import type { Address, PaymentMethod } from '../../types';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice, FALLBACK_IMAGE } from '../../utils/format';
import { Button } from '../../components/common/Button';

export const CheckoutPage: React.FC = () => {
  const { cart, couponCode, fetchCart, applyCouponCode } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('ONLINE_MOCK');
  const [placingOrder, setPlacingOrder] = useState(false);

  // Coupon quick input on checkout
  const [promoInput, setPromoInput] = useState(couponCode || '');

  // New Address Form
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    isDefault: true,
  });

  // Mock Card UI state (simulated, never persisted or sent as raw secrets)
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvc, setCardCvc] = useState('424');

  // Unique idempotency key per checkout session to block duplicate clicks/submissions
  const idempotencyKey = useMemo(
    () => `chk-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    []
  );

  const loadAddresses = async () => {
    try {
      const res = await api.get('/addresses');
      const list: Address[] = res.data.data.addresses || [];
      setAddresses(list);
      if (list.length > 0 && !selectedAddressId) {
        const def = list.find((a) => a.isDefault) || list[0];
        setSelectedAddressId(def.id);
      } else if (list.length === 0) {
        setShowAddressForm(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const items = cart?.items || [];
  const summary = cart?.summary;

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/addresses', addrForm);
      const saved: Address = res.data.data.address;
      setAddresses((prev) => [saved, ...prev]);
      setSelectedAddressId(saved.id);
      setShowAddressForm(false);
      setAddrForm({
        label: 'Home',
        fullName: '',
        phone: '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'United States',
        isDefault: false,
      });
      showToast('Delivery address saved!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not save address.', 'error');
    }
  };

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    try {
      await api.post('/coupons/validate', { code, subtotal: summary?.subtotal || 0 });
      await applyCouponCode(code);
      showToast(`Coupon ${code} applied!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Invalid coupon.', 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      showToast('Please select or add a delivery address.', 'error');
      return;
    }
    if (items.length === 0) {
      showToast('Your cart is empty.', 'error');
      return;
    }

    setPlacingOrder(true);
    try {
      const payload = {
        addressId: selectedAddressId,
        paymentMethod,
        couponCode: summary?.appliedCoupon?.code || null,
        idempotencyKey,
        mockPaymentDetails:
          paymentMethod === 'ONLINE_MOCK'
            ? { cardLast4: cardNumber.slice(-4) || '4242', simulatedSuccess: true }
            : undefined,
      };
      const res = await api.post('/orders', payload);
      const createdOrder = res.data.data.order;
      await applyCouponCode(null);
      await fetchCart(null);
      showToast('Order confirmed! Thank you for shopping with VerveCart.', 'success');
      navigate(`/order-confirmation/${createdOrder.id}`, { state: { order: createdOrder } });
    } catch (err: any) {
      showToast(err.message || 'Order placement failed.', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#273444]">
          Nothing to checkout yet
        </h1>
        <p className="text-sm text-[#64748B] mt-2 mb-6">
          Add some products to your shopping cart before proceeding to checkout.
        </p>
        <Link to="/products">
          <Button variant="primary">Browse Products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444] mb-6">
        Secure Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Address & Payment */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Delivery Address */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#273444] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#FF6B5E]" />
                1. Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowAddressForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#20B2AA] hover:underline"
              >
                <Plus className="w-4 h-4" />
                {showAddressForm ? 'Cancel' : 'Add New Address'}
              </button>
            </div>

            {addresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {addresses.map((addr) => {
                  const selected = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`text-left rounded-2xl border p-4 transition-all ${
                        selected
                          ? 'border-[#20B2AA] bg-[#E9F8F7]/50 ring-2 ring-[#20B2AA]/20'
                          : 'border-[#E5E7EB] bg-white hover:border-[#4DA8DA]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="rounded-full bg-white border border-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-bold text-[#273444]">
                          {addr.label}
                        </span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-[#20B2AA]" />}
                      </div>
                      <p className="text-sm font-bold text-[#273444] mt-1">{addr.fullName}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {addr.street}, {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">{addr.phone}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {showAddressForm && (
              <form
                onSubmit={handleSaveAddress}
                className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-5 space-y-3"
              >
                <h3 className="text-sm font-bold text-[#273444]">Add Delivery Address</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Address Label (e.g. Home, Office)"
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm focus:border-[#20B2AA] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Full Name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm focus:border-[#20B2AA] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Phone Number"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm focus:border-[#20B2AA] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Street Address"
                    value={addrForm.street}
                    onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm focus:border-[#20B2AA] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm focus:border-[#20B2AA] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="State / Province"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm focus:border-[#20B2AA] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Postal Code"
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm focus:border-[#20B2AA] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Country"
                    value={addrForm.country}
                    onChange={(e) => setAddrForm({ ...addrForm, country: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm focus:border-[#20B2AA] focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="secondary" size="sm">
                  Save & Select Address
                </Button>
              </form>
            )}
          </div>

          {/* 2. Payment Method */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-[#273444] flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-[#4DA8DA]" />
              2. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('ONLINE_MOCK')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                  paymentMethod === 'ONLINE_MOCK'
                    ? 'border-[#4DA8DA] bg-[#EDF6FB]/60 ring-2 ring-[#4DA8DA]/20'
                    : 'border-[#E5E7EB] hover:border-[#4DA8DA]'
                }`}
              >
                <CreditCard className="w-5 h-5 text-[#4DA8DA] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-[#273444]">Online Payment (Sandbox Demo)</p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Instant simulated card authorization — no real charges.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                  paymentMethod === 'COD'
                    ? 'border-[#20B2AA] bg-[#E9F8F7]/60 ring-2 ring-[#20B2AA]/20'
                    : 'border-[#E5E7EB] hover:border-[#20B2AA]'
                }`}
              >
                <Banknote className="w-5 h-5 text-[#20B2AA] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-[#273444]">Cash on Delivery</p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Pay with cash or contactless terminal when your package arrives.
                  </p>
                </div>
              </button>
            </div>

            {paymentMethod === 'ONLINE_MOCK' && (
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#273444]">Sandbox Payment Gateway (Demo Flow)</span>
                  <span className="rounded-full bg-[#FFF8E7] px-2.5 py-0.5 font-bold text-[#B7791F]">
                    Test Mode
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="Card Number"
                    className="sm:col-span-2 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="CVC"
                      className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card sticky top-28">
            <h2 className="font-display text-lg font-bold text-[#273444] mb-4">
              Review Order ({items.length})
            </h2>

            <div className="max-h-60 overflow-y-auto space-y-3 mb-5 pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                    }}
                    className="h-12 w-12 rounded-xl object-cover border border-[#E5E7EB] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#273444] truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-[#64748B]">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-bold text-[#273444]">
                    {formatPrice(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Promo code"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-8 pr-3 py-2 text-xs uppercase focus:bg-white focus:border-[#20B2AA] focus:outline-none"
                />
              </div>
              <Button type="button" variant="outline" size="sm" onClick={handleApplyPromo}>
                Apply
              </Button>
            </div>

            <div className="space-y-2.5 border-t border-[#E5E7EB] pt-4 text-sm">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#273444]">
                  {formatPrice(summary?.subtotal || 0)}
                </span>
              </div>
              {(summary?.couponDiscount || 0) > 0 && (
                <div className="flex justify-between text-[#20B2AA]">
                  <span>Coupon ({summary?.appliedCoupon?.code})</span>
                  <span className="font-semibold">
                    -{formatPrice(summary?.couponDiscount || 0)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#64748B]">
                <span>Shipping</span>
                <span className="font-semibold text-[#273444]">
                  {(summary?.shippingCost || 0) === 0
                    ? 'FREE'
                    : formatPrice(summary?.shippingCost || 0)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E5E7EB] pt-3 text-base font-bold text-[#273444]">
                <span>Final Payable</span>
                <span className="text-lg text-[#FF6B5E]">
                  {formatPrice(summary?.finalAmount || 0)}
                </span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              loading={placingOrder}
              onClick={handlePlaceOrder}
              className="mt-6"
            >
              <ShieldCheck className="w-4 h-4" />
              Confirm & Place Order
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
