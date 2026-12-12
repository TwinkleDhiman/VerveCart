import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  Star,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../../services/api';
import type { Category, Product } from '../../types';
import { ProductCard } from '../../components/products/ProductCard';
import { SkeletonCard } from '../../components/common/SkeletonCard';

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
    hasMore: false,
  });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const inStock = searchParams.get('inStock') || '';
  const minDiscount = searchParams.get('minDiscount') || '';
  const featured = searchParams.get('featured') || '';
  const trending = searchParams.get('trending') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || '1');

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.data.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (brand) params.set('brand', brand);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (minRating) params.set('minRating', minRating);
      if (inStock) params.set('inStock', inStock);
      if (minDiscount) params.set('minDiscount', minDiscount);
      if (featured) params.set('featured', featured);
      if (trending) params.set('trending', trending);
      if (sort) params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '12');

      const res = await api.get(`/products?${params.toString()}`);
      const data = res.data.data;
      setProducts(data.products || []);
      setPagination(data.pagination);
      if (data.facets?.brands) {
        setBrands(data.facets.brands);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    minDiscount,
    featured,
    trending,
    sort,
    page,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  const FiltersPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-[#273444]">Filters</h3>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B5E] hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All
        </button>
      </div>

      {/* Category Filter */}
      <div className="border-t border-[#E5E7EB] pt-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
          Category
        </h4>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => updateParam('category', '')}
            className={`w-full text-left rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
              !category
                ? 'bg-[#FFF1F0] text-[#FF6B5E] font-semibold'
                : 'text-[#273444] hover:bg-[#F8FAFC]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`w-full text-left rounded-lg px-2.5 py-1.5 text-sm transition-colors flex items-center justify-between ${
                category === cat.slug || category === cat.id
                  ? 'bg-[#FFF1F0] text-[#FF6B5E] font-semibold'
                  : 'text-[#273444] hover:bg-[#F8FAFC]'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-xs text-[#64748B]">{cat._count?.products ?? ''}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-[#E5E7EB] pt-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
          Price Range ($)
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm focus:bg-white focus:border-[#20B2AA] focus:outline-none"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm focus:bg-white focus:border-[#20B2AA] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {[
            { label: 'Under $50', min: '', max: '50' },
            { label: '$50 - $150', min: '50', max: '150' },
            { label: '$150+', min: '150', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                if (preset.min) next.set('minPrice', preset.min);
                else next.delete('minPrice');
                if (preset.max) next.set('maxPrice', preset.max);
                else next.delete('maxPrice');
                next.set('page', '1');
                setSearchParams(next);
              }}
              className="rounded-lg border border-[#E5E7EB] px-2 py-1 text-xs text-[#64748B] hover:border-[#20B2AA] hover:text-[#20B2AA]"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div className="border-t border-[#E5E7EB] pt-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
          Brand
        </h4>
        <select
          value={brand}
          onChange={(e) => updateParam('brand', e.target.value)}
          className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#273444] focus:bg-white focus:border-[#20B2AA] focus:outline-none"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Rating */}
      <div className="border-t border-[#E5E7EB] pt-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
          Customer Rating
        </h4>
        <div className="space-y-1.5">
          {[
            { label: '4★ & above', value: '4' },
            { label: '4.5★ & above', value: '4.5' },
            { label: 'All Ratings', value: '' },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateParam('minRating', opt.value)}
              className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                minRating === opt.value
                  ? 'bg-[#FFF8E7] text-[#273444] font-semibold'
                  : 'text-[#64748B] hover:bg-[#F8FAFC]'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-[#FFC857] text-[#FFC857]" />
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Discount */}
      <div className="border-t border-[#E5E7EB] pt-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
          Discount
        </h4>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'All', value: '' },
            { label: '15%+ Off', value: '15' },
            { label: '20%+ Off', value: '20' },
            { label: '25%+ Off', value: '25' },
          ].map((d) => (
            <button
              key={d.label}
              type="button"
              onClick={() => updateParam('minDiscount', d.value)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors ${
                minDiscount === d.value
                  ? 'border-[#FF6B5E] bg-[#FFF1F0] text-[#FF6B5E]'
                  : 'border-[#E5E7EB] text-[#64748B] hover:border-[#FF6B5E]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-[#E5E7EB] pt-4">
        <label className="flex items-center gap-2.5 cursor-pointer text-sm text-[#273444]">
          <input
            type="checkbox"
            checked={inStock === 'true'}
            onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
            className="h-4 w-4 rounded border-[#E5E7EB] text-[#20B2AA] focus:ring-[#20B2AA]"
          />
          <span>In Stock Only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Top Search/Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444]">
            Explore Products
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Showing {products.length} of {pagination.total} curated items
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (e.target.value === '') updateParam('search', '');
              }}
              placeholder="Search name, brand, category..."
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-3.5 pr-10 py-2 text-sm focus:bg-white focus:border-[#20B2AA] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Filter by search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#FF6B5E]"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
            className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm font-medium text-[#273444] focus:border-[#20B2AA] focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="popular">Most Popular</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm font-medium text-[#273444]"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#FF6B5E]" />
            Filters
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-card">
            {FiltersPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-12 text-center">
              <p className="font-display text-lg font-bold text-[#273444]">
                No matching products found
              </p>
              <p className="text-sm text-[#64748B] mt-1 mb-5">
                Try adjusting your search keywords or clearing one of your active filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl bg-[#FF6B5E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#F25548]"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(page - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm font-medium text-[#273444] disabled:opacity-40 hover:border-[#20B2AA]"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>

                  {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateParam('page', String(p))}
                        className={`h-9 w-9 rounded-xl text-sm font-semibold transition-colors ${
                          p === page
                            ? 'bg-[#FF6B5E] text-white'
                            : 'border border-[#E5E7EB] bg-white text-[#273444] hover:border-[#20B2AA]'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => updateParam('page', String(page + 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm font-medium text-[#273444] disabled:opacity-40 hover:border-[#20B2AA]"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#273444]/40 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full overflow-y-auto p-6 shadow-xl z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display text-lg font-bold text-[#273444]">Filter Products</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-[#64748B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FiltersPanel}
          </div>
        </div>
      )}
    </div>
  );
};
