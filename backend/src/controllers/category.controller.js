const prisma = require('../config/prisma');
const { AppError, asyncHandler } = require('../utils/errors');
const { slugify } = require('../utils/money');

const getCategories = asyncHandler(async (_req, res) => {
  const categories = await prisma.category.findMany({
    include: {
      _count: { select: { products: true } },
    },
    orderBy: { name: 'asc' },
  });
  res.status(200).json({
    success: true,
    data: { categories },
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, accentColor } = req.body;
  const slug = slugify(name);
  const category = await prisma.category.create({
    data: { name, slug, description, image, accentColor },
  });
  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    data: { category },
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) throw new AppError('Category not found.', 404);

  const data = { ...req.body };
  if (data.name) data.slug = slugify(data.name);

  const category = await prisma.category.update({
    where: { id },
    data,
  });
  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    data: { category },
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    throw new AppError(
      'Cannot delete a category that still contains products. Reassign or remove products first.',
      400
    );
  }
  await prisma.category.delete({ where: { id } });
  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
