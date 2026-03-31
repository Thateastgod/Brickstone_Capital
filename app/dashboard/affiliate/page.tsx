'use client';

import { useState, useEffect } from 'react';
import { Share2, Users, DollarSign, Copy, Check, Loader2 } from 'lucide-react';

export default function AffiliatePage() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        fetch('/api/affiliate')
            .then(res => res.json())
            .then(data => {
                setData(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const copyToClipboard = () => {
        if (!data?.referralCode) return;
        const link = `${window.location.origin}/register?ref=${data.referralCode}`;
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-[#9ca3af]" />
            </div>
        );
    }

    if (!data) return null;

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-light text-white">Affiliate Program</h1>
                <p className="text-[#9ca3af] mt-2">Invite investors and earn rewards.</p>
            </div>

            <div className="h-px w-full bg-[#334155]"></div>

            {/* Referral Link Section */}
            <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]">
                <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                    <Share2 className="text-[#dc2626]" size={20} />
                    Your Unique Referral Link
                </h2>
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 bg-[#0f172a] p-4 rounded-lg border border-[#334155] text-[#9ca3af] font-mono text-sm truncate">
                        {typeof window !== 'undefined' ? `${window.location.origin}/register?ref=${data.referralCode}` : 'Loading...'}
                    </div>
                    <button
                        onClick={copyToClipboard}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold rounded-lg transition-colors whitespace-nowrap"
                    >
                        {copied ? <Check size={18} /> : <Copy size={18} />}
                        {copied ? 'Copied!' : 'Copy Link'}
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-[#9ca3af] text-sm font-medium uppercase">Total Referrals</p>
                        <Users className="text-[#60a5fa] opacity-80" size={24} />
                    </div>
                    <p className="text-3xl font-bold text-white">{data.stats.totalReferrals}</p>
                </div>

                <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-[#9ca3af] text-sm font-medium uppercase">Active Users</p>
                        <Check className="text-[#22c55e] opacity-80" size={24} />
                    </div>
                    <p className="text-3xl font-bold text-white">{data.stats.activeReferrals}</p>
                </div>

                <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-[#9ca3af] text-sm font-medium uppercase">Total Earned</p>
                        <DollarSign className="text-[#fbbf24] opacity-80" size={24} />
                    </div>
                    <p className="text-3xl font-bold text-white">${data.stats.totalEarned.toLocaleString()}</p>
                </div>
            </div>

            {/* Referrals Table */}
            <div className="bg-[#1e293b] rounded-lg border border-[#334155] overflow-hidden">
                <div className="p-6 border-b border-[#334155]">
                    <h3 className="text-white font-bold text-lg">Referred Users</h3>
                </div>

                {data.referrals.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-[#0f172a] text-[#9ca3af] text-xs uppercase font-medium">
                                <tr>
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Joined Date</th>
                                    <th className="px-6 py-4 text-right">Reward</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#334155]">
                                {data.referrals.map((user: any) => (
                                    <tr key={user.id} className="hover:bg-[#334155]/30 transition-colors">
                                        <td className="px-6 py-4 text-white font-medium">{user.username}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${user.status === 'Verified'
                                                    ? 'bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/20'
                                                    : 'bg-[#fbbf24]/10 text-[#fbbf24] border border-[#fbbf24]/20'
                                                }`}>
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-[#9ca3af] text-sm">
                                            {new Date(user.joinedAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-white text-right font-medium">
                                            ${user.status === 'Verified' ? '50.00' : '0.00'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-12 text-center text-[#9ca3af]">
                        <Users className="mx-auto h-12 w-12 mb-4 opacity-50" />
                        <p>No referrals yet. Share your link to get started!</p>
                    </div>
                )}
            </div>
        </div>
    );
}

