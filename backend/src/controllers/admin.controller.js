const prisma = require('../config/prisma');
const { AppError, asyncHandler } = require('../utils/errors');
const adminService = require('../services/admin.service');
const { formatProduct } = require('../services/product.service');

const getDashboard = asyncHandler(async (_req, res) => {
  const stats = await adminService.getDashboardStats();
  res.status(200).json({ success: true, data: stats });
});

const getUsers = asyncHandler(async (_req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.status(200).json({ success: true, data: { users } });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user.id && req.body.role !== 'ADMIN') {
    throw new AppError('You cannot remove your own admin privileges.', 400);
  }
  const user = await prisma.user.update({
    where: { id },
    data: { role: req.body.role },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });
  res.status(200).json({
    success: true,
    message: 'User role updated.',
    data: { user },
  });
});

const getOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const where = status ? { orderStatus: status } : {};
  const orders = await prisma.order.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      items: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  res.status(200).json({ success: true, data: { orders } });
});

const getProducts = asyncHandler(async (_req, res) => {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  });
  res.status(200).json({
    success: true,
    data: { products: products.map(formatProduct) },
  });
});

module.exports = { getDashboard, getUsers, updateUserRole, getOrders, getProducts };
