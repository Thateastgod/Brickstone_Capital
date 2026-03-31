'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Loader2, Search, MessageSquare, ShieldAlert, ArrowRight, Wallet } from 'lucide-react';

export default function OfficerClientsPage() {
    const [clients, setClients] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetch('/api/officer/clients')
            .then(res => res.json())
            .then(data => {
                if (data.clients) setClients(data.clients);
                setLoading(false);
            })
            .catch(console.error);
    }, []);

    const filteredClients = clients.filter(c => 
        (c.first_name || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.last_name || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.username || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.email || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.investor_id || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="animate-in fade-in duration-500 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-light text-white">My Clients</h1>
                    <p className="text-[#9ca3af] mt-2">Manage the portfolio and communications for individuals assigned to your terminal.</p>
                </div>
                
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, email, or Account ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-[#0f172a] border border-[#1e293b] rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-[#3b82f6] outline-none shadow-inner"
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">
                    <Loader2 className="animate-spin text-[#64748b]" size={32} />
                </div>
            ) : filteredClients.length === 0 ? (
                <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl p-12 text-center shadow-lg">
                    <div className="w-16 h-16 bg-[#1e293b] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#334155]">
                        <Search className="text-[#64748b]" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No Clients Found</h3>
                    <p className="text-[#9ca3af]">You currently have no clients assigned to your portfolio matching this criteria.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredClients.map((client) => {
                        const displayName = client.first_name ? `${client.first_name} ${client.last_name || ''}` : client.username;
                        
                        return (
                            <div key={client.id} className="bg-[#0f172a] border border-[#1e293b] rounded-xl overflow-hidden hover:border-[#334155] transition-colors shadow-lg group flex flex-col">
                                <div className="p-6 border-b border-[#1e293b] relative">
                                    <div className="absolute top-0 right-0 p-4">
                                        <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                            client.kycStatus === 'VERIFIED' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 
                                            client.kycStatus === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 
                                            'bg-red-500/10 text-red-500 border border-red-500/20'
                                        }`}>
                                            {client.kycStatus}
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-4 mb-4 mt-2">
                                        <div className="w-12 h-12 rounded-full bg-[#1e293b] flex items-center justify-center text-lg font-bold text-white border border-[#334155]">
                                            {displayName.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white text-lg leading-tight truncate pr-16" title={displayName}>{displayName}</h3>
                                            <p className="text-xs text-[#64748b] bg-[#1e293b] px-2 py-0.5 rounded w-max mt-1 border border-[#334155]">{client.investor_id}</p>
                                        </div>
                                    </div>
                                    
                                    <p className="text-sm text-[#9ca3af] truncate" title={client.email}>{client.email}</p>
                                    <p className="text-xs text-[#64748b] mt-1 capitalize">{client.country || 'Unknown Location'} • Risk: {client.risk_level || 'Moderate'}</p>
                                </div>
                                
                                <div className="p-6 bg-[#020617]/50 flex-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <p className="text-xs text-[#64748b] uppercase font-semibold flex items-center gap-1">
                                            <Wallet size={12}/> Net Liquidity ({client.currency})
                                        </p>
                                    </div>
                                    <p className="text-2xl font-light text-white font-mono">${(client.total_balance || 0).toLocaleString()}</p>
                                </div>
                                
                                <div className="p-4 border-t border-[#1e293b] bg-[#0f172a]">
                                    <Link 
                                        href={`/officer/clients/${client.id}/chat`}
                                        className="w-full py-2.5 bg-[#3b82f6] hover:bg-[#2563eb] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 group-hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                                    >
                                        <MessageSquare size={16} /> Open Secure Chat
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
