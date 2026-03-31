'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            setSubmitted(true);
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
                <div className="bg-[#1e293b] rounded-xl shadow-2xl p-8 md:p-10">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-3">
                            <span className="text-[#dc2626]">Reset Your</span>
                            <br />
                            <span className="text-white">Password</span>
                        </h1>
                        <p className="text-[#9ca3af] text-sm md:text-base">
                            {submitted
                                ? 'Check your email for further instructions.'
                                : 'Enter your email address and we\'ll send you a link to reset your password.'
                            }
                        </p>
                    </div>

                    {submitted ? (
                        /* Success State */
                        <div className="space-y-6">
                            <div className="bg-green-900/30 border border-green-600/50 text-green-200 px-4 py-4 rounded-lg text-sm text-center">
                                <svg className="w-8 h-8 mx-auto mb-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <p className="font-medium">If an account with that email exists, a password reset link has been sent.</p>
                                <p className="mt-1 text-green-300/70 text-xs">The link will expire in 1 hour.</p>
                            </div>

                            <Link
                                href="/login"
                                className="block w-full bg-[#dc2626] hover:bg-[#b91c1c] active:scale-95 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl text-center"
                            >
                                Back to Login
                            </Link>
                        </div>
                    ) : (
                        /* Form */
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-2 rounded text-sm">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-white text-sm font-medium mb-2">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="block w-full bg-[#dc2626] hover:bg-[#b91c1c] active:scale-95 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl text-center disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Sending...' : 'Send Reset Link'}
                            </button>
                        </form>
                    )}

                    {/* Footer */}
                    <div className="mt-8 text-center">
                        <Link
                            href="/login"
                            className="text-[#9ca3af] text-sm hover:text-white transition-colors"
                        >
                            ← Back to Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
