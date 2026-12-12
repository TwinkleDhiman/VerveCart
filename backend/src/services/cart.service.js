const prisma = require('../config/prisma');
const { AppError } = require('../utils/errors');
const {
  roundMoney,
  calculateShipping,
  calculateCouponDiscount,
  FREE_SHIPPING_THRESHOLD,
} = require('../utils/money');

async function ensureCart(userId) {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
            },
          },
        },
        orderBy: { id: 'asc' },
      },
    },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: { select: { id: true, name: true, slug: true } },
              },
            },
          },
        },
      },
    });
  }

  return cart;
}

async function buildCartResponse(userId, couponCode = null) {
  const cart = await ensureCart(userId);

  let subtotal = 0;
  let totalSavingsFromProducts = 0;
  let itemCount = 0;

  const items = cart.items.map((item) => {
    const lineTotal = roundMoney(item.product.price * item.quantity);
    const originalLineTotal = roundMoney(item.product.originalPrice * item.quantity);
    subtotal = roundMoney(subtotal + lineTotal);
    totalSavingsFromProducts = roundMoney(totalSavingsFromProducts + (originalLineTotal - lineTotal));
    itemCount += item.quantity;

    return {
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      lineTotal,
      product: item.product,
    };
  });

  let couponDiscount = 0;
  let appliedCoupon = null;

  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: couponCode.trim().toUpperCase() },
    });
    if (
      coupon &&
      coupon.isActive &&
      coupon.expiryDate > new Date() &&
      subtotal >= coupon.minimumOrderValue
    ) {
      couponDiscount = calculateCouponDiscount(coupon, subtotal);
      appliedCoupon = {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount: couponDiscount,
      };
    }
  }

  const subtotalAfterDiscount = roundMoney(Math.max(0, subtotal - couponDiscount));
  const shippingCost = calculateShipping(subtotalAfterDiscount);
  const finalAmount = roundMoney(subtotalAfterDiscount + shippingCost);

  return {
    id: cart.id,
    items,
    itemCount,
    summary: {
      subtotal,
      productSavings: totalSavingsFromProducts,
      couponDiscount,
      appliedCoupon,
      shippingCost,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      finalAmount,
    },
  };
}

async function addItem(userId, productId, quantity) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  if (product.stock <= 0) {
    throw new AppError('This product is currently out of stock.', 400);
  }

  const cart = await ensureCart(userId);
  const existingItem = cart.items.find((i) => i.productId === productId);
  const nextQuantity = (existingItem ? existingItem.quantity : 0) + quantity;

  if (nextQuantity > product.stock) {
    throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: nextQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        quantity,
      },
    });
  }

  return buildCartResponse(userId);
}

async function updateItemQuantity(userId, itemId, quantity) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true, product: true },
  });

  if (!item || item.cart.userId !== userId) {
    throw new AppError('Cart item not found.', 404);
  }

  if (quantity > item.product.stock) {
    throw new AppError(`Only ${item.product.stock} unit(s) available in stock.`, 400);
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });

  return buildCartResponse(userId);
}

async function removeItem(userId, itemId) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });

  if (!item || item.cart.userId !== userId) {
    throw new AppError('Cart item not found.', 404);
  }

  await prisma.cartItem.delete({ where: { id: itemId } });
  return buildCartResponse(userId);
}

module.exports = {
  buildCartResponse,
  addItem,
  updateItemQuantity,
  removeItem,
};
