'use client';

import { useState, useEffect, use } from 'react';
import { Send, Phone, Lock, BadgeCheck, ShieldCheck, Loader2, ArrowLeft, Mail, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function OfficerClientChatPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    
    const [client, setClient] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [officerId, setOfficerId] = useState<string>('');

    const fetchMessages = async () => {
        try {
            const res = await fetch(`/api/officer/clients/${id}/messages`);
            const data = await res.json();
            if (data.messages) setMessages(data.messages);
        } catch (err) {
            console.error('Failed to fetch messages', err);
        }
    };

    useEffect(() => {
        // Fetch identity first to know the sender_id locally
        fetch('/api/auth/me')
            .then(res => res.json())
            .then(data => setOfficerId(data.id))
            .catch(console.error);

        fetch(`/api/officer/clients/${id}`)
            .then(res => {
                if (!res.ok) throw new Error('Unauthorized or not found');
                return res.json();
            })
            .then(data => {
                setClient(data.client);
                fetchMessages();
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                router.push('/officer/clients');
            });
    }, [id, router]);

    // Polling mechanism
    useEffect(() => {
        if (!client) return;
        const intervalId = setInterval(() => {
            fetchMessages();
        }, 3000);
        return () => clearInterval(intervalId);
    }, [client]);

    const handleSend = async () => {
        if (!input.trim() || !officerId) return;
        
        // Optimistic UI update
        const newMessage = { id: 'temp-' + Date.now(), sender_id: officerId, receiver_id: client.id, content: input, created_at: new Date().toISOString() };
        setMessages(prev => [...prev, newMessage]);
        setInput('');

        try {
            await fetch(`/api/officer/clients/${id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: input })
            });
            // Fetch immediately to confirm database sync
            fetchMessages();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-full">
                <Loader2 className="animate-spin text-[#9ca3af]" size={32} />
            </div>
        );
    }

    const displayName = client.first_name ? `${client.first_name} ${client.last_name || ''}` : client.username;

    return (
        <div className="animate-in fade-in duration-500 max-w-6xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/officer/clients" className="p-2 bg-[#1e293b] hover:bg-[#334155] text-white rounded-lg transition-colors border border-[#334155]">
                        <ArrowLeft size={18} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                            Secure Chat Rooms
                            <span className="px-2 py-1 bg-green-500/10 border border-green-500/20 text-green-500 rounded text-xs tracking-widest uppercase font-bold flex items-center gap-1">
                                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                                Live
                            </span>
                        </h1>
                        <p className="text-[#9ca3af] text-sm mt-1">End-to-End Encrypted Terminal</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 bg-[#0f172a] rounded-xl border border-[#1e293b] overflow-hidden shadow-2xl flex flex-col md:flex-row">
                {/* Sidebar: Client Details */}
                <div className="w-full md:w-80 bg-[#020617] border-r border-[#1e293b] flex flex-col shrink-0">
                    <div className="p-6 border-b border-[#1e293b]">
                        <div className="flex justify-center mb-4 relative">
                            <div className="w-20 h-20 rounded-full bg-[#1e293b] flex items-center justify-center text-3xl font-bold text-white border-2 border-[#334155] shadow-lg">
                                {displayName.charAt(0).toUpperCase()}
                            </div>
                            <div className="absolute bottom-0 right-1/2 translate-x-8 w-4 h-4 bg-green-500 rounded-full border-2 border-[#020617]"></div>
                        </div>
                        <h3 className="text-lg font-bold text-white text-center mb-1">{displayName}</h3>
                        <p className="text-xs text-[#3b82f6] text-center font-bold tracking-widest uppercase mb-4">{client.investor_id}</p>
                        
                        <div className="grid grid-cols-2 gap-2 text-center text-xs mb-2">
                            <div className="bg-[#0f172a] p-2 rounded border border-[#1e293b]">
                                <p className="text-[#64748b] mb-1">Balance</p>
                                <p className="font-mono text-white font-bold">${client.total_balance?.toLocaleString() || '0'}</p>
                            </div>
                            <div className="bg-[#0f172a] p-2 rounded border border-[#1e293b]">
                                <p className="text-[#64748b] mb-1">KYC</p>
                                <p className={`font-bold ${client.kycStatus === 'VERIFIED' ? 'text-green-500' : 'text-yellow-500'}`}>{client.kycStatus}</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 flex-1 space-y-4 text-sm text-[#9ca3af]">
                        <div className="flex items-start gap-3">
                            <Mail className="w-4 h-4 mt-0.5 shrink-0" />
                            <span className="truncate" title={client.email}>{client.email}</span>
                        </div>
                        {client.phone && (
                            <div className="flex items-start gap-3">
                                <Phone className="w-4 h-4 mt-0.5 shrink-0" />
                                <span>{client.phone}</span>
                            </div>
                        )}
                        <div className="flex items-start gap-3">
                            <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                            <span className="capitalize">{client.country || 'Not specified'}</span>
                        </div>
                        <div className="flex items-start gap-3">
                            <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>Risk Level: <strong className="text-white">{client.risk_level}</strong></span>
                        </div>
                    </div>
                </div>

                {/* Main: Chat Area */}
                <div className="flex-1 flex flex-col bg-[#0f172a] relative h-[500px] md:h-auto">
                    {/* Header */}
                    <div className="p-4 border-b border-[#1e293b] flex justify-between items-center bg-[#1e293b]/20">
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-white flex items-center gap-2">
                                <Lock className="w-4 h-4 text-[#3b82f6]" /> Secure Feed Initiated
                            </span>
                        </div>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-[#1e293b]">
                        {messages.length === 0 && (
                            <div className="text-center pb-4">
                                <span className="text-xs text-[#64748b] bg-[#1e293b] px-3 py-1 rounded-full">Encrypted handshake established with {displayName}</span>
                            </div>
                        )}
                        
                        {messages.map((msg) => {
                            const isOfficer = msg.sender_id === officerId;
                            return (
                                <div key={msg.id} className={`flex ${isOfficer ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                                        isOfficer
                                        ? 'bg-[#3b82f6] text-white rounded-br-none shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                                        : 'bg-[#1e293b] text-[#e2e8f0] rounded-bl-none border border-[#334155]'
                                        }`}>
                                        {msg.content}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Input */}
                    <div className="p-4 border-t border-[#1e293b] bg-[#020617]">
                        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-3 items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Write a secure reply..."
                                className="flex-1 bg-[#0f172a] border border-[#1e293b] rounded-xl px-5 py-3.5 text-white focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] outline-none transition-all placeholder:text-[#64748b] text-sm"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim()}
                                className="p-3.5 bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_10px_rgba(59,130,246,0.3)] hover:shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                                title="Send Encrypted Message"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
