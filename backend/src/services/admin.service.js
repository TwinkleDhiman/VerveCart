const prisma = require('../config/prisma');
const { roundMoney } = require('../utils/money');

async function getDashboardStats() {
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    revenueAgg,
    lowStockProducts,
    recentOrders,
    bestSellingProducts,
    allOrdersForChart,
    statusGroups,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.aggregate({
      where: { orderStatus: { not: 'CANCELLED' } },
      _sum: { finalAmount: true },
    }),
    prisma.product.findMany({
      where: { stock: { lte: 10 } },
      include: { category: { select: { name: true } } },
      orderBy: { stock: 'asc' },
      take: 10,
    }),
    prisma.order.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    prisma.product.findMany({
      include: { category: { select: { name: true } } },
      orderBy: { soldCount: 'desc' },
      take: 5,
    }),
    prisma.order.findMany({
      where: { orderStatus: { not: 'CANCELLED' } },
      select: { createdAt: true, finalAmount: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.order.groupBy({
      by: ['orderStatus'],
      _count: { orderStatus: true },
    }),
  ]);

  const dailyMap = new Map();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    dailyMap.set(key, { date: label, revenue: 0, orders: 0 });
  }

  for (const ord of allOrdersForChart) {
    const key = ord.createdAt.toISOString().slice(0, 10);
    if (dailyMap.has(key)) {
      const entry = dailyMap.get(key);
      entry.revenue = roundMoney(entry.revenue + ord.finalAmount);
      entry.orders += 1;
    }
  }

  return {
    metrics: {
      totalRevenue: roundMoney(revenueAgg._sum.finalAmount || 0),
      totalOrders,
      totalUsers,
      totalProducts,
      lowStockCount: lowStockProducts.length,
    },
    lowStockProducts,
    recentOrders,
    bestSellingProducts,
    salesOverview: Array.from(dailyMap.values()),
    ordersByStatus: statusGroups.map((g) => ({
      status: g.orderStatus,
      count: g._count.orderStatus,
    })),
  };
}

module.exports = { getDashboardStats };
