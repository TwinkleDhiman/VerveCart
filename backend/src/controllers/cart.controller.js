const { asyncHandler } = require('../utils/errors');
const cartService = require('../services/cart.service');

const getCart = asyncHandler(async (req, res) => {
  const couponCode = req.query.coupon || null;
  const cart = await cartService.buildCartResponse(req.user.id, couponCode);
  res.status(200).json({ success: true, data: { cart } });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await cartService.addItem(req.user.id, productId, quantity);
  res.status(200).json({
    success: true,
    message: 'Item added to cart.',
    data: { cart },
  });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateItemQuantity(req.user.id, req.params.itemId, req.body.quantity);
  res.status(200).json({
    success: true,
    message: 'Cart updated.',
    data: { cart },
  });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user.id, req.params.itemId);
  res.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    data: { cart },
  });
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem };
