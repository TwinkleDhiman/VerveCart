import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Package,
  Truck,
  MapPin,
  XCircle,
  ArrowLeft,
} from 'lucide-react';
import api from '../../services/api';
import type { Order } from '../../types';
import { formatPrice, formatDate, ORDER_STATUS_META, FALLBACK_IMAGE } from '../../utils/format';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';

const TRACKING_STEPS = [
  { key: 'PENDING', label: 'Pending', icon: Clock },
  { key: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'PROCESSING', label: 'Processing', icon: Package },
  { key: 'SHIPPED', label: 'Shipped', icon: Truck },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: MapPin },
  { key: 'DELIVERED', label: 'Delivered', icon: CheckCircle2 },
];

export const OrderTrackingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.data.order);
    } catch (err: any) {
      showToast(err.message || 'Could not load order details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      const res = await api.patch(`/orders/${order.id}/status`, {
        orderStatus: 'CANCELLED',
      });
      setOrder(res.data.data.order);
      showToast('Order cancelled and stock restored.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not cancel order.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-72 rounded-3xl bg-[#F8FAFC] animate-pulse" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#273444]">Order not found</h1>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-[#FF6B5E]">
          ← Back to Orders
        </Link>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.PENDING;
  const currentStep = meta.stepIndex;
  const isCancelled = order.orderStatus === 'CANCELLED';
  const canCancel = ['PENDING', 'CONFIRMED'].includes(order.orderStatus);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#FF6B5E] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Order History
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444]">
            Order <span className="font-mono text-[#20B2AA]">{order.orderNumber}</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Placed on {formatDate(order.createdAt)}
            {order.estimatedDelivery && !isCancelled
              ? ` · Est. Delivery: ${formatDate(order.estimatedDelivery)}`
              : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${meta.bg} ${meta.text}`}>
            {meta.label}
          </span>
          {canCancel && (
            <Button
              variant="outline"
              size="sm"
              loading={cancelling}
              onClick={handleCancelOrder}
              className="border-red-200 text-red-600 hover:border-red-400 hover:text-red-600"
            >
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {/* Visual Order Tracking Timeline */}
      <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-card">
        <h2 className="font-display text-base font-bold text-[#273444] mb-6">
          Order Tracking Progress
        </h2>

        {isCancelled ? (
          <div className="flex items-center gap-3 rounded-2xl bg-red-50 border border-red-200 p-4 text-red-600">
            <XCircle className="w-6 h-6 shrink-0" />
            <div>
              <p className="text-sm font-bold">This order has been cancelled</p>
              <p className="text-xs">
                {order.paymentStatus === 'REFUNDED'
                  ? 'Your payment has been marked as refunded.'
                  : 'No payment was collected for this order.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
            {TRACKING_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const completed = idx <= currentStep;
              const active = idx === currentStep;
              return (
                <div key={step.key} className="relative flex flex-col items-center text-center">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all ${
                      active
                        ? 'border-[#FF6B5E] bg-[#FF6B5E] text-white ring-4 ring-[#FF6B5E]/20'
                        : completed
                          ? 'border-[#20B2AA] bg-[#20B2AA] text-white'
                          : 'border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <p
                    className={`mt-2 text-xs font-semibold ${
                      completed ? 'text-[#273444]' : 'text-[#64748B]'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Items + Shipping & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
          <h2 className="font-display text-base font-bold text-[#273444] mb-4">
            Order Items ({order.items.length})
          </h2>
          <div className="divide-y divide-[#F8FAFC]">
            {order.items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center gap-4 first:pt-0 last:pb-0">
                <img
                  src={item.productImage}
                  alt={item.productName}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                  }}
                  className="h-16 w-16 rounded-xl object-cover border border-[#E5E7EB] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.productId}`}
                    className="text-sm font-bold text-[#273444] hover:text-[#FF6B5E] truncate block"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Qty: {item.quantity} × {formatPrice(item.priceAtPurchase)}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#273444]">
                  {formatPrice(item.priceAtPurchase * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-[#273444] mb-3">
              Delivery Address
            </h2>
            <p className="text-sm font-semibold text-[#273444]">{order.shippingAddress.fullName}</p>
            <p className="text-xs text-[#64748B] mt-1">
              {order.shippingAddress.street}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
            </p>
            <p className="text-xs text-[#64748B] mt-2">Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-[#273444] mb-3">
              Payment Summary
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#64748B]">
                <span>Method</span>
                <span className="font-semibold text-[#273444]">
                  {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Payment Status</span>
                <span className="font-semibold text-[#20B2AA]">{order.paymentStatus}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[#20B2AA]">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#64748B]">
                <span>Shipping</span>
                <span>{order.shippingCost === 0 ? 'FREE' : formatPrice(order.shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E5E7EB] pt-2.5 text-base font-bold text-[#273444]">
                <span>Total</span>
                <span className="text-[#FF6B5E]">{formatPrice(order.finalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
