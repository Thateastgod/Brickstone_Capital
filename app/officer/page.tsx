'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, TrendingUp, MessageSquare, ShieldAlert, Loader2, ArrowRight } from 'lucide-react';

export default function OfficerDashboardOverview() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch quick overview stats
        fetch('/api/officer/stats')
            .then(res => res.json())
            .then(data => {
                setStats(data);
                setLoading(false);
            })
            .catch(console.error);
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-full">
                <Loader2 className="animate-spin text-[#9ca3af]" size={32} />
            </div>
        );
    }

    return (
        <div className="animate-in fade-in duration-500 max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-light text-white">Officer Overview</h1>
                <p className="text-[#9ca3af] mt-2">Manage your assigned accounts, secure communications, and compliance notifications here.</p>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl p-6 shadow-lg relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#3b82f6]/10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <div className="p-2 bg-[#1e293b] rounded-lg">
                            <Users className="text-[#3b82f6] w-6 h-6" />
                        </div>
                    </div>
                    <p className="text-sm text-[#9ca3af] font-medium mb-1">Total Assigned Clients</p>
                    <h3 className="text-3xl font-light text-white tracking-tight">{stats?.total_clients || '0'}</h3>
                </div>

                <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl p-6 shadow-lg relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-500/10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <div className="p-2 bg-[#1e293b] rounded-lg">
                            <TrendingUp className="text-green-500 w-6 h-6" />
                        </div>
                    </div>
                    <p className="text-sm text-[#9ca3af] font-medium mb-1">Portfolio Under Mgt.</p>
                    <h3 className="text-3xl font-light text-white tracking-tight">${stats?.aum ? stats.aum.toLocaleString() : '0.00'}</h3>
                </div>

                <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl p-6 shadow-lg relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-500/10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <div className="p-2 bg-[#1e293b] rounded-lg">
                            <MessageSquare className="text-purple-500 w-6 h-6" />
                        </div>
                    </div>
                    <p className="text-sm text-[#9ca3af] font-medium mb-1">Pending Messages</p>
                    <h3 className="text-3xl font-light text-white tracking-tight">0</h3>
                </div>

                <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl p-6 shadow-lg relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-yellow-500/10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <div className="p-2 bg-[#1e293b] rounded-lg">
                            <ShieldAlert className="text-yellow-500 w-6 h-6" />
                        </div>
                    </div>
                    <p className="text-sm text-[#9ca3af] font-medium mb-1">Pending KYC Reviews</p>
                    <h3 className="text-3xl font-light text-white tracking-tight">{stats?.pending_kyc || '0'}</h3>
                </div>
            </div>

            {/* Quick Actions / Recent Activity Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Actions */}
                <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl p-6 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1e293b]/50 to-transparent pointer-events-none"></div>
                    <h3 className="text-xl font-bold text-white mb-6 relative z-10 flex items-center gap-2">
                        <div className="w-1.5 h-6 bg-[#3b82f6] rounded-full"></div>
                        Workspace Actions
                    </h3>
                    
                    <div className="space-y-4 relative z-10">
                        <Link href="/officer/clients" className="flex items-center justify-between p-4 rounded-lg border border-[#334155] bg-[#1e293b]/30 hover:bg-[#1e293b] transition-all group">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#3b82f6]/10 flex items-center justify-center">
                                    <Users className="text-[#3b82f6] w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-semibold text-white group-hover:text-[#3b82f6] transition-colors">Manage My Clients</p>
                                    <p className="text-xs text-[#9ca3af]">View portfolios, send secure messages, assign deals</p>
                                </div>
                            </div>
                            <ArrowRight className="text-[#64748b] group-hover:text-[#3b82f6] transform group-hover:translate-x-1 transition-all" size={20} />
                        </Link>
                    </div>
                </div>

                {/* System Notice */}
                <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl p-6 relative overflow-hidden flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-full bg-[#1e293b] flex items-center justify-center border border-[#334155] mb-4 shadow-inner">
                        <ShieldAlert className="text-[#9ca3af] w-8 h-8 opacity-50" />
                    </div>
                    <p className="text-[#9ca3af] max-w-sm mx-auto italic text-sm">
                        "Your communications through this portal are end-to-end encrypted. Routine audits are enabled."
                    </p>
                </div>
            </div>
        </div>
    );
}
