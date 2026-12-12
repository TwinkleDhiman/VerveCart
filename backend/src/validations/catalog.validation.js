const { z } = require('zod');

const productBodySchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(160),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  originalPrice: z.coerce.number().positive('Original price must be greater than 0'),
  image: z.string().trim().min(1, 'Primary product image URL is required'),
  images: z.array(z.string().trim()).optional().default([]),
  categoryId: z.string().trim().min(1, 'Category is required'),
  brand: z.string().trim().min(1, 'Brand is required').max(80),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  isFeatured: z.boolean().optional().default(false),
  isTrending: z.boolean().optional().default(false),
  specs: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional().default({}),
});

const productUpdateSchema = productBodySchema.partial();

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(3, 'Review comment must be at least 3 characters').max(1000),
});

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(60),
  description: z.string().trim().min(5, 'Category description is required').max(300),
  image: z.string().trim().min(1, 'Category image URL is required'),
  accentColor: z.string().trim().optional().default('#FF6B5E'),
});

module.exports = {
  productBodySchema,
  productUpdateSchema,
  reviewSchema,
  categorySchema,
};
