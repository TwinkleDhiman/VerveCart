import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Mail, Phone, MapPin, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#F8FAFC] border-t border-[#E5E7EB] mt-16">
      {/* Trust Highlights */}
      <div className="border-b border-[#E5E7EB] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF1F0] text-[#FF6B5E] shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-display text-sm font-semibold text-[#273444]">Fast & Free Shipping</h4>
              <p className="text-xs text-[#64748B]">Complimentary delivery on all orders over $99</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9F8F7] text-[#20B2AA] shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-display text-sm font-semibold text-[#273444]">Secure Checkout</h4>
              <p className="text-xs text-[#64748B]">Encrypted transactions & verified order tracking</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDF6FB] text-[#4DA8DA] shrink-0">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-display text-sm font-semibold text-[#273444]">30-Day Hassle-Free Returns</h4>
              <p className="text-xs text-[#64748B]">Easy exchanges and full support anytime</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5 mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6B5E] text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-display text-xl font-bold text-[#273444]">
              Verve<span className="text-[#FF6B5E]">Cart</span>
            </span>
          </Link>
          <p className="text-sm text-[#64748B] leading-relaxed mb-4">
            Curated lifestyle essentials, modern electronics, fashion, and home craftsmanship designed to brighten every day.
          </p>
          <div className="flex gap-2">
            {['Instagram', 'Twitter', 'YouTube'].map((social) => (
              <a
                key={social}
                href={`#${social.toLowerCase()}`}
                onClick={(e) => e.preventDefault()}
                className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:border-[#20B2AA] hover:text-[#20B2AA] transition-colors"
              >
                {social}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-[#273444] mb-4">Shop & Explore</h4>
          <ul className="space-y-2.5 text-sm text-[#64748B]">
            <li><Link to="/products" className="hover:text-[#FF6B5E] transition-colors">All Products</Link></li>
            <li><Link to="/products?featured=true" className="hover:text-[#FF6B5E] transition-colors">Featured Picks</Link></li>
            <li><Link to="/products?trending=true" className="hover:text-[#FF6B5E] transition-colors">Trending Now</Link></li>
            <li><Link to="/products?minDiscount=20" className="hover:text-[#FF6B5E] transition-colors">Special Deals</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-[#273444] mb-4">Customer Support</h4>
          <ul className="space-y-2.5 text-sm text-[#64748B]">
            <li><Link to="/orders" className="hover:text-[#20B2AA] transition-colors">Track Your Order</Link></li>
            <li><Link to="/profile" className="hover:text-[#20B2AA] transition-colors">My Account</Link></li>
            <li><Link to="/wishlist" className="hover:text-[#20B2AA] transition-colors">Saved Wishlist</Link></li>
            <li><Link to="/products" className="hover:text-[#20B2AA] transition-colors">Shipping & Returns</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-[#273444] mb-4">About & Contact</h4>
          <ul className="space-y-2.5 text-sm text-[#64748B]">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#FF6B5E]" />
              support@vervecart.com
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#20B2AA]" />
              +1 (800) 555-0199
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#4DA8DA]" />
              Austin, TX · United States
            </li>
          </ul>
          <div className="mt-4 flex gap-4 text-xs text-[#64748B]">
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:underline">Privacy Policy</a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:underline">Terms & Conditions</a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E5E7EB] py-5 text-center text-xs text-[#64748B]">
        © {new Date().getFullYear()} VerveCart Commerce. Crafted with care.
      </div>
    </footer>
  );
};
