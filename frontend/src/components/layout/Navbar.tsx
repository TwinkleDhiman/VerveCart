import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  LogOut,
  Package,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import api from '../../services/api';
import type { Category } from '../../types';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setCategoriesOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname, location.search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
      {/* Top Promo Strip */}
      <div className="bg-[#20B2AA] text-white text-xs py-1.5 px-4 text-center font-medium">
        Free shipping on orders over $99 · Use code{' '}
        <span className="font-bold bg-[#FFC857] text-[#273444] px-1.5 py-0.5 rounded mx-1">
          WELCOME15
        </span>{' '}
        for 15% off your first order!
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-[#FF6B5E] text-white shadow-sm">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#273444]">
              Verve<span className="text-[#FF6B5E]">Cart</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#273444]">
            <Link to="/" className="hover:text-[#FF6B5E] transition-colors">
              Home
            </Link>
            <Link to="/products" className="hover:text-[#FF6B5E] transition-colors">
              Shop
            </Link>

            {/* Categories Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setCategoriesOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 hover:text-[#FF6B5E] transition-colors py-2"
              >
                Categories
                <ChevronDown className="w-4 h-4" />
              </button>
              {categoriesOpen && (
                <div
                  onMouseLeave={() => setCategoriesOpen(false)}
                  className="absolute left-0 top-full mt-1 w-64 rounded-2xl border border-[#E5E7EB] bg-white p-2 shadow-cardHover z-50"
                >
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/products?category=${cat.slug}`}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-[#273444] hover:bg-[#F8FAFC] hover:text-[#FF6B5E] transition-colors"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.accentColor || '#FF6B5E' }}
                      />
                      <span className="truncate">{cat.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/products?minDiscount=20"
              className="inline-flex items-center gap-1.5 text-[#FF6B5E] font-semibold hover:text-[#F25548] transition-colors"
            >
              Deals
              <span className="rounded-full bg-[#FFF1F0] px-2 py-0.5 text-[10px] font-bold text-[#FF6B5E]">
                HOT
              </span>
            </Link>

            <Link to="/orders" className="hover:text-[#20B2AA] transition-colors">
              Track Orders
            </Link>
          </nav>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products, brands, categories..."
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-4 pr-11 py-2 text-sm text-[#273444] placeholder-[#64748B] focus:bg-white focus:border-[#20B2AA] focus:outline-none focus:ring-2 focus:ring-[#20B2AA]/20 transition-all"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#FF6B5E] p-1.5 text-white hover:bg-[#F25548] transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#273444] hover:border-[#FF6B5E] hover:text-[#FF6B5E] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#4DA8DA] px-1 text-[11px] font-bold text-white">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#273444] hover:border-[#20B2AA] hover:text-[#20B2AA] transition-colors"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF6B5E] px-1 text-[11px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* User Auth / Profile */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-2 sm:px-3 py-1.5 sm:py-2 text-sm font-medium text-[#273444] hover:border-[#20B2AA] transition-colors"
                  aria-label="User menu"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#20B2AA] text-xs font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:inline max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-[#E5E7EB] bg-white p-2 shadow-cardHover z-50">
                    <div className="px-3 py-2 border-b border-[#F8FAFC] mb-1">
                      <p className="text-sm font-semibold text-[#273444] truncate">{user.name}</p>
                      <p className="text-xs text-[#64748B] truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#273444] hover:bg-[#F8FAFC]"
                    >
                      <User className="w-4 h-4 text-[#4DA8DA]" />
                      My Profile
                    </Link>
                    <Link
                      to="/orders"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#273444] hover:bg-[#F8FAFC]"
                    >
                      <Package className="w-4 h-4 text-[#20B2AA]" />
                      My Orders
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#FF6B5E] hover:bg-[#FFF1F0]"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50 mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm font-medium text-[#273444] hover:border-[#20B2AA] hover:text-[#20B2AA] transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-[#FF6B5E] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#F25548] transition-colors shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[#E5E7EB] text-[#273444]"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <form onSubmit={handleSearch} className="md:hidden pb-3 relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products, brands..."
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-4 pr-11 py-2 text-sm text-[#273444] focus:bg-white focus:border-[#20B2AA] focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 rounded-lg bg-[#FF6B5E] p-1.5 text-white"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-2">
          <Link to="/" className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F8FAFC]">
            Home
          </Link>
          <Link to="/products" className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F8FAFC]">
            All Products
          </Link>
          <Link
            to="/products?minDiscount=20"
            className="block rounded-xl px-3 py-2 text-sm font-semibold text-[#FF6B5E] hover:bg-[#FFF1F0]"
          >
            Hot Deals
          </Link>
          <Link to="/wishlist" className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F8FAFC]">
            Wishlist ({wishlistItems.length})
          </Link>
          <Link to="/orders" className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F8FAFC]">
            Orders
          </Link>
          {isAdmin && (
            <Link to="/admin" className="block rounded-xl px-3 py-2 text-sm font-semibold text-[#20B2AA] bg-[#E9F8F7]">
              Admin Dashboard
            </Link>
          )}
          <div className="pt-2 border-t border-[#E5E7EB] flex gap-2">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="flex-1 text-center rounded-xl border border-[#E5E7EB] py-2 text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="flex-1 text-center rounded-xl bg-[#FF6B5E] py-2 text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-xl bg-red-50 text-red-600 py-2 text-sm font-medium"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
