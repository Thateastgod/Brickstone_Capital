'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Filter, Eye, MoreVertical, Shield, Ban, Lock, Globe, UserCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function UsersPage() {
    const router = useRouter();
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [kycFilter, setKycFilter] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                const query = new URLSearchParams({ search });
                if (statusFilter) query.append('status', statusFilter);
                if (kycFilter) query.append('kyc', kycFilter);

                const res = await fetch(`/api/superadmin/users?${query.toString()}`);
                const data = await res.json();
                setUsers(data.users || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        const timeout = setTimeout(fetchUsers, 300);
        return () => clearTimeout(timeout);
    }, [search, statusFilter, kycFilter]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">User Management</h1>
                    <p className="text-[#9ca3af] text-sm">View and manage all registered accounts.</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                        <input
                            type="text"
                            placeholder="Search users..."
                            className="bg-[#1e293b] border border-[#334155] rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-[#dc2626] outline-none w-40 sm:w-64 transition-all focus:w-48 sm:focus:w-80"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm transition-colors ${showFilters ? 'bg-[#334155] border-[#475569] text-white' : 'bg-[#1e293b] border-[#334155] text-[#9ca3af] hover:text-white'}`}
                    >
                        <Filter size={16} />
                        Filters
                    </button>
                </div>
            </div>

            {/* Expanded Filters */}
            {showFilters && (
                <div className="bg-[#1e293b] p-4 rounded-lg border border-[#334155] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-2">
                    <div>
                        <label className="block text-xs text-[#64748b] mb-1 uppercase">Account Status</label>
                        <select
                            className="w-full bg-[#0f172a] border border-[#334155] rounded px-3 py-2 text-sm text-white outline-none focus:border-[#3b82f6]"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">All Statuses</option>
                            <option value="ACTIVE">Active</option>
                            <option value="SUSPENDED">Suspended</option>
                            <option value="FROZEN">Frozen</option>
                            <option value="CLOSED">Closed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs text-[#64748b] mb-1 uppercase">KYC Status</label>
                        <select
                            className="w-full bg-[#0f172a] border border-[#334155] rounded px-3 py-2 text-sm text-white outline-none focus:border-[#3b82f6]"
                            value={kycFilter}
                            onChange={(e) => setKycFilter(e.target.value)}
                        >
                            <option value="">All Levels</option>
                            <option value="VERIFIED">Verified</option>
                            <option value="PENDING">Pending Review</option>
                            <option value="UNVERIFIED">Unverified</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </div>
                </div>
            )}

            <div className="bg-[#1e293b] rounded-lg border border-[#334155] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-[#0f172a] text-[#9ca3af] text-xs uppercase font-medium">
                            <tr>
                                <th className="px-6 py-4">Investor</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Portfolio</th>
                                <th className="px-6 py-4">Location</th>
                                <th className="px-6 py-4">Activity</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#334155]">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-[#9ca3af]">
                                        <div className="flex flex-col items-center">
                                            <div className="animate-spin h-8 w-8 border-4 border-[#3b82f6] border-t-transparent rounded-full mb-3"></div>
                                            Loading user database...
                                        </div>
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-[#9ca3af]">
                                        No users found matching your search criteria.
                                    </td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr key={user.id} className="hover:bg-[#334155]/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-[#dc2626]/10 flex items-center justify-center text-[#dc2626] font-bold text-sm border border-[#dc2626]/20">
                                                    {user.name.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-white font-medium text-sm flex items-center gap-2">
                                                        {user.name}
                                                        {user.riskLevel === 'HIGH' && <span className="bg-red-500/20 text-red-500 text-[10px] px-1 rounded border border-red-500/20">HIGH RISK</span>}
                                                    </p>
                                                    <p className="text-[#64748b] text-xs">{user.email}</p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-[#64748b] text-[10px] font-mono bg-[#0f172a] px-1.5 py-0.5 rounded">{user.investorId}</span>
                                                        {user.role === 'SUPER_ADMIN' && <Shield size={12} className="text-purple-500" />}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1.5 items-start">
                                                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${user.accountStatus === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                                        user.accountStatus === 'FROZEN' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                                                            'bg-red-500/10 text-red-500 border-red-500/20'
                                                    }`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full ${user.accountStatus === 'ACTIVE' ? 'bg-emerald-500' :
                                                            user.accountStatus === 'FROZEN' ? 'bg-blue-500' : 'bg-red-500'
                                                        }`}></div>
                                                    {user.accountStatus}
                                                </span>

                                                <span className={`text-[10px] font-medium ${user.kycStatus === 'VERIFIED' ? 'text-emerald-500' :
                                                        user.kycStatus === 'PENDING' ? 'text-amber-500' :
                                                            'text-[#64748b]'
                                                    }`}>
                                                    {user.kycStatus === 'VERIFIED' ? 'Identity Verified' :
                                                        user.kycStatus === 'PENDING' ? 'KYC Pending' : 'Unverified'}
                                                </span>

                                                {(user.flags.withdrawalLocked || user.flags.investingLocked) && (
                                                    <div className="flex gap-1">
                                                        {user.flags.withdrawalLocked && <Lock size={12} className="text-amber-500" />}
                                                        {user.flags.investingLocked && <Ban size={12} className="text-red-500" />}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="text-white font-mono text-sm tracking-tight">${user.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                                                <p className="text-[#64748b] text-xs">Available Capital</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-[#9ca3af] text-sm">
                                                <Globe size={14} />
                                                <span>{user.country}</span>
                                            </div>
                                            <p className="text-[#64748b] text-xs mt-0.5 ml-5">Officer: <span className="text-[#cbd5e1]">{user.officer}</span></p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs text-[#9ca3af] space-y-1">
                                                <div className="flex justify-between w-24">
                                                    <span>Investments:</span>
                                                    <span className="text-white font-medium">{user.counts.investments}</span>
                                                </div>
                                                <div className="flex justify-between w-24">
                                                    <span>Tickets:</span>
                                                    <span className="text-white font-medium">{user.counts.tickets}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Link
                                                    href={`/superadmin/users/${user.id}`}
                                                    className="flex items-center gap-1 px-3 py-1.5 bg-[#3b82f6] hover:bg-[#2563eb] text-white text-xs font-medium rounded shadow transition-colors"
                                                >
                                                    <Eye size={12} /> View Profile
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="bg-[#0f172a] px-6 py-4 border-t border-[#334155] flex justify-between items-center text-xs text-[#9ca3af]">
                    <span>Showing {users.length} results</span>
                    <div className="flex gap-2">
                        <button className="px-3 py-1 bg-[#1e293b] border border-[#334155] rounded hover:text-white disabled:opacity-50" disabled>Previous</button>
                        <button className="px-3 py-1 bg-[#1e293b] border border-[#334155] rounded hover:text-white disabled:opacity-50" disabled>Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
