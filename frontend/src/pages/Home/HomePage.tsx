import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Tag,
  Star,
  Copy,
  Check,
  TrendingUp,
  Award,
  Quote,
} from 'lucide-react';
import api from '../../services/api';
import type { Category, Product, Coupon } from '../../types';
import { ProductCard } from '../../components/products/ProductCard';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { FALLBACK_IMAGE } from '../../utils/format';
import { useToast } from '../../context/ToastContext';

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Maya Lin',
    role: 'Product Designer',
    quote:
      'Everything arrived in two days and the packaging felt genuinely thoughtful. The AeroSound headphones are now my daily desk essential.',
    rating: 5,
    accent: '#FF6B5E',
  },
  {
    id: 2,
    name: 'Daniel Brooks',
    role: 'Verified Buyer',
    quote:
      'Filtering by brand and discount made it effortless to compare running shoes. Checkout was instant and order tracking updated at every step.',
    rating: 5,
    accent: '#20B2AA',
  },
  {
    id: 3,
    name: 'Priya Nair',
    role: 'Home Studio Owner',
    quote:
      'Love the bright, clean shopping experience and the quality of the ceramic and coffee gear. Zero clutter, just great products.',
    rating: 5,
    accent: '#4DA8DA',
  },
];

export const HomePage: React.FC = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    async function loadHome() {
      try {
        const [catRes, featRes, trendRes, coupRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?featured=true&limit=8'),
          api.get('/products?trending=true&limit=8'),
          api.get('/coupons'),
        ]);
        setCategories(catRes.data.data.categories || []);
        setFeatured(featRes.data.data.products || []);
        setTrending(trendRes.data.data.products || []);
        setCoupons(coupRes.data.data.coupons || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadHome();
  }, []);

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Coupon ${code} copied to clipboard!`, 'success');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#F8FAFC] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF1F0] border border-[#FF6B5E]/20 px-4 py-1.5 text-xs font-semibold text-[#FF6B5E]">
                <Sparkles className="w-3.5 h-3.5" />
                New Season Curated Collection
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#273444] leading-[1.1] tracking-tight">
                Bright Finds for{' '}
                <span className="text-[#FF6B5E]">Modern</span>{' '}
                <span className="text-[#20B2AA]">Living</span>
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] max-w-xl leading-relaxed">
                Discover handpicked electronics, effortless wardrobe staples, artisanal homeware, and active essentials—crafted for everyday joy with transparent pricing.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B5E] px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#F25548] transition-all active:scale-[0.98]"
                >
                  Shop Now
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/products?minDiscount=20"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-6 py-3.5 text-sm font-semibold text-[#273444] hover:border-[#20B2AA] hover:text-[#20B2AA] transition-colors"
                >
                  <Tag className="w-4 h-4 text-[#20B2AA]" />
                  Explore Hot Deals
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 max-w-md border-t border-[#E5E7EB]">
                <div>
                  <div className="font-display text-xl font-bold text-[#273444]">30+</div>
                  <div className="text-xs text-[#64748B]">Curated Products</div>
                </div>
                <div>
                  <div className="font-display text-xl font-bold text-[#20B2AA]">4.8★</div>
                  <div className="text-xs text-[#64748B]">Average Rating</div>
                </div>
                <div>
                  <div className="font-display text-xl font-bold text-[#FF6B5E]">Free</div>
                  <div className="text-xs text-[#64748B]">Shipping $99+</div>
                </div>
              </div>
            </div>

            {/* Hero Visual Mosaic */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white p-3 shadow-card">
                    <img
                      src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80"
                      alt="Wireless Studio Headphones"
                      className="h-52 sm:h-60 w-full rounded-2xl object-cover"
                    />
                    <div className="mt-3 flex items-center justify-between px-1">
                      <div>
                        <p className="text-xs font-semibold text-[#20B2AA]">Audio Pick</p>
                        <p className="text-sm font-bold text-[#273444]">AeroSound ANC</p>
                      </div>
                      <span className="rounded-full bg-[#FFF8E7] px-2.5 py-1 text-xs font-bold text-[#273444]">
                        $189.99
                      </span>
                    </div>
                  </div>

                  <div className="rounded-3xl bg-[#20B2AA] p-5 text-white shadow-card">
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/85">
                      Member Perk
                    </p>
                    <p className="font-display text-lg font-bold mt-1">
                      Up to 25% Off Summer Essentials
                    </p>
                  </div>
                </div>

                <div className="space-y-4 pt-6">
                  <div className="rounded-3xl bg-[#FFC857] p-5 text-[#273444] shadow-card">
                    <p className="text-xs font-bold uppercase tracking-wider">Top Rated</p>
                    <p className="font-display text-lg font-bold mt-1">
                      Fresh Footwear & Homeware Drops
                    </p>
                  </div>

                  <div className="relative overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white p-3 shadow-card">
                    <img
                      src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80"
                      alt="StridePro Running Shoes"
                      className="h-52 sm:h-60 w-full rounded-2xl object-cover"
                    />
                    <div className="mt-3 flex items-center justify-between px-1">
                      <div>
                        <p className="text-xs font-semibold text-[#FF6B5E]">Bestseller</p>
                        <p className="text-sm font-bold text-[#273444]">StridePro Velocity</p>
                      </div>
                      <span className="rounded-full bg-[#EEF8F3] px-2.5 py-1 text-xs font-bold text-[#2F855A]">
                        In Stock
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#20B2AA]">
              Browse Departments
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#273444] mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[#FF6B5E] hover:text-[#F25548] inline-flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white p-3.5 transition-all hover:-translate-y-1 hover:shadow-cardHover"
            >
              <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F8FAFC] mb-3">
                <img
                  src={cat.image}
                  alt={cat.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                  }}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#273444] group-hover:text-[#FF6B5E] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {cat._count?.products ?? 0} products
                  </p>
                </div>
                <span
                  className="h-8 w-8 rounded-xl flex items-center justify-center text-white shrink-0 transition-transform group-hover:translate-x-0.5"
                  style={{ backgroundColor: cat.accentColor || '#FF6B5E' }}
                >
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-[#F8FAFC] border-y border-[#E5E7EB] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF6B5E]">
                <Award className="w-3.5 h-3.5" /> Handpicked Favorites
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#273444] mt-1">
                Featured Products
              </h2>
            </div>
            <Link
              to="/products?featured=true"
              className="text-sm font-semibold text-[#20B2AA] hover:text-[#1A9891] inline-flex items-center gap-1"
            >
              See all featured <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
              : featured.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
          </div>
        </div>
      </section>

      {/* Promotional Coupon Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-3xl bg-[#20B2AA] p-6 sm:p-10 text-white shadow-card">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <span className="inline-block rounded-full bg-[#FFC857] px-3.5 py-1 text-xs font-bold text-[#273444]">
                LIMITED TIME OFFERS
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                Save Extra at Checkout with Verified Promo Codes
              </h2>
              <p className="text-sm sm:text-base text-white/90">
                Click any code below to copy it and apply instant savings directly in your shopping cart.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {coupons.map((coupon) => (
                <div
                  key={coupon.id}
                  className="rounded-2xl bg-white text-[#273444] p-4 flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <div className="text-xs font-bold text-[#FF6B5E] uppercase">
                      {coupon.discountType === 'PERCENTAGE'
                        ? `${coupon.discountValue}% OFF`
                        : `$${coupon.discountValue} OFF`}
                    </div>
                    <p className="text-xs text-[#64748B] mt-1 leading-snug">
                      {coupon.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(coupon.code)}
                    className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-[#20B2AA] bg-[#E9F8F7] px-3 py-1.5 text-xs font-bold text-[#273444] hover:bg-[#20B2AA] hover:text-white transition-colors"
                  >
                    <span>{coupon.code}</span>
                    {copiedCode === coupon.code ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4DA8DA]">
              <TrendingUp className="w-3.5 h-3.5" /> Most Popular Right Now
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#273444] mt-1">
              Trending Products
            </h2>
          </div>
          <Link
            to="/products?sort=popular"
            className="text-sm font-semibold text-[#FF6B5E] hover:text-[#F25548] inline-flex items-center gap-1"
          >
            View trending <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : trending.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="bg-[#F8FAFC] border-t border-[#E5E7EB] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#20B2AA]">
              Community Stories
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#273444] mt-1">
              Loved by Thousands of Shoppers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex gap-1">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-[#FFC857] text-[#FFC857]"
                        />
                      ))}
                    </div>
                    <Quote className="w-5 h-5" style={{ color: item.accent }} />
                  </div>
                  <p className="text-sm text-[#273444] leading-relaxed">
                    "{item.quote}"
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F8FAFC] flex items-center gap-3">
                  <div
                    className="h-9 w-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: item.accent }}
                  >
                    {item.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#273444]">{item.name}</p>
                    <p className="text-xs text-[#64748B]">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
