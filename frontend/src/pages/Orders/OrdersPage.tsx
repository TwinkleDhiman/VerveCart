import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Search, ArrowRight, ShoppingBag } from 'lucide-react';
import api from '../../services/api';
import type { Order } from '../../types';
import { formatPrice, formatDate, ORDER_STATUS_META, FALLBACK_IMAGE } from '../../utils/format';
import { Button } from '../../components/common/Button';

export const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [trackCode, setTrackCode] = useState('');

  useEffect(() => {
    api
      .get('/orders')
      .then((res) => setOrders(res.data.data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleTrackLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackCode.trim();
    if (!cleaned) return;
    navigate(`/orders/${encodeURIComponent(cleaned)}`);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
        <div className="h-32 rounded-2xl bg-[#F8FAFC] animate-pulse" />
        <div className="h-32 rounded-2xl bg-[#F8FAFC] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444]">
            My Orders & Tracking
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Track live delivery progress or review past purchases.
          </p>
        </div>

        <form onSubmit={handleTrackLookup} className="flex gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Enter Order Number (VC-...)"
              className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-9 pr-3 py-2 text-sm focus:bg-white focus:border-[#20B2AA] focus:outline-none w-56"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            Track
          </Button>
        </form>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-[#E5E7EB] bg-[#F8FAFC] p-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9F8F7] text-[#20B2AA]">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#273444]">No orders yet</h2>
          <p className="text-sm text-[#64748B] mt-1 mb-5">
            Once you place an order, you can track every step right here.
          </p>
          <Link to="/products">
            <Button variant="primary">Browse Products</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.PENDING;
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-card hover:shadow-cardHover transition-shadow"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F8FAFC]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF6FB] text-[#4DA8DA]">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#273444] font-mono">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Placed {formatDate(order.createdAt)} · {order.items.length} item(s)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${meta.bg} ${meta.text}`}
                    >
                      {meta.label}
                    </span>
                    <span className="font-display text-base font-bold text-[#273444]">
                      {formatPrice(order.finalAmount)}
                    </span>
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 overflow-x-auto">
                    {order.items.slice(0, 4).map((item) => (
                      <img
                        key={item.id}
                        src={item.productImage}
                        alt={item.productName}
                        title={item.productName}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                        }}
                        className="h-12 w-12 rounded-xl object-cover border border-[#E5E7EB] shrink-0"
                      />
                    ))}
                    {order.items.length > 4 && (
                      <span className="text-xs font-semibold text-[#64748B] pl-1">
                        +{order.items.length - 4} more
                      </span>
                    )}
                  </div>

                  <Link to={`/orders/${order.id}`}>
                    <Button variant="outline" size="sm">
                      View Details & Track
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
