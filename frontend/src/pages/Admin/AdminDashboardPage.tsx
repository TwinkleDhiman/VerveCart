import React, { useEffect, useState } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../../services/api';
import type {
  AdminDashboardData,
  Category,
  Order,
  OrderStatus,
  Product,
  User,
} from '../../types';
import { formatPrice, formatDate, ORDER_STATUS_META, FALLBACK_IMAGE } from '../../utils/format';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'users';

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export const AdminDashboardPage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    image: '',
    categoryId: '',
    brand: '',
    stock: '',
    isFeatured: false,
    isTrending: false,
  });

  // Category modal
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    image: '',
    accentColor: '#FF6B5E',
  });

  const [productSearch, setProductSearch] = useState('');

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [dashRes, prodRes, catRes, ordRes, userRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/products'),
        api.get('/categories'),
        api.get('/admin/orders'),
        api.get('/admin/users'),
      ]);
      setDashboard(dashRes.data.data);
      setProducts(prodRes.data.data.products || []);
      setCategories(catRes.data.data.categories || []);
      setOrders(ordRes.data.data.orders || []);
      setUsers(userRes.data.data.users || []);
    } catch (err: any) {
      showToast(err.message || 'Failed to load admin data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const openCreateProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      description: '',
      price: '',
      originalPrice: '',
      image: '',
      categoryId: categories[0]?.id || '',
      brand: '',
      stock: '10',
      isFeatured: false,
      isTrending: false,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      originalPrice: String(p.originalPrice),
      image: p.image,
      categoryId: p.categoryId,
      brand: p.brand,
      stock: String(p.stock),
      isFeatured: p.isFeatured,
      isTrending: p.isTrending,
    });
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploadingImg(true);
    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProductForm((prev) => ({ ...prev, image: res.data.data.url }));
      showToast('Image uploaded!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      description: productForm.description,
      price: Number(productForm.price),
      originalPrice: Number(productForm.originalPrice || productForm.price),
      image: productForm.image,
      images: [productForm.image],
      categoryId: productForm.categoryId,
      brand: productForm.brand,
      stock: Number(productForm.stock),
      isFeatured: productForm.isFeatured,
      isTrending: productForm.isTrending,
    };

    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload);
        showToast('Product updated!', 'success');
      } else {
        await api.post('/products', payload);
        showToast('Product created!', 'success');
      }
      setProductModalOpen(false);
      await loadAllAdminData();
    } catch (err: any) {
      showToast(err.message || 'Could not save product.', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted.', 'info');
      await loadAllAdminData();
    } catch (err: any) {
      showToast(err.message || 'Could not delete product.', 'error');
    }
  };

  const openCreateCategory = () => {
    setEditingCategory(null);
    setCategoryForm({ name: '', description: '', image: '', accentColor: '#FF6B5E' });
    setCategoryModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      accentColor: cat.accentColor || '#FF6B5E',
    });
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await api.put(`/categories/${editingCategory.id}`, categoryForm);
        showToast('Category updated!', 'success');
      } else {
        await api.post('/categories', categoryForm);
        showToast('Category created!', 'success');
      }
      setCategoryModalOpen(false);
      await loadAllAdminData();
    } catch (err: any) {
      showToast(err.message || 'Could not save category.', 'error');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await api.delete(`/categories/${id}`);
      showToast('Category deleted.', 'info');
      await loadAllAdminData();
    } catch (err: any) {
      showToast(err.message || 'Could not delete category.', 'error');
    }
  };

  const handleOrderStatusChange = async (orderId: string, orderStatus: OrderStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus });
      showToast(`Order status updated to ${orderStatus}.`, 'success');
      await loadAllAdminData();
    } catch (err: any) {
      showToast(err.message || 'Could not update order status.', 'error');
    }
  };

  const handleUserRoleChange = async (userId: string, role: 'CUSTOMER' | 'ADMIN') => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      showToast('User role updated!', 'success');
      await loadAllAdminData();
    } catch (err: any) {
      showToast(err.message || 'Could not update role.', 'error');
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.brand.toLowerCase().includes(productSearch.toLowerCase())
  );

  if (loading && !dashboard) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="h-96 rounded-3xl bg-[#F8FAFC] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header & Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#20B2AA]">
              Store Operations
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444]">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-[#E5E7EB]">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'products', label: `Products (${products.length})` },
                { id: 'categories', label: `Categories (${categories.length})` },
                { id: 'orders', label: `Orders (${orders.length})` },
                { id: 'users', label: `Users (${users.length})` },
              ] as { id: AdminTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#FF6B5E] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#273444] hover:bg-[#F8FAFC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && dashboard && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#64748B]">Total Revenue</span>
                  <div className="h-9 w-9 rounded-xl bg-[#E9F8F7] text-[#20B2AA] flex items-center justify-center">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>
                <p className="font-display text-2xl font-bold text-[#273444]">
                  {formatPrice(dashboard.metrics.totalRevenue)}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#64748B]">Total Orders</span>
                  <div className="h-9 w-9 rounded-xl bg-[#FFF1F0] text-[#FF6B5E] flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                </div>
                <p className="font-display text-2xl font-bold text-[#273444]">
                  {dashboard.metrics.totalOrders}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#64748B]">Registered Users</span>
                  <div className="h-9 w-9 rounded-xl bg-[#EDF6FB] text-[#4DA8DA] flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <p className="font-display text-2xl font-bold text-[#273444]">
                  {dashboard.metrics.totalUsers}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#64748B]">Total Products</span>
                  <div className="h-9 w-9 rounded-xl bg-[#FFF8E7] text-[#B7791F] flex items-center justify-center">
                    <Package className="w-5 h-5" />
                  </div>
                </div>
                <p className="font-display text-2xl font-bold text-[#273444]">
                  {dashboard.metrics.totalProducts}
                </p>
              </div>
            </div>

            {/* Chart + Low Stock */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
                <h2 className="font-display text-base font-bold text-[#273444] mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#20B2AA]" />
                  7-Day Sales Overview
                </h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dashboard.salesOverview}>
                      <defs>
                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#20B2AA" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#20B2AA" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 12 }} />
                      <YAxis tick={{ fill: '#64748B', fontSize: 12 }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#20B2AA"
                        strokeWidth={2.5}
                        fill="url(#revGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
                <h2 className="font-display text-base font-bold text-[#273444] mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-[#FF6B5E]" />
                  Low Stock Alerts ({dashboard.lowStockProducts.length})
                </h2>
                {dashboard.lowStockProducts.length === 0 ? (
                  <p className="text-sm text-[#64748B]">All inventory levels look healthy.</p>
                ) : (
                  <div className="space-y-3">
                    {dashboard.lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 rounded-xl bg-[#FFF1F0]/60 border border-[#FF6B5E]/20 p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#273444] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#64748B]">{p.brand}</p>
                        </div>
                        <span className="rounded-full bg-[#FF6B5E] px-2.5 py-0.5 text-[11px] font-bold text-white shrink-0">
                          {p.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Best Sellers & Recent Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
                <h2 className="font-display text-base font-bold text-[#273444] mb-4">
                  Best-Selling Products
                </h2>
                <div className="space-y-3">
                  {dashboard.bestSellingProducts.map((p) => (
                    <div key={p.id} className="flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                        }}
                        className="h-11 w-11 rounded-xl object-cover border border-[#E5E7EB]"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#273444] truncate">{p.name}</p>
                        <p className="text-[11px] text-[#64748B]">{p.soldCount} sold</p>
                      </div>
                      <span className="text-xs font-bold text-[#20B2AA]">
                        {formatPrice(p.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
                <h2 className="font-display text-base font-bold text-[#273444] mb-4">
                  Recent Orders
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] text-[#64748B]">
                        <th className="pb-2">Order</th>
                        <th className="pb-2">Customer</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {dashboard.recentOrders.map((ord) => {
                        const meta = ORDER_STATUS_META[ord.orderStatus] || ORDER_STATUS_META.PENDING;
                        return (
                          <tr key={ord.id}>
                            <td className="py-2.5 font-mono font-semibold text-[#273444]">
                              {ord.orderNumber}
                            </td>
                            <td className="py-2.5 text-[#64748B]">{ord.user?.name || 'Customer'}</td>
                            <td className="py-2.5">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${meta.bg} ${meta.text}`}
                              >
                                {meta.label}
                              </span>
                            </td>
                            <td className="py-2.5 text-right font-bold text-[#273444]">
                              {formatPrice(ord.finalAmount)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <input
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products by name or brand..."
                className="w-full sm:w-72 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2 text-sm focus:bg-white focus:border-[#20B2AA] focus:outline-none"
              />
              <Button variant="primary" size="sm" onClick={openCreateProduct}>
                <Plus className="w-4 h-4" />
                Add Product
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-xs uppercase text-[#64748B]">
                    <th className="pb-3">Product</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Price</th>
                    <th className="pb-3">Stock</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8FAFC]">
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image}
                            alt={p.name}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                            }}
                            className="h-11 w-11 rounded-xl object-cover border border-[#E5E7EB]"
                          />
                          <div>
                            <p className="font-semibold text-[#273444]">{p.name}</p>
                            <p className="text-xs text-[#64748B]">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-xs text-[#64748B]">{p.category?.name}</td>
                      <td className="py-3 font-bold text-[#273444]">{formatPrice(p.price)}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            p.stock <= 10
                              ? 'bg-[#FFF1F0] text-[#FF6B5E]'
                              : 'bg-[#EEF8F3] text-[#2F855A]'
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="p-2 rounded-lg text-[#4DA8DA] hover:bg-[#EDF6FB]"
                            aria-label="Edit product"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                            aria-label="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#273444]">Categories</h2>
              <Button variant="secondary" size="sm" onClick={openCreateCategory}>
                <Plus className="w-4 h-4" />
                Add Category
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-[#E5E7EB] p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: cat.accentColor }}
                      />
                      <span className="text-xs text-[#64748B]">
                        {cat._count?.products ?? 0} products
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#273444]">{cat.name}</h3>
                    <p className="text-xs text-[#64748B] mt-1">{cat.description}</p>
                  </div>
                  <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-[#F8FAFC]">
                    <button
                      type="button"
                      onClick={() => openEditCategory(cat)}
                      className="text-xs font-semibold text-[#4DA8DA] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="text-xs font-semibold text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-[#273444] mb-4">All Orders</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-xs uppercase text-[#64748B]">
                    <th className="pb-3">Order #</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Total</th>
                    <th className="pb-3">Payment</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8FAFC]">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3 font-mono text-xs font-bold text-[#273444]">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3 text-xs">
                        <p className="font-semibold text-[#273444]">{ord.user?.name}</p>
                        <p className="text-[#64748B]">{ord.user?.email}</p>
                      </td>
                      <td className="py-3 text-xs text-[#64748B]">{formatDate(ord.createdAt)}</td>
                      <td className="py-3 font-bold text-[#273444]">
                        {formatPrice(ord.finalAmount)}
                      </td>
                      <td className="py-3 text-xs text-[#64748B]">
                        {ord.paymentMethod} ({ord.paymentStatus})
                      </td>
                      <td className="py-3">
                        <select
                          value={ord.orderStatus}
                          onChange={(e) =>
                            handleOrderStatusChange(ord.id, e.target.value as OrderStatus)
                          }
                          className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#273444] focus:border-[#20B2AA] focus:outline-none"
                        >
                          {ALL_ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-[#273444] mb-4">
              Registered Users
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-xs uppercase text-[#64748B]">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Phone</th>
                    <th className="pb-3">Orders</th>
                    <th className="pb-3">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8FAFC]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 font-semibold text-[#273444]">{u.name}</td>
                      <td className="py-3 text-xs text-[#64748B]">{u.email}</td>
                      <td className="py-3 text-xs text-[#64748B]">{u.phone}</td>
                      <td className="py-3 text-xs font-semibold">{u._count?.orders ?? 0}</td>
                      <td className="py-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleUserRoleChange(u.id, e.target.value as 'CUSTOMER' | 'ADMIN')
                          }
                          className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#273444]"
                        >
                          <option value="CUSTOMER">CUSTOMER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Product Create/Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#273444]/40 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#273444]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="text-[#64748B] hover:text-[#273444]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5">
              <input
                required
                placeholder="Product Name"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Product Description (min 10 chars)"
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="Selling Price ($)"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="Original Price ($)"
                  value={productForm.originalPrice}
                  onChange={(e) =>
                    setProductForm({ ...productForm, originalPrice: e.target.value })
                  }
                  className="rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  placeholder="Brand"
                  value={productForm.brand}
                  onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  className="rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Stock Quantity"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
                />
              </div>

              <select
                required
                value={productForm.categoryId}
                onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#64748B]">
                  Product Image URL or Upload
                </label>
                <div className="flex gap-2">
                  <input
                    required
                    placeholder="https://... or /uploads/..."
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className="flex-1 rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#20B2AA] bg-[#E9F8F7] px-3 py-2 text-xs font-semibold text-[#20B2AA] cursor-pointer hover:bg-[#20B2AA] hover:text-white transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImg ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              <div className="flex gap-6 pt-1">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isFeatured: e.target.checked })
                    }
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={productForm.isTrending}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isTrending: e.target.checked })
                    }
                  />
                  Trending
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setProductModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#273444]/40 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#273444]">
                {editingCategory ? 'Edit Category' : 'Add Category'}
              </h3>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="text-[#64748B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-3">
              <input
                required
                placeholder="Category Name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder="Description"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Image URL"
                value={categoryForm.image}
                onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm"
              />
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-[#64748B]">Accent Color:</label>
                <input
                  type="color"
                  value={categoryForm.accentColor}
                  onChange={(e) => setCategoryForm({ ...categoryForm, accentColor: e.target.value })}
                  className="h-9 w-12 rounded cursor-pointer"
                />
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setCategoryModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="secondary">
                  Save Category
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
