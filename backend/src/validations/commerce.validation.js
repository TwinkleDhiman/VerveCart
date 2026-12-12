const { z } = require('zod');

const addCartItemSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(99).default(1),
});

const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(99),
});

const wishlistSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
});

const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
  phone: z.string().trim().min(7, 'Phone number is required').max(20),
  street: z.string().trim().min(4, 'Street address is required').max(200),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().min(2, 'State is required').max(80),
  postalCode: z.string().trim().min(3, 'Postal code is required').max(20),
  country: z.string().trim().min(2).max(60).default('United States'),
  isDefault: z.boolean().optional().default(false),
});

const validateCouponSchema = z.object({
  code: z.string().trim().min(2, 'Coupon code is required').toUpperCase(),
  subtotal: z.coerce.number().nonnegative().optional(),
});

const createOrderSchema = z.object({
  addressId: z.string().trim().optional(),
  shippingAddress: addressSchema.optional(),
  paymentMethod: z.enum(['COD', 'ONLINE_MOCK']),
  couponCode: z.string().trim().toUpperCase().optional().nullable(),
  idempotencyKey: z.string().trim().max(120).optional().nullable(),
  mockPaymentDetails: z
    .object({
      cardLast4: z.string().length(4).optional(),
      simulatedSuccess: z.boolean().optional(),
    })
    .optional(),
});

const updateOrderStatusSchema = z.object({
  orderStatus: z.enum([
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ]),
});

const updateUserRoleSchema = z.object({
  role: z.enum(['CUSTOMER', 'ADMIN']),
});

module.exports = {
  addCartItemSchema,
  updateCartItemSchema,
  wishlistSchema,
  addressSchema,
  validateCouponSchema,
  createOrderSchema,
  updateOrderStatusSchema,
  updateUserRoleSchema,
};
