'use client';

import { useState, useEffect, useRef, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, Loader2, User, UserCheck, Clock, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function TicketDetailPage(props: { params: Promise<{ id: string }> }) {
    const params = use(props.params);
    const [ticket, setTicket] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [reply, setReply] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const fetchTicket = () => {
        fetch(`/api/support/${params.id}`)
            .then(res => {
                if (res.status === 401) {
                    router.push('/login');
                    return null;
                }
                if (res.status === 403) {
                    router.push('/dashboard/support');
                    return null;
                }
                return res.json();
            })
            .then(data => {
                if (data && data.ticket) {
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
        const interval = setInterval(fetchTicket, 10000);
        return () => clearInterval(interval);
    }, [params.id, router]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reply.trim()) return;

        setSending(true);
        try {
            const res = await fetch(`/api/support/${params.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: reply })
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

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="animate-spin text-[#9ca3af] h-8 w-8" />
        </div>
    );

    if (!ticket) return (
        <div className="text-center py-20 text-[#9ca3af]">Ticket not found</div>
    );

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 shrink-0">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/support" className="p-2 rounded-lg bg-[#1e293b] border border-[#334155] text-[#9ca3af] hover:text-white transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-light text-white">{ticket.subject}</h1>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${ticket.status === 'OPEN'
                                ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                : ticket.status === 'CLOSED'
                                    ? 'bg-green-500/10 text-green-500 border-green-500/20'
                                    : 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                                }`}>
                                {ticket.status}
                            </span>
                        </div>
                        <p className="text-[#9ca3af] text-sm">
                            Ticket ID: #{ticket.id.slice(-8).toUpperCase()}
                        </p>
                    </div>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 bg-[#1e293b] rounded-t-lg border border-[#334155] border-b-0 overflow-hidden flex flex-col shadow-xl">
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Original Message by User */}
                    <div className="flex gap-4 flex-row-reverse">
                        <div className="w-10 h-10 rounded-full bg-[#334155] flex items-center justify-center shrink-0 border border-[#475569]">
                            <User size={18} className="text-[#9ca3af]" />
                        </div>
                        <div className="space-y-1 max-w-[80%] items-end flex flex-col">
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-[#64748b]">{new Date(ticket.created_at).toLocaleString()}</span>
                                <span className="text-sm font-bold text-white">You</span>
                            </div>
                            <div className="p-4 rounded-2xl rounded-tr-sm bg-[#dc2626] text-white text-sm leading-relaxed shadow-lg">
                                {ticket.message}
                            </div>
                        </div>
                    </div>

                    {/* Replies */}
                    {ticket.messages?.map((msg: any) => {
                        // If the sender of the message is the ticket owner, it's the User (You)
                        // Otherwise, it's the Support Team
                        const isUser = msg.sender.id === ticket.user_id;

                        return (
                            <div key={msg.id} className={`flex gap-4 ${isUser ? 'flex-row-reverse' : ''}`}>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${isUser ? 'bg-[#334155] border-[#475569]' : 'bg-[#0f172a] border-[#334155]'}`}>
                                    {isUser ? <User size={18} className="text-[#9ca3af]" /> : <UserCheck size={18} className="text-[#dc2626]" />}
                                </div>
                                <div className={`space-y-1 max-w-[80%] ${isUser ? 'items-end flex flex-col' : ''}`}>
                                    <div className={`flex items-center gap-2 ${isUser ? '' : 'flex-row-reverse'}`}>
                                        <span className="text-xs text-[#64748b]">{new Date(msg.created_at).toLocaleString()}</span>
                                        <span className="text-sm font-bold text-white">{isUser ? 'You' : 'Support Team'}</span>
                                    </div>
                                    <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-md border ${isUser
                                        ? 'bg-[#dc2626] text-white rounded-tr-sm border-transparent'
                                        : 'bg-[#0f172a] border-[#334155] text-[#cbd5e1] rounded-tl-sm'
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
            <div className="bg-[#1e293b] p-6 border border-[#334155] rounded-b-lg shadow-xl">
                <form onSubmit={handleSend} className="flex gap-4">
                    <input
                        type="text"
                        placeholder="Type your reply..."
                        className="flex-1 bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-3 text-white focus:border-[#dc2626] outline-none transition-all shadow-inner"
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        disabled={ticket.status === 'CLOSED'}
                    />
                    <button
                        type="submit"
                        disabled={sending || !reply.trim() || ticket.status === 'CLOSED'}
                        className="bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-[#475569] disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-bold transition-all shadow-lg flex items-center gap-2"
                    >
                        {sending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
}
