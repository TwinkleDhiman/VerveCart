const prisma = require('../config/prisma');
const { AppError } = require('../utils/errors');
const {
  roundMoney,
  calculateShipping,
  calculateCouponDiscount,
  generateOrderNumber,
} = require('../utils/money');

async function createOrder(userId, payload) {
  const { addressId, shippingAddress, paymentMethod, couponCode, idempotencyKey, mockPaymentDetails } =
    payload;

  if (idempotencyKey) {
    const existingOrder = await prisma.order.findUnique({
      where: { idempotencyKey },
      include: { items: true },
    });
    if (existingOrder) {
      if (existingOrder.userId !== userId) {
        throw new AppError('Invalid idempotency key.', 403);
      }
      return existingOrder;
    }
  }

  let resolvedAddress = shippingAddress;
  if (addressId) {
    const addr = await prisma.address.findUnique({ where: { id: addressId } });
    if (!addr || addr.userId !== userId) {
      throw new AppError('Selected delivery address not found.', 404);
    }
    resolvedAddress = {
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
    };
  }

  if (!resolvedAddress) {
    throw new AppError('Please provide a delivery address.', 400);
  }

  if (paymentMethod === 'ONLINE_MOCK' && mockPaymentDetails?.simulatedSuccess === false) {
    throw new AppError('Online payment authorization was declined. Please try again.', 402);
  }

  const order = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError('Your shopping cart is empty.', 400);
    }

    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of cart.items) {
      if (item.quantity <= 0) {
        throw new AppError(`Invalid quantity for ${item.product.name}.`, 400);
      }

      const decremented = await tx.product.updateMany({
        where: {
          id: item.productId,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
          soldCount: { increment: item.quantity },
        },
      });

      if (decremented.count === 0) {
        throw new AppError(
          `Insufficient stock for "${item.product.name}". Only ${item.product.stock} left.`,
          409
        );
      }

      const lineTotal = roundMoney(item.product.price * item.quantity);
      totalAmount = roundMoney(totalAmount + lineTotal);

      orderItemsData.push({
        productId: item.productId,
        productName: item.product.name,
        productImage: item.product.image,
        quantity: item.quantity,
        priceAtPurchase: item.product.price,
      });
    }

    let discount = 0;
    let appliedCode = null;
    if (couponCode) {
      const coupon = await tx.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });
      if (!coupon || !coupon.isActive || coupon.expiryDate <= new Date()) {
        throw new AppError('Applied coupon is invalid or expired.', 400);
      }
      if (totalAmount < coupon.minimumOrderValue) {
        throw new AppError(
          `Order must be at least $${coupon.minimumOrderValue.toFixed(2)} to use ${coupon.code}.`,
          400
        );
      }
      discount = calculateCouponDiscount(coupon, totalAmount);
      appliedCode = coupon.code;
    }

    const subtotalAfterDiscount = roundMoney(Math.max(0, totalAmount - discount));
    const shippingCost = calculateShipping(subtotalAfterDiscount);
    const finalAmount = roundMoney(subtotalAfterDiscount + shippingCost);

    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 4);

    const createdOrder = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        totalAmount,
        discount,
        shippingCost,
        finalAmount,
        couponCode: appliedCode,
        paymentMethod,
        paymentStatus: paymentMethod === 'ONLINE_MOCK' ? 'PAID' : 'PENDING',
        orderStatus: 'CONFIRMED',
        shippingAddress: resolvedAddress,
        idempotencyKey: idempotencyKey || null,
        estimatedDelivery,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    await tx.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return createdOrder;
  });

  return order;
}

async function getUserOrders(userId) {
  return prisma.order.findMany({
    where: { userId },
    include: {
      items: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}

async function getOrderDetails(idOrNumber, user) {
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id: idOrNumber }, { orderNumber: idOrNumber }],
    },
    include: {
      items: true,
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });

  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (user.role !== 'ADMIN' && order.userId !== user.id) {
    throw new AppError('You are not authorized to view this order.', 403);
  }

  return order;
}

async function updateOrderStatus(orderId, user, newStatus) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (user.role !== 'ADMIN') {
    if (order.userId !== user.id) {
      throw new AppError('You are not authorized to modify this order.', 403);
    }
    if (newStatus !== 'CANCELLED') {
      throw new AppError('Only administrators can change order fulfillment status.', 403);
    }
    if (!['PENDING', 'CONFIRMED'].includes(order.orderStatus)) {
      throw new AppError('This order can no longer be cancelled because it is already processing.', 400);
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (newStatus === 'CANCELLED' && order.orderStatus !== 'CANCELLED') {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            soldCount: { decrement: item.quantity },
          },
        });
      }
    }

    const nextPaymentStatus =
      newStatus === 'DELIVERED' && order.paymentMethod === 'COD'
        ? 'PAID'
        : newStatus === 'CANCELLED' && order.paymentStatus === 'PAID'
          ? 'REFUNDED'
          : order.paymentStatus;

    return tx.order.update({
      where: { id: orderId },
      data: {
        orderStatus: newStatus,
        paymentStatus: nextPaymentStatus,
      },
      include: { items: true },
    });
  });

  return updated;
}

module.exports = {
  createOrder,
  getUserOrders,
  getOrderDetails,
  updateOrderStatus,
};
