export type Role = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  createdAt?: string;
  _count?: { orders: number };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  accentColor: string;
  _count?: { products: number };
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
  };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice: number;
  discountPercentage: number;
  image: string;
  images: string[];
  categoryId: string;
  category?: {
    id: string;
    name: string;
    slug: string;
    accentColor?: string;
  };
  brand: string;
  stock: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  isFeatured: boolean;
  isTrending: boolean;
  specs: Record<string, string | number | boolean>;
  reviews?: Review[];
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  lineTotal: number;
  product: Product;
}

export interface CartSummary {
  subtotal: number;
  productSavings: number;
  couponDiscount: number;
  appliedCoupon: {
    code: string;
    discountType: 'PERCENTAGE' | 'FIXED';
    discountValue: number;
    discountAmount: number;
  } | null;
  shippingCost: number;
  freeShippingThreshold: number;
  finalAmount: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  itemCount: number;
  summary: CartSummary;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minimumOrderValue: number;
  maximumDiscount: number | null;
  expiryDate: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentMethod = 'COD' | 'ONLINE_MOCK';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  priceAtPurchase: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  totalAmount: number;
  discount: number;
  shippingCost: number;
  finalAmount: number;
  couponCode: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  estimatedDelivery: string | null;
  createdAt: string;
  items: OrderItem[];
  user?: { id: string; name: string; email: string; phone: string };
}

export interface WishlistItem {
  id: string;
  productId: string;
  createdAt: string;
  product: Product;
}

export interface AdminDashboardData {
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    totalUsers: number;
    totalProducts: number;
    lowStockCount: number;
  };
  lowStockProducts: Product[];
  recentOrders: Order[];
  bestSellingProducts: Product[];
  salesOverview: { date: string; revenue: number; orders: number }[];
  ordersByStatus: { status: OrderStatus; count: number }[];
}
