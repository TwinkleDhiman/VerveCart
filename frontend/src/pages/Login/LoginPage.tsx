import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Sparkles, UserCheck, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLogin = async (loginEmail: string, loginPass: string) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(loginEmail, loginPass);
      showToast(`Welcome back, ${user.name}!`, 'success');
      if (user.role === 'ADMIN' && from === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-8 shadow-card">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF6B5E] text-white">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#273444]">Welcome Back</h1>
          <p className="text-sm text-[#64748B] mt-1">Sign in to manage your cart, wishlist & orders</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#273444] mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-[#20B2AA] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#273444] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-[#20B2AA] focus:outline-none"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Sign In
          </Button>
        </form>

        {/* Demo Quick Access */}
        <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
            Demo Accounts (Seeded)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => performLogin('alex@vervecart.com', 'CustomerPassword123!')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#20B2AA] bg-white px-3 py-2 text-xs font-semibold text-[#20B2AA] hover:bg-[#E9F8F7] transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => performLogin('admin@vervecart.com', 'AdminPassword123!')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#FF6B5E] bg-white px-3 py-2 text-xs font-semibold text-[#FF6B5E] hover:bg-[#FFF1F0] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Demo Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          New to VerveCart?{' '}
          <Link to="/register" className="font-semibold text-[#FF6B5E] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
