'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldCheck } from 'lucide-react';

export default function SuperAdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/superadmin/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                router.push('/superadmin');
            } else {
                alert('Invalid Admin Credentials');
            }
        } catch (err) {
            console.error(err);
            alert('Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 text-white">
            <div className="w-full max-w-md bg-[#1e293b] p-8 rounded-xl border border-[#334155] shadow-2xl">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-[#dc2626]/20 border border-[#dc2626] rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShieldCheck className="h-8 w-8 text-[#dc2626]" />
                    </div>
                    <h1 className="text-2xl font-bold">Super Admin Portal</h1>
                    <p className="text-[#9ca3af] mt-2 text-sm">Restricted Access Only</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-[#9ca3af] mb-1">Admin Email</label>
                        <input
                            type="email"
                            required
                            className="w-full p-3 bg-[#0f172a] border border-[#334155] rounded-lg focus:border-[#dc2626] outline-none transition-colors"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[#9ca3af] mb-1">Password</label>
                        <input
                            type="password"
                            required
                            className="w-full p-3 bg-[#0f172a] border border-[#334155] rounded-lg focus:border-[#dc2626] outline-none transition-colors"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-[#dc2626] text-white font-bold rounded-lg hover:bg-[#b91c1c] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {loading && <Loader2 className="animate-spin h-5 w-5" />}
                        {loading ? 'Verifying...' : 'Authenticate'}
                    </button>
                </form>
            </div>
        </div>
    );
}
