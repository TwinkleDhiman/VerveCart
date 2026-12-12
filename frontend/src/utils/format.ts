export function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#F8FAFC"/><rect x="210" y="200" width="180" height="160" rx="16" fill="#E5E7EB"/><circle cx="265" cy="255" r="18" fill="#CBD5E1"/><path d="M225 340l55-55 40 38 30-26 35 43H225z" fill="#94A3B8"/><text x="300" y="405" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#64748B">VerveCart</text></svg>`
  );

export const ORDER_STATUS_META: Record<
  string,
  { label: string; bg: string; text: string; stepIndex: number }
> = {
  PENDING: { label: 'Pending', bg: 'bg-[#FFF8E7]', text: 'text-[#B7791F]', stepIndex: 0 },
  CONFIRMED: { label: 'Confirmed', bg: 'bg-[#EDF6FB]', text: 'text-[#2B6CB0]', stepIndex: 1 },
  PROCESSING: { label: 'Processing', bg: 'bg-[#FFF1F0]', text: 'text-[#FF6B5E]', stepIndex: 2 },
  SHIPPED: { label: 'Shipped', bg: 'bg-[#E9F8F7]', text: 'text-[#1A9891]', stepIndex: 3 },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    bg: 'bg-[#FFF8E7]',
    text: 'text-[#B7791F]',
    stepIndex: 4,
  },
  DELIVERED: { label: 'Delivered', bg: 'bg-[#EEF8F3]', text: 'text-[#2F855A]', stepIndex: 5 },
  CANCELLED: { label: 'Cancelled', bg: 'bg-red-50', text: 'text-red-600', stepIndex: -1 },
};
