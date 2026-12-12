function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

const FREE_SHIPPING_THRESHOLD = 99;
const STANDARD_SHIPPING_FEE = 7.99;

function calculateShipping(subtotalAfterDiscount) {
  if (subtotalAfterDiscount <= 0) return 0;
  return subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

function calculateCouponDiscount(coupon, subtotal) {
  if (!coupon || subtotal <= 0) return 0;
  let discount = 0;
  if (coupon.discountType === 'PERCENTAGE') {
    discount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maximumDiscount !== null && coupon.maximumDiscount !== undefined) {
      discount = Math.min(discount, coupon.maximumDiscount);
    }
  } else {
    discount = coupon.discountValue;
  }
  return roundMoney(Math.min(discount, subtotal));
}

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `VC-${datePart}-${randomPart}`;
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

module.exports = {
  roundMoney,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  calculateShipping,
  calculateCouponDiscount,
  generateOrderNumber,
  slugify,
};
