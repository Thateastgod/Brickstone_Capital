'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Briefcase, Search, Filter, Edit, Trash2, Loader2, MoreHorizontal } from 'lucide-react';

export default function DealsPage() {
    const [deals, setDeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetch('/api/superadmin/deals')
            .then(res => res.json())
            .then(data => {
                setDeals(data.deals || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Deal Management</h1>
                    <p className="text-[#9ca3af] text-sm">Create, publish, and track investment opportunities.</p>
                </div>
                <Link
                    href="/superadmin/deals/new"
                    className="flex items-center gap-2 px-4 py-2 bg-[#dc2626] hover:bg-[#b91c1c] text-white rounded-lg font-medium transition-colors"
                >
                    <Plus size={18} />
                    New Deal
                </Link>
            </div>

            {/* Filters */}
            <div className="flex justify-between items-center bg-[#1e293b] p-4 rounded-lg border border-[#334155]">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                    <input
                        type="text"
                        placeholder="Search deals..."
                        className="bg-[#0f172a] border border-[#334155] rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-[#dc2626] outline-none w-64"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-3 py-2 bg-[#0f172a] border border-[#334155] rounded-lg text-sm text-white hover:bg-[#334155]">
                        <Filter size={16} />
                        Status
                    </button>
                </div>
            </div>

            {/* Deals Grid */}
            {loading ? (
                <div className="text-center py-12 text-[#9ca3af]">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin mb-4" />
                    Loading deals...
                </div>
            ) : deals.length === 0 ? (
                <div className="text-center py-12 text-[#9ca3af] bg-[#1e293b] rounded-lg border border-[#334155]">
                    <Briefcase className="mx-auto h-12 w-12 opacity-50 mb-4" />
                    <p>No investment deals found.</p>
                    <Link href="/superadmin/deals/new" className="text-[#dc2626] hover:underline mt-2 inline-block">Create your first deal</Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {deals.map(deal => (
                        <DealCard key={deal.id} deal={deal} />
                    ))}
                </div>
            )}
        </div>
    );
}

function DealCard({ deal }: { deal: any }) {
    const statusColors: any = {
        'OPEN': 'bg-green-500',
        'RUNNING': 'bg-blue-500',
        'RETURNING': 'bg-purple-500',
        'CLOSED': 'bg-gray-500',
        'DRAFT': 'bg-yellow-500'
    };

    const statusColor = statusColors[deal.status] || 'bg-gray-500';

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this deal?')) return;

        try {
            const res = await fetch(`/api/superadmin/deals/${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                window.location.reload();
            } else {
                alert('Failed to delete deal');
            }
        } catch (err) {
            console.error(err);
            alert('Error deleting deal');
        }
    };

    return (
        <div className="bg-[#1e293b] rounded-lg border border-[#334155] overflow-hidden hover:border-[#64748b] transition-colors relative group">
            <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2 bg-[#0f172a]/90 text-white rounded hover:bg-white hover:text-[#0f172a]">
                    <MoreHorizontal size={16} />
                </button>
            </div>

            <div className="h-32 bg-[#0f172a] relative">
                <div className="absolute inset-0 bg-gradient-to-t from-[#1e293b] to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                    <div className="flex justify-between items-end">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded text-white ${statusColor}`}>
                            {deal.status}
                        </span>
                        <span className="text-[#9ca3af] text-xs font-mono">{deal.category}</span>
                    </div>
                </div>
            </div>

            <div className="p-5 space-y-4">
                <div>
                    <h3 className="text-white font-bold text-lg leading-tight mb-1">{deal.name}</h3>
                    <div className="flex justify-between text-sm text-[#9ca3af]">
                        <span>ROI: <span className="text-[#22c55e] font-bold">{deal.roi}%</span></span>
                        <span>Min: ${deal.minInvestment.toLocaleString()}</span>
                    </div>
                </div>

                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-[#9ca3af] mb-1">
                        <span>Funded</span>
                        <span>{deal.progress.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 bg-[#0f172a] rounded-full overflow-hidden">
                        <div
                            className="h-full bg-[#dc2626] rounded-full"
                            style={{ width: `${deal.progress}%` }}
                        ></div>
                    </div>
                    <div className="flex justify-between text-xs text-[#64748b]">
                        <span>${deal.funded.toLocaleString()}</span>
                        <span>Goal: ${deal.target.toLocaleString()}</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Link
                        href={`/superadmin/deals/${deal.id}`}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-[#334155]/50 hover:bg-[#334155] text-white text-sm font-medium rounded transition-colors"
                    >
                        <Edit size={14} />
                        Edit
                    </Link>
                    <button
                        onClick={() => handleDelete(deal.id)}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-[#ef4444]/10 hover:bg-[#ef4444]/20 text-[#ef4444] text-sm font-medium rounded transition-colors"
                    >
                        <Trash2 size={14} />
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}
