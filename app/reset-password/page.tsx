'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (!token) {
            setError('Invalid reset link. Please request a new password reset.');
        }
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (newPassword.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, newPassword }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            setSuccess(true);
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
                            <span className="text-[#dc2626]">Set Your</span>
                            <br />
                            <span className="text-white">New Password</span>
                        </h1>
                        <p className="text-[#9ca3af] text-sm md:text-base">
                            {success
                                ? 'Your password has been updated successfully.'
                                : 'Enter your new password below.'
                            }
                        </p>
                    </div>

                    {success ? (
                        /* Success State */
                        <div className="space-y-6">
                            <div className="bg-green-900/30 border border-green-600/50 text-green-200 px-4 py-4 rounded-lg text-sm text-center">
                                <svg className="w-8 h-8 mx-auto mb-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="font-medium">Password reset successful!</p>
                                <p className="mt-1 text-green-300/70 text-xs">You can now log in with your new password.</p>
                            </div>

                            <Link
                                href="/login"
                                className="block w-full bg-[#dc2626] hover:bg-[#b91c1c] active:scale-95 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl text-center"
                            >
                                Go to Login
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
                                    New Password
                                </label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                                    placeholder="••••••••"
                                    required
                                    minLength={8}
                                    disabled={!token}
                                />
                            </div>

                            <div>
                                <label className="block text-white text-sm font-medium mb-2">
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-30 transition-all"
                                    placeholder="••••••••"
                                    required
                                    minLength={8}
                                    disabled={!token}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !token}
                                className="block w-full bg-[#dc2626] hover:bg-[#b91c1c] active:scale-95 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl text-center disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Resetting...' : 'Reset Password'}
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

export default function ResetPassword() {
    return (
        <Suspense fallback={
            <div className="min-h-screen w-full flex items-center justify-center" style={{
                background: 'linear-gradient(135deg, #0f172a 0%, #1a1f3a 100%)'
            }}>
                <div className="text-white text-lg">Loading...</div>
            </div>
        }>
            <ResetPasswordForm />
        </Suspense>
    );
}
