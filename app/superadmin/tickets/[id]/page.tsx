'use client';

import { useState, useEffect, useRef, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, CheckCircle, Clock, Loader2, User, UserCheck } from 'lucide-react';

export default function TicketDetailPage(props: { params: Promise<{ id: string }> }) {
    const params = use(props.params);
    const [ticket, setTicket] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [reply, setReply] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const fetchTicket = () => {
        fetch(`/api/superadmin/tickets/${params.id}`)
            .then(res => res.json())
            .then(data => {
                if (data.ticket) {
                    setTicket(data.ticket);
                }
                setLoading(false);
                setTimeout(scrollToBottom, 100);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchTicket();
        // Poll for new messages every 10 seconds
        const interval = setInterval(fetchTicket, 10000);
        return () => clearInterval(interval);
    }, [params.id]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reply.trim()) return;

        setSending(true);
        try {
            const res = await fetch(`/api/superadmin/tickets/${params.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: reply, status: 'IN_PROGRESS' })
            });

            if (res.ok) {
                setReply('');
                fetchTicket();
            } else {
                alert('Failed to send reply');
            }
        } catch (error) {
            console.error(error);
            alert('Error sending reply');
        } finally {
            setSending(false);
        }
    };

    const handleStatusChange = async (newStatus: string) => {
        try {
            const res = await fetch(`/api/superadmin/tickets/${params.id}`, {
                method: 'POST', // Replying and status change use same endpoint in our design
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: `Status changed to ${newStatus}`, status: newStatus })
            });

            if (res.ok) {
                fetchTicket();
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="animate-spin text-white h-8 w-8" />
        </div>
    );

    if (!ticket) return (
        <div className="text-center py-12 text-[#9ca3af]">Ticket not found</div>
    );

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-100px)] flex flex-col animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 shrink-0">
                <div className="flex items-center gap-4">
                    <Link href="/superadmin/tickets" className="text-[#9ca3af] hover:text-white transition-colors">
                        <ArrowLeft size={24} />
                    </Link>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold text-white">{ticket.subject}</h1>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${ticket.status === 'OPEN'
                                ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                : ticket.status === 'CLOSED'
                                    ? 'bg-gray-500/10 text-gray-500 border-gray-500/20'
                                    : 'bg-green-500/10 text-green-500 border-green-500/20'
                                }`}>
                                {ticket.status}
                            </span>
                        </div>
                        <p className="text-[#9ca3af] text-sm">
                            User: <span className="text-white hover:underline cursor-pointer">{ticket.user.username}</span> ({ticket.user.email})
                        </p>
                    </div>
                </div>
                <div className="flex gap-2">
                    {ticket.status !== 'CLOSED' && (
                        <button
                            onClick={() => handleStatusChange('CLOSED')}
                            className="bg-[#1e293b] border border-[#334155] hover:bg-[#334155] text-white px-3 py-1.5 rounded text-sm transition-colors"
                        >
                            Close Ticket
                        </button>
                    )}
                    {ticket.status === 'CLOSED' && (
                        <button
                            onClick={() => handleStatusChange('OPEN')}
                            className="bg-[#1e293b] border border-[#334155] hover:bg-[#334155] text-white px-3 py-1.5 rounded text-sm transition-colors"
                        >
                            Re-open
                        </button>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 bg-[#1e293b] rounded-t-lg border border-[#334155] border-b-0 overflow-hidden flex flex-col">
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* Original Message */}
                    <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#334155] flex items-center justify-center shrink-0">
                            <User size={14} className="text-[#9ca3af]" />
                        </div>
                        <div className="space-y-1 max-w-[80%]">
                            <div className="flex items-baseline gap-2">
                                <span className="text-sm font-bold text-white">{ticket.user.username}</span>
                                <span className="text-xs text-[#64748b]">{new Date(ticket.created_at).toLocaleString()}</span>
                            </div>
                            <div className="bg-[#0f172a] p-3 rounded-tr-lg rounded-br-lg rounded-bl-lg text-[#cbd5e1] text-sm leading-relaxed border border-[#334155]">
                                {ticket.message}
                            </div>
                        </div>
                    </div>

                    {/* Replies */}
                    {ticket.messages?.map((msg: any) => {
                        // Admin/Support logic: If sender is NOT the ticket user, it's an admin/support agent
                        const isAdmin = msg.sender.id !== ticket.user_id;

                        return (
                            <div key={msg.id} className={`flex gap-3 ${isAdmin ? 'flex-row-reverse' : ''}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isAdmin ? 'bg-[#dc2626]' : 'bg-[#334155]'}`}>
                                    {isAdmin ? <UserCheck size={14} className="text-white" /> : <User size={14} className="text-[#9ca3af]" />}
                                </div>
                                <div className={`space-y-1 max-w-[80%] ${isAdmin ? 'items-end flex flex-col' : ''}`}>
                                    <div className={`flex items-baseline gap-2 ${isAdmin ? 'flex-row-reverse' : ''}`}>
                                        <span className="text-sm font-bold text-white">{isAdmin ? 'Support Agent' : msg.sender.username}</span>
                                        <span className="text-xs text-[#64748b]">{new Date(msg.created_at).toLocaleString()}</span>
                                    </div>
                                    <div className={`p-3 rounded-lg text-sm leading-relaxed border ${isAdmin
                                        ? 'bg-[#dc2626]/10 border-[#dc2626]/20 text-white rounded-tl-lg'
                                        : 'bg-[#0f172a] border-[#334155] text-[#cbd5e1] rounded-tr-lg rounded-br-lg rounded-bl-lg'
                                        }`}>
                                        {msg.message}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Reply Input */}
            <div className="bg-[#1e293b] p-4 border border-[#334155] rounded-b-lg">
                <form onSubmit={handleSend} className="flex gap-2">
                    <input
                        type="text"
                        placeholder="Type your reply..."
                        className="flex-1 bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-2 text-white focus:border-[#dc2626] outline-none transition-colors"
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        disabled={ticket.status === 'CLOSED'}
                    />
                    <button
                        type="submit"
                        disabled={sending || !reply.trim() || ticket.status === 'CLOSED'}
                        className="bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-[#475569] disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                        {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
}
