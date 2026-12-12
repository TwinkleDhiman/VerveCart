const prisma = require('../config/prisma');
const { AppError } = require('../utils/errors');
const { calculateCouponDiscount, calculateShipping, roundMoney } = require('../utils/money');

async function validateCouponForUser(userId, code, explicitSubtotal) {
  const normalizedCode = code.trim().toUpperCase();
  const coupon = await prisma.coupon.findUnique({
    where: { code: normalizedCode },
  });

  if (!coupon) {
    throw new AppError('Invalid coupon code.', 404);
  }

  if (!coupon.isActive) {
    throw new AppError('This coupon is no longer active.', 400);
  }

  if (coupon.expiryDate <= new Date()) {
    throw new AppError('This coupon has expired.', 400);
  }

  let subtotal = explicitSubtotal;
  if (subtotal === undefined && userId) {
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });
    subtotal = cart
      ? roundMoney(cart.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0))
      : 0;
  }

  subtotal = roundMoney(subtotal || 0);

  if (subtotal < coupon.minimumOrderValue) {
    throw new AppError(
      `Minimum order value of $${coupon.minimumOrderValue.toFixed(2)} is required for ${coupon.code}.`,
      400
    );
  }

  const discountAmount = calculateCouponDiscount(coupon, subtotal);
  const subtotalAfterDiscount = roundMoney(Math.max(0, subtotal - discountAmount));
  const shippingCost = calculateShipping(subtotalAfterDiscount);
  const finalAmount = roundMoney(subtotalAfterDiscount + shippingCost);

  return {
    coupon: {
      id: coupon.id,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minimumOrderValue: coupon.minimumOrderValue,
      maximumDiscount: coupon.maximumDiscount,
      expiryDate: coupon.expiryDate,
    },
    subtotal,
    discountAmount,
    shippingCost,
    finalAmount,
  };
}

async function listActiveCoupons() {
  return prisma.coupon.findMany({
    where: {
      isActive: true,
      expiryDate: { gt: new Date() },
    },
    orderBy: { minimumOrderValue: 'asc' },
  });
}

module.exports = { validateCouponForUser, listActiveCoupons };
