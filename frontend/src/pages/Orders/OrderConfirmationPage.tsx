import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight, Truck } from 'lucide-react';
import api from '../../services/api';
import type { Order } from '../../types';
import { formatPrice, formatDate, FALLBACK_IMAGE } from '../../utils/format';
import { Button } from '../../components/common/Button';

export const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const initialOrder = (location.state as { order?: Order } | null)?.order || null;

  const [order, setOrder] = useState<Order | null>(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);

  useEffect(() => {
    if (!order && id) {
      api
        .get(`/orders/${id}`)
        .then((res) => setOrder(res.data.data.order))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [id, order]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="h-64 rounded-3xl bg-[#F8FAFC] animate-pulse" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#273444]">Order not found</h1>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-[#FF6B5E]">
          View all your orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="rounded-3xl border border-[#E5E7EB] bg-white p-8 shadow-card text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EEF8F3] text-[#20B2AA]">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <span className="inline-block rounded-full bg-[#E9F8F7] px-3.5 py-1 text-xs font-bold text-[#20B2AA] mb-2">
          ORDER CONFIRMED
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444]">
          Thank You for Your Order!
        </h1>
        <p className="text-sm text-[#64748B] mt-2">
          Order Reference:{' '}
          <strong className="text-[#273444] font-mono">{order.orderNumber}</strong>
        </p>
        {order.estimatedDelivery && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#4DA8DA]">
            <Truck className="w-4 h-4" />
            Estimated Delivery: {formatDate(order.estimatedDelivery)}
          </p>
        )}

        <div className="mt-8 text-left rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#273444]">Items Ordered</h2>
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-[#E5E7EB]">
              <img
                src={item.productImage}
                alt={item.productName}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                }}
                className="h-12 w-12 rounded-lg object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#273444] truncate">{item.productName}</p>
                <p className="text-xs text-[#64748B]">
                  Qty: {item.quantity} × {formatPrice(item.priceAtPurchase)}
                </p>
              </div>
              <span className="text-sm font-bold text-[#273444]">
                {formatPrice(item.priceAtPurchase * item.quantity)}
              </span>
            </div>
          ))}

          <div className="pt-3 border-t border-[#E5E7EB] space-y-1.5 text-sm">
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#20B2AA]">
                <span>Discount ({order.couponCode})</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#64748B]">
              <span>Shipping</span>
              <span>{order.shippingCost === 0 ? 'FREE' : formatPrice(order.shippingCost)}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-[#273444] pt-1">
              <span>Total Paid ({order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online'})</span>
              <span className="text-[#FF6B5E]">{formatPrice(order.finalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
          <Link to={`/orders/${order.id}`}>
            <Button variant="secondary" size="lg">
              <Package className="w-4 h-4" />
              Track Order Progress
            </Button>
          </Link>
          <Link to="/products">
            <Button variant="primary" size="lg">
              Continue Shopping
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
