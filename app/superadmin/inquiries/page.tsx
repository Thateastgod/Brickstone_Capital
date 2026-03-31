'use client';

import { useState, useEffect } from 'react';
import { Mail, Clock, CheckCircle, AlertCircle, RefreshCcw, Eye, Search, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface Inquiry {
    id: string;
    name: string;
    email: string;
    message: string;
    status: string;
    created_at: string;
}

export default function InquiriesPage() {
    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const fetchInquiries = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/superadmin/inquiries');
            const data = await response.json();
            if (Array.isArray(data)) {
                setInquiries(data);
            }
        } catch (error) {
            console.error('Error fetching inquiries:', error);
            toast.error('Failed to load inquiries');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInquiries();
    }, []);

    const updateStatus = async (id: string, status: string) => {
        try {
            const response = await fetch('/api/superadmin/inquiries', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status })
            });

            if (response.ok) {
                setInquiries(inquiries.map(iq => iq.id === id ? { ...iq, status } : iq));
                if (selectedInquiry?.id === id) {
                    setSelectedInquiry({ ...selectedInquiry, status });
                }
                toast.success(`Inquiry marked as ${status.toLowerCase()}`);
            }
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const filteredInquiries = inquiries.filter(iq => {
        const matchesSearch = iq.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             iq.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             iq.message.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || iq.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <Mail className="text-[#dc2626]" />
                        Contact Inquiries
                    </h1>
                    <p className="text-[#94a3b8] mt-1">Manage leads and messages from the landing page</p>
                </div>
                <button 
                    onClick={fetchInquiries}
                    className="flex items-center gap-2 bg-[#1e293b] hover:bg-[#334155] text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
                >
                    <RefreshCcw size={16} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#0f172a] border border-[#1e293b] p-6 rounded-xl">
                    <p className="text-[#94a3b8] text-sm font-medium mb-1">Total Inquiries</p>
                    <p className="text-3xl font-bold text-white">{inquiries.length}</p>
                </div>
                <div className="bg-[#0f172a] border border-[#1e293b] p-6 rounded-xl">
                    <p className="text-[#94a3b8] text-sm font-medium mb-1">Unread Message</p>
                    <p className="text-3xl font-bold text-[#dc2626]">
                        {inquiries.filter(iq => iq.status === 'UNREAD').length}
                    </p>
                </div>
                <div className="bg-[#0f172a] border border-[#1e293b] p-6 rounded-xl">
                    <p className="text-[#94a3b8] text-sm font-medium mb-1">New Today</p>
                    <p className="text-3xl font-bold text-[#22c55e]">
                        {inquiries.filter(iq => {
                            const date = new Date(iq.created_at);
                            const today = new Date();
                            return date.getDate() === today.getDate() && 
                                   date.getMonth() === today.getMonth() && 
                                   date.getFullYear() === today.getFullYear();
                        }).length}
                    </p>
                </div>
            </div>

            {/* Filters & Table */}
            <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl overflow-hidden">
                <div className="p-4 border-b border-[#1e293b] flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" size={18} />
                        <input
                            type="text"
                            placeholder="Search name, email, or message..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-[#020617] border border-[#1e293b] rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#dc2626] transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <Filter className="text-[#64748b]" size={18} />
                        <select 
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-[#020617] border border-[#1e293b] rounded-lg py-2 px-3 text-sm text-white focus:outline-none"
                        >
                            <option value="ALL">All Status</option>
                            <option value="UNREAD">Unread Only</option>
                            <option value="READ">Read Only</option>
                            <option value="REPLIED">Replied</option>
                            <option value="ARCHIVED">Archived</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase bg-[#1e293b]/50 text-[#94a3b8] border-b border-[#1e293b]">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Inquiry</th>
                                <th className="px-6 py-4 font-semibold">Message Preview</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold">Date</th>
                                <th className="px-6 py-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1e293b]">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={5} className="px-6 py-4 bg-[#1e293b]/10"></td>
                                    </tr>
                                ))
                            ) : filteredInquiries.length > 0 ? (
                                filteredInquiries.map((iq) => (
                                    <tr key={iq.id} className="hover:bg-[#1e293b]/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-white">{iq.name}</span>
                                                <span className="text-xs text-[#64748b]">{iq.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 max-w-xs">
                                            <p className="truncate text-[#94a3b8]">{iq.message}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                                iq.status === 'UNREAD' ? 'bg-[#dc2626]/10 text-[#dc2626] border border-[#dc2626]/20' :
                                                iq.status === 'READ' ? 'bg-[#3b82f6]/10 text-[#3b82f6] border border-[#3b82f6]/20' :
                                                'bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/20'
                                            }`}>
                                                {iq.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-[#94a3b8]">
                                            <div className="flex items-center gap-2">
                                                <Clock size={14} />
                                                {format(new Date(iq.created_at), 'MMM d, h:mm a')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => setSelectedInquiry(iq)}
                                                className="p-2 text-[#9ca3af] hover:text-white hover:bg-[#1e293b] rounded-lg transition-all"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-[#64748b]">
                                        No inquiries found matching your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Inquiry Details Modal */}
            {selectedInquiry && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-[#0f172a] border border-[#1e293b] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-[#1e293b] flex items-center justify-between">
                            <h3 className="text-xl font-bold text-white">Inquiry Details</h3>
                            <button 
                                onClick={() => setSelectedInquiry(null)}
                                className="p-2 text-[#9ca3af] hover:text-white bg-[#1e293b] rounded-full transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-8">
                                <div>
                                    <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider block mb-1">Full Name</label>
                                    <p className="text-white font-medium">{selectedInquiry.name}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider block mb-1">Email Address</label>
                                    <p className="text-white font-medium">{selectedInquiry.email}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider block mb-1">Status</label>
                                    <p className="text-white font-medium">{selectedInquiry.status}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider block mb-1">Submitted On</label>
                                    <p className="text-white font-medium">{format(new Date(selectedInquiry.created_at), 'PPPP p')}</p>
                                </div>
                            </div>
                            
                            <div>
                                <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider block mb-2">Message</label>
                                <div className="bg-[#020617] border border-[#1e293b] p-4 rounded-xl text-white whitespace-pre-wrap leading-relaxed">
                                    {selectedInquiry.message}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3 pt-4 border-t border-[#1e293b]">
                                {selectedInquiry.status === 'UNREAD' && (
                                    <button 
                                        onClick={() => updateStatus(selectedInquiry.id, 'READ')}
                                        className="flex items-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white px-5 py-2 rounded-lg text-sm font-bold transition-all"
                                    >
                                        <CheckCircle size={18} />
                                        Mark as Read
                                    </button>
                                )}
                                <button 
                                    onClick={() => updateStatus(selectedInquiry.id, 'REPLIED')}
                                    className="flex items-center gap-2 bg-[#22c55e] hover:bg-[#16a34a] text-white px-5 py-2 rounded-lg text-sm font-bold transition-all"
                                >
                                    <Mail size={18} />
                                    Mark as Replied
                                </button>
                                <button 
                                    onClick={() => updateStatus(selectedInquiry.id, 'ARCHIVED')}
                                    className="flex items-center gap-2 bg-[#1e293b] hover:bg-[#334155] text-white px-5 py-2 rounded-lg text-sm font-bold transition-all"
                                >
                                    <AlertCircle size={18} />
                                    Archive
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function X({ size }: { size: number }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </svg>
    );
}
