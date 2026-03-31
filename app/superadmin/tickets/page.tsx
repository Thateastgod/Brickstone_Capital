'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MessageSquare, Search, Filter, Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function TicketsPage() {
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('ALL');

    useEffect(() => {
        fetch('/api/superadmin/tickets')
            .then(res => res.json())
            .then(data => {
                setTickets(data.tickets || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const filteredTickets = tickets.filter(ticket => {
        const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ticket.user.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filter === 'ALL' || ticket.status === filter;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Support Tickets</h1>
                    <p className="text-[#9ca3af] text-sm">Manage and resolve user inquiries.</p>
                </div>
                <div className="flex gap-2">
                    <select
                        className="flex items-center gap-2 px-3 py-2 bg-[#1e293b] border border-[#334155] rounded-lg text-sm text-white hover:bg-[#334155] outline-none cursor-pointer"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="ALL">All Status</option>
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                </div>
            </div>

            {/* Search */}
            <div className="bg-[#1e293b] p-4 rounded-lg border border-[#334155]">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                    <input
                        type="text"
                        placeholder="Search tickets..."
                        className="w-full bg-[#0f172a] border border-[#334155] rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-[#dc2626] outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Tickets List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-12 text-[#9ca3af]">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin mb-4" />
                        Loading tickets...
                    </div>
                ) : filteredTickets.length === 0 ? (
                    <div className="text-center py-12 text-[#9ca3af] bg-[#1e293b] rounded-lg border border-[#334155]">
                        <MessageSquare className="mx-auto h-12 w-12 opacity-50 mb-4" />
                        <p>No support tickets found.</p>
                    </div>
                ) : (
                    filteredTickets.map(ticket => (
                        <div key={ticket.id} className="bg-[#1e293b] p-6 rounded-lg border border-[#334155] hover:border-[#64748b] transition-colors group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-full ${ticket.status === 'OPEN' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-green-500/10 text-green-500'}`}>
                                        {ticket.status === 'OPEN' ? <Clock size={20} /> : <CheckCircle size={20} />}
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-lg">{ticket.subject}</h3>
                                        <p className="text-[#9ca3af] text-sm">
                                            From <span className="text-white font-medium">{ticket.user.name}</span> • {new Date(ticket.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <span className={`text-xs font-bold px-2 py-1 rounded border ${ticket.status === 'OPEN'
                                    ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                    : 'bg-green-500/10 text-green-500 border-green-500/20'
                                    }`}>
                                    {ticket.status}
                                </span>
                            </div>

                            <p className="text-[#9ca3af] text-sm line-clamp-2 mb-4 bg-[#0f172a] p-3 rounded border border-[#334155]">
                                {ticket.message}
                            </p>

                            <div className="flex justify-end gap-3 pt-2 border-t border-[#334155]">
                                <Link
                                    href={`/superadmin/tickets/${ticket.id}`}
                                    className="text-sm text-[#9ca3af] hover:text-white font-medium px-3 py-2"
                                >
                                    View Details
                                </Link>
                                <Link
                                    href={`/superadmin/tickets/${ticket.id}`}
                                    className="px-4 py-2 bg-[#dc2626] hover:bg-[#b91c1c] text-white text-sm font-bold rounded"
                                >
                                    Reply
                                </Link>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
