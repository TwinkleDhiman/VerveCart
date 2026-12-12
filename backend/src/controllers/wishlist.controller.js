const prisma = require('../config/prisma');
const { AppError, asyncHandler } = require('../utils/errors');
const { formatProduct } = require('../services/product.service');

const getWishlist = asyncHandler(async (req, res) => {
  const entries = await prisma.wishlist.findMany({
    where: { userId: req.user.id },
    include: {
      product: {
        include: { category: { select: { id: true, name: true, slug: true, accentColor: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const items = entries.map((entry) => ({
    id: entry.id,
    productId: entry.productId,
    createdAt: entry.createdAt,
    product: formatProduct(entry.product),
  }));

  res.status(200).json({ success: true, data: { items } });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const entry = await prisma.wishlist.upsert({
    where: {
      userId_productId: { userId: req.user.id, productId },
    },
    create: { userId: req.user.id, productId },
    update: {},
  });

  res.status(201).json({
    success: true,
    message: 'Added to wishlist.',
    data: { entry },
  });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  await prisma.wishlist.deleteMany({
    where: { userId: req.user.id, productId },
  });
  res.status(200).json({
    success: true,
    message: 'Removed from wishlist.',
  });
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
