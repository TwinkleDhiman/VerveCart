import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  MapPin,
  Package,
  Heart,
  LogOut,
  Plus,
  Trash2,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import type { Address } from '../../types';
import { Button } from '../../components/common/Button';

export const ProfilePage: React.FC = () => {
  const { user, updateUserLocal, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showNewAddr, setShowNewAddr] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    isDefault: false,
  });

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
    }
    api
      .get('/addresses')
      .then((res) => setAddresses(res.data.data.addresses || []))
      .catch(() => {});
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', { name, phone });
      updateUserLocal(res.data.data.user);
      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/addresses', addrForm);
      setAddresses((prev) => [res.data.data.address, ...prev]);
      setShowNewAddr(false);
      setAddrForm({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'United States',
        isDefault: false,
      });
      showToast('Address added!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not add address.', 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await api.delete(`/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Address removed.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not delete address.', 'error');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await api.put(`/addresses/${id}`, { isDefault: true });
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
      showToast('Default delivery address updated.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not update address.', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#273444]">
            Account Dashboard
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Manage your personal details, saved delivery addresses, and orders.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="w-4 h-4 text-[#FF6B5E]" />
          Logout
        </Button>
      </div>

      {/* Quick Nav Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Link
          to="/orders"
          className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-card hover:border-[#20B2AA] transition-colors flex items-center gap-4"
        >
          <div className="h-12 w-12 rounded-2xl bg-[#E9F8F7] text-[#20B2AA] flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="font-display text-base font-bold text-[#273444]">Order History</p>
            <p className="text-xs text-[#64748B]">Track packages & invoices</p>
          </div>
        </Link>

        <Link
          to="/wishlist"
          className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-card hover:border-[#FF6B5E] transition-colors flex items-center gap-4"
        >
          <div className="h-12 w-12 rounded-2xl bg-[#FFF1F0] text-[#FF6B5E] flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <p className="font-display text-base font-bold text-[#273444]">My Wishlist</p>
            <p className="text-xs text-[#64748B]">View saved favorites</p>
          </div>
        </Link>

        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-[#EDF6FB] text-[#4DA8DA] flex items-center justify-center">
            <UserIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="font-display text-base font-bold text-[#273444]">{user?.role}</p>
            <p className="text-xs text-[#64748B]">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Edit Profile */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-[#273444] mb-4">
              Personal Information
            </h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#20B2AA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Email</label>
                <input
                  disabled
                  value={user?.email || ''}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#64748B] cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Phone Number</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#20B2AA] focus:outline-none"
                />
              </div>
              <Button type="submit" variant="primary" loading={savingProfile}>
                Save Changes
              </Button>
            </form>
          </div>
        </div>

        {/* Saved Addresses */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#273444] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#FF6B5E]" />
                Saved Addresses
              </h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowNewAddr((prev) => !prev)}
              >
                <Plus className="w-4 h-4" />
                {showNewAddr ? 'Cancel' : 'Add Address'}
              </Button>
            </div>

            {showNewAddr && (
              <form
                onSubmit={handleAddAddress}
                className="mb-5 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Label (Home / Office)"
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Full Name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Phone"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Street Address"
                    value={addrForm.street}
                    onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="State"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Postal Code"
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Country"
                    value={addrForm.country}
                    onChange={(e) => setAddrForm({ ...addrForm, country: e.target.value })}
                    className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <Button type="submit" variant="primary" size="sm">
                  Save Address
                </Button>
              </form>
            )}

            {addresses.length === 0 ? (
              <p className="text-sm text-[#64748B]">No saved addresses yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`rounded-2xl border p-4 ${
                      addr.isDefault ? 'border-[#20B2AA] bg-[#E9F8F7]/40' : 'border-[#E5E7EB]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="rounded-full bg-white border border-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-bold text-[#273444]">
                        {addr.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {!addr.isDefault ? (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(addr.id)}
                            className="text-[11px] font-semibold text-[#20B2AA] hover:underline"
                          >
                            Set Default
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#20B2AA]">
                            <Check className="w-3 h-3" /> Default
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="p-1 text-[#64748B] hover:text-red-500"
                          aria-label="Delete address"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-[#273444]">{addr.fullName}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {addr.street}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">{addr.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
