const { asyncHandler } = require('../utils/errors');
const orderService = require('../services/order.service');

const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    data: { order },
  });
});

const getOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getUserOrders(req.user.id);
  res.status(200).json({
    success: true,
    data: { orders },
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderDetails(req.params.id, req.user);
  res.status(200).json({
    success: true,
    data: { order },
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(
    req.params.id,
    req.user,
    req.body.orderStatus
  );
  res.status(200).json({
    success: true,
    message: `Order status updated to ${order.orderStatus}.`,
    data: { order },
  });
});

module.exports = { createOrder, getOrders, getOrderById, updateOrderStatus };
