'use client';

import React from "react"
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrUsername: formData.email, // Using email field for emailOrUsername
          password: formData.password
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Success
      if (data.user?.role === 'OFFICER') {
          router.push('/officer');
      } else if (data.user?.role === 'SUPER_ADMIN') {
          router.push('/superadmin');
      } else {
          router.push('/dashboard');
      }
      router.refresh(); // Refresh to update middleware/server state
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
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-[#1e293b] rounded-xl shadow-2xl p-8 md:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-3">
              <span className="text-[#dc2626]">Log In to Your</span>
              <br />
              <span className="text-white">Brickstone</span>
              <br />
              <span className="text-white">Account</span>
            </h1>
            <p className="text-[#9ca3af] text-sm md:text-base">
              Welcome back. Access your portfolio and investment opportunities.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-2 rounded text-sm">
                {error}
              </div>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Email Address or Username
              </label>
              <input
                type="text"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                placeholder="you@example.com"
                required
              />
            </div>

            {/* Password */}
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

            {/* Forgot Password Link */}
            <div className="flex justify-end -mt-2">
              <a
                href="/forgot-password"
                className="text-[#dc2626] text-sm font-medium hover:underline transition-colors"
              >
                Forgot Password?
              </a>
            </div>

            {/* Log In Button */}
            <button
              type="submit"
              disabled={loading}
              className="block w-full bg-[#dc2626] hover:bg-[#b91c1c] active:scale-95 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl text-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-8 text-center space-y-3">
            <p className="text-[#9ca3af] text-sm">
              Don't have an account?{' '}
              <a href="/get-started" className="text-[#dc2626] font-semibold hover:underline transition-colors">
                Sign Up
              </a>
            </p>
            <a
              href="/"
              className="inline-block text-[#9ca3af] text-sm hover:text-white transition-colors"
            >
              Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
