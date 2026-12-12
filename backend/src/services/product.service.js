const prisma = require('../config/prisma');
const { AppError } = require('../utils/errors');
const { slugify, roundMoney } = require('../utils/money');

function formatProduct(p) {
  const discountPercentage =
    p.originalPrice > p.price
      ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
      : 0;
  return {
    ...p,
    discountPercentage,
  };
}

async function listProducts(query) {
  const {
    search = '',
    category = '',
    brand = '',
    minPrice,
    maxPrice,
    minRating,
    inStock,
    minDiscount,
    featured,
    trending,
    sort = 'newest',
    page = '1',
    limit = '12',
  } = query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

  const where = {};

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { description: { contains: term, mode: 'insensitive' } },
      { brand: { contains: term, mode: 'insensitive' } },
      { category: { name: { contains: term, mode: 'insensitive' } } },
    ];
  }

  if (category && category.trim()) {
    const cats = category.split(',').map((c) => c.trim()).filter(Boolean);
    where.category = {
      OR: [{ id: { in: cats } }, { slug: { in: cats } }],
    };
  }

  if (brand && brand.trim()) {
    const brands = brand.split(',').map((b) => b.trim()).filter(Boolean);
    where.brand = { in: brands, mode: 'insensitive' };
  }

  if (minPrice !== undefined && minPrice !== '') {
    where.price = { ...(where.price || {}), gte: Number(minPrice) };
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    where.price = { ...(where.price || {}), lte: Number(maxPrice) };
  }

  if (minRating !== undefined && minRating !== '') {
    where.rating = { gte: Number(minRating) };
  }

  if (inStock === 'true' || inStock === true) {
    where.stock = { gt: 0 };
  }

  if (featured === 'true' || featured === true) {
    where.isFeatured = true;
  }

  if (trending === 'true' || trending === true) {
    where.isTrending = true;
  }

  let orderBy = { createdAt: 'desc' };
  switch (sort) {
    case 'price_asc':
      orderBy = { price: 'asc' };
      break;
    case 'price_desc':
      orderBy = { price: 'desc' };
      break;
    case 'rating':
      orderBy = [{ rating: 'desc' }, { reviewCount: 'desc' }];
      break;
    case 'popular':
      orderBy = [{ soldCount: 'desc' }, { rating: 'desc' }];
      break;
    case 'newest':
    default:
      orderBy = { createdAt: 'desc' };
      break;
  }

  const allMatching = await prisma.product.findMany({
    where,
    include: {
      category: {
        select: { id: true, name: true, slug: true, accentColor: true },
      },
    },
    orderBy,
  });

  let formatted = allMatching.map(formatProduct);

  if (minDiscount !== undefined && minDiscount !== '') {
    const discThreshold = Number(minDiscount);
    if (!Number.isNaN(discThreshold) && discThreshold > 0) {
      formatted = formatted.filter((p) => p.discountPercentage >= discThreshold);
    }
  }

  const total = formatted.length;
  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  const startIndex = (pageNum - 1) * limitNum;
  const items = formatted.slice(startIndex, startIndex + limitNum);

  const [brandRows, priceAgg] = await Promise.all([
    prisma.product.findMany({
      distinct: ['brand'],
      select: { brand: true },
      orderBy: { brand: 'asc' },
    }),
    prisma.product.aggregate({
      _min: { price: true },
      _max: { price: true },
    }),
  ]);

  return {
    products: items,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      hasMore: pageNum < totalPages,
    },
    facets: {
      brands: brandRows.map((b) => b.brand),
      minPrice: priceAgg._min.price ?? 0,
      maxPrice: priceAgg._max.price ?? 1000,
    },
  };
}

async function getProductById(idOrSlug) {
  const product = await prisma.product.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: {
      category: true,
      reviews: {
        include: {
          user: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const related = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    include: {
      category: { select: { id: true, name: true, slug: true, accentColor: true } },
    },
    take: 4,
    orderBy: { rating: 'desc' },
  });

  return {
    product: formatProduct(product),
    relatedProducts: related.map(formatProduct),
  };
}

async function createProduct(data) {
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) {
    throw new AppError('Selected category does not exist.', 400);
  }

  if (data.originalPrice < data.price) {
    throw new AppError('Original price must be greater than or equal to selling price.', 400);
  }

  const baseSlug = slugify(data.name);
  const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const images = Array.isArray(data.images) && data.images.length > 0 ? data.images : [data.image];

  const created = await prisma.product.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      price: roundMoney(data.price),
      originalPrice: roundMoney(data.originalPrice),
      image: data.image,
      images,
      categoryId: data.categoryId,
      brand: data.brand,
      stock: data.stock,
      isFeatured: Boolean(data.isFeatured),
      isTrending: Boolean(data.isTrending),
      specs: data.specs || {},
    },
    include: {
      category: true,
    },
  });

  return formatProduct(created);
}

async function updateProduct(id, data) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  const nextPrice = data.price !== undefined ? roundMoney(data.price) : existing.price;
  const nextOrig =
    data.originalPrice !== undefined ? roundMoney(data.originalPrice) : existing.originalPrice;

  if (nextOrig < nextPrice) {
    throw new AppError('Original price must be greater than or equal to selling price.', 400);
  }

  if (data.categoryId) {
    const cat = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!cat) throw new AppError('Selected category does not exist.', 400);
  }

  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...data,
      price: nextPrice,
      originalPrice: nextOrig,
    },
    include: { category: true },
  });

  return formatProduct(updated);
}

async function deleteProduct(id) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  const orderRefs = await prisma.orderItem.count({ where: { productId: id } });
  if (orderRefs > 0) {
    throw new AppError(
      'Cannot delete a product that has existing orders. Set its stock to 0 instead.',
      400
    );
  }

  await prisma.product.delete({ where: { id } });
  return { deleted: true };
}

async function upsertReview(userId, productId, { rating, comment }) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const result = await prisma.$transaction(async (tx) => {
    const review = await tx.review.upsert({
      where: {
        userId_productId: { userId, productId },
      },
      create: { userId, productId, rating, comment },
      update: { rating, comment },
      include: { user: { select: { id: true, name: true } } },
    });

    const agg = await tx.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const avgRating = roundMoney(agg._avg.rating || rating);
    const reviewCount = agg._count.rating || 1;

    await tx.product.update({
      where: { id: productId },
      data: { rating: avgRating, reviewCount },
    });

    return { review, avgRating, reviewCount };
  });

  return result;
}

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  upsertReview,
  formatProduct,
};
