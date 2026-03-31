'use client';

import React from "react"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Mail, Home } from 'lucide-react';

const COUNTRY_CODES = [
  { code: '+1 (US)', label: '+1 (US)' },
  { code: '+1 (CA)', label: '+1 (CA)' },
  { code: '+1 (PR)', label: '+1 (PR)' },
  { code: '+52 (MX)', label: '+52 (MX)' },
  { code: '+44 (UK)', label: '+44 (UK)' },
  { code: '+49 (DE)', label: '+49 (DE)' },
  { code: '+33 (FR)', label: '+33 (FR)' },
  { code: '+39 (IT)', label: '+39 (IT)' },
  { code: '+34 (ES)', label: '+34 (ES)' },
  { code: '+31 (NL)', label: '+31 (NL)' },
  { code: '+41 (CH)', label: '+41 (CH)' },
  { code: '+46 (SE)', label: '+46 (SE)' },
  { code: '+353 (IE)', label: '+353 (IE)' },
  { code: '+91 (IN)', label: '+91 (IN)' },
  { code: '+86 (CN)', label: '+86 (CN)' },
  { code: '+81 (JP)', label: '+81 (JP)' },
  { code: '+82 (KR)', label: '+82 (KR)' },
  { code: '+65 (SG)', label: '+65 (SG)' },
  { code: '+61 (AU)', label: '+61 (AU)' },
  { code: '+64 (NZ)', label: '+64 (NZ)' },
  { code: '+971 (UAE)', label: '+971 (UAE)' },
  { code: '+966 (SA)', label: '+966 (SA)' },
  { code: '+974 (QA)', label: '+974 (QA)' },
  { code: '+973 (BH)', label: '+973 (BH)' },
  { code: '+234 (NG)', label: '+234 (NG)' },
  { code: '+27 (ZA)', label: '+27 (ZA)' },
  { code: '+254 (KE)', label: '+254 (KE)' },
  { code: '+233 (GH)', label: '+233 (GH)' },
  { code: '+20 (EG)', label: '+20 (EG)' },
  { code: '+55 (BR)', label: '+55 (BR)' },
  { code: '+54 (AR)', label: '+54 (AR)' },
];

export default function GetStarted() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    country: '+1 (US)',
    phone: '',
    email: '',
    address: '',
    referralCode: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<'EMAIL' | 'HOME'>('EMAIL');
  const [updatingPreference, setUpdatingPreference] = useState(false);

  const handleProceed = async () => {
    setUpdatingPreference(true);
    try {
      await fetch('/api/auth/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentDeliveryMethod: deliveryMethod })
      });
    } catch (err) {
      console.error('Failed to save preference', err);
    } finally {
      setUpdatingPreference(false);
      router.push('/dashboard');
      router.refresh();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          country: formData.country,
          fullName: formData.fullName,
          address: formData.address,
          referralCode: formData.referralCode
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Success
      setShowSuccessModal(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4" style={{
      background: 'linear-gradient(135deg, #0f172a 0%, #1a1f3a 100%)'
    }}>
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000cc] p-4 opacity-100 transition-opacity">
          <div className="bg-[#1e293b] rounded-xl shadow-2xl p-6 md:p-8 w-full max-w-md border border-[#334155] animate-in fade-in zoom-in duration-300">
            <h2 className="text-2xl md:text-[22px] font-bold text-[#22c55e] mb-2 text-center">Account Created Successfully!</h2>
            <p className="text-[#9ca3af] text-sm text-center mb-6 leading-relaxed px-2">
              One last step. How would you like to receive your legal documents for review and signing?
            </p>

            <div className="space-y-4 mb-6">
              {/* Email Delivery */}
              <button
                type="button"
                onClick={() => setDeliveryMethod('EMAIL')}
                className={`w-full flex items-start p-4 rounded-lg border text-left transition-all ${
                  deliveryMethod === 'EMAIL' 
                    ? 'border-[#22c55e] bg-[#22c55e]/5' 
                    : 'border-[#334155] bg-transparent hover:border-[#475569]'
                }`}
              >
                <div className={`mt-0.5 mr-4 ${deliveryMethod === 'EMAIL' ? 'text-[#22c55e]' : 'text-[#6b7280]'}`}>
                  <Mail size={22} />
                </div>
                <div>
                  <h3 className="text-white font-medium mb-1 text-[15px]">Email Delivery</h3>
                  <p className="text-[#9ca3af] text-[13px] leading-relaxed pr-2">
                    Documents will be sent to your registered email for e-signing.
                  </p>
                </div>
              </button>

              {/* Home Delivery */}
              <button
                type="button"
                onClick={() => setDeliveryMethod('HOME')}
                className={`w-full flex items-start p-4 rounded-lg border text-left transition-all ${
                  deliveryMethod === 'HOME' 
                    ? 'border-[#22c55e] bg-[#22c55e]/5' 
                    : 'border-[#334155] bg-transparent hover:border-[#475569]'
                }`}
              >
                <div className={`mt-0.5 mr-4 ${deliveryMethod === 'HOME' ? 'text-[#22c55e]' : 'text-[#6b7280]'}`}>
                  <Home size={22} />
                </div>
                <div>
                  <h3 className="text-white font-medium mb-1 text-[15px]">Home Delivery</h3>
                  <p className="text-[#9ca3af] text-[13px] leading-relaxed pr-2">
                    Physical copies will be dispatched to your address on file.
                  </p>
                </div>
              </button>
            </div>

            <button
              onClick={handleProceed}
              disabled={updatingPreference}
              className="w-full bg-[#22c55e] hover:bg-[#16a34a] active:scale-95 text-white font-bold py-3.5 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 text-[15px]"
            >
              {updatingPreference ? 'Saving...' : 'Proceed to Dashboard'}
            </button>
          </div>
        </div>
      )}

      <div className="w-full max-w-md my-8">
        {/* Card */}
        <div className="bg-[#1e293b] rounded-xl shadow-2xl p-8 md:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-2">
              <span className="text-[#dc2626]">Create Your</span>
              <br />
              <span className="text-white">Brickstone Account</span>
            </h1>
            <p className="text-[#9ca3af] text-sm md:text-base">
              Secure your financial future. Start by filling out your details below.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-2 rounded text-sm">
                {error}
              </div>
            )}

            {/* Username */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Username (Unique)
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                placeholder="Make it unique"
                required
              />
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Full Name (As in ID)
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                placeholder="Enter your full name"
              />
            </div>

            {/* Country + Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-white text-sm font-medium mb-2">
                  Country Code
                </label>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all appearance-none cursor-pointer"
                >
                  {COUNTRY_CODES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-white text-sm font-medium mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                  placeholder="5555555555"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                placeholder="hontheodo@gmail.com"
                required
              />
            </div>

            {/* Home Address */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Home Address <span className="text-[#9ca3af]">(Optional: for dispatch of legal documents)</span>
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={3}
                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all resize-none"
                placeholder="123 lovin lovin"
              />
            </div>

            {/* Referral Code */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-white text-sm font-medium">
                  Referral Code <span className="text-[#9ca3af]">(Optional)</span>
                </label>
                {formData.referralCode && (
                  <span className="text-[#22c55e] text-sm font-semibold">+$50 Credit</span>
                )}
              </div>
              <input
                type="text"
                name="referralCode"
                value={formData.referralCode}
                onChange={handleChange}
                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                placeholder="e.g. BONUS50"
              />
              <p className="text-[#6b7280] text-xs mt-2">
                Enter a valid referral code to get an instant $50 trading credit.
              </p>
            </div>

            {/* Password + Confirm Password */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-white text-sm font-medium mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
              <div>
                <label className="block text-white text-sm font-medium mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* Create Account Button */}
            <button
              type="submit"
              disabled={loading}
              className="block w-full bg-[#dc2626] hover:bg-[#b91c1c] active:scale-95 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl text-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-8 text-center space-y-3">
            <p className="text-[#9ca3af] text-sm">
              Already have an account?{' '}
              <a href="/login" className="text-[#dc2626] font-semibold hover:underline">
                Log In
              </a>
            </p>
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1 text-[#9ca3af] text-sm hover:text-white transition-colors"
            >
              <ChevronLeft size={16} />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
