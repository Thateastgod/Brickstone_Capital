'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, Phone, Lock, BadgeCheck, ShieldCheck, Loader2, Info, ChevronLeft, MoreVertical } from 'lucide-react';
import { Drawer } from 'vaul';

export default function AccountOfficerPage() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const res = await fetch('/api/dashboard/officer/messages');
            const data = await res.json();
            if (data.messages) {
                setMessages(data.messages);
            }
        } catch (err) {
            console.error('Failed to fetch messages', err);
        }
    };

    useEffect(() => {
        fetch('/api/auth/me')
            .then(res => res.json())
            .then(data => {
                setUser(data);
                if (data.account_officer) {
                    fetchMessages();
                }
                setLoading(false);
            })
            .catch(console.error);
    }, []);

    // Polling mechanism
    useEffect(() => {
        if (!user?.account_officer) return;
        const intervalId = setInterval(() => {
            fetchMessages();
        }, 3000);
        return () => clearInterval(intervalId);
    }, [user]);

    const handleSend = async () => {
        if (!input.trim()) return;
        
        // Optimistic UI update
        const newMessage = { id: 'temp-' + Date.now(), sender_id: user.id, receiver_id: user.account_officer.id, content: input, created_at: new Date().toISOString() };
        setMessages(prev => [...prev, newMessage]);
        setInput('');

        try {
            await fetch('/api/dashboard/officer/messages', {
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
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-[#9ca3af] mb-4" />
                <p className="text-[#9ca3af]">Connecting securely...</p>
            </div>
        );
    }

    if (!user?.account_officer) {
        return (
            <div className="max-w-6xl mx-auto p-4 md:p-8 h-full flex flex-col animate-in fade-in duration-500">
                <div className="mb-6">
                    <h1 className="text-3xl font-light text-white">Account Officer</h1>
                    <p className="text-[#9ca3af] mt-2">Secure end-to-end encrypted communication with your dedicated wealth manager.</p>
                    <div className="h-px w-full bg-[#334155] mt-6"></div>
                </div>
                
                <div className="flex-1 bg-[#0f172a] rounded-2xl border border-[#334155] flex flex-col items-center justify-center min-h-[500px] text-center p-8 shadow-2xl">
                    <div className="w-20 h-20 bg-[#1e293b] rounded-full flex items-center justify-center border border-[#334155] mb-6 shadow-inner">
                        <Lock className="w-10 h-10 text-[#64748b]" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-3 tracking-wide">Pending Assignment</h2>
                    <p className="text-[#9ca3af] max-w-md mx-auto leading-relaxed text-sm">
                        An Account Officer has not been assigned to your profile yet. Please contact support or check back later to be securely connected with your dedicated wealth manager.
                    </p>
                </div>
            </div>
        );
    }

    const officer = user.account_officer;
    const officerName = officer.first_name || officer.username;
    const officerFullName = officer.first_name && officer.last_name ? `${officer.first_name} ${officer.last_name}` : officer.username;

    return (
        <div className="max-w-6xl mx-auto p-0 md:p-8 h-[calc(100vh-80px)] md:h-full flex flex-col animate-in fade-in duration-500 overflow-hidden">
            {/* Desktop Header - Hidden on Mobile */}
            <div className="hidden md:block mb-6">
                <h1 className="text-3xl font-light text-white">Account Officer</h1>
                <p className="text-[#9ca3af] mt-2">Secure end-to-end encrypted communication with your dedicated wealth manager.</p>
                <div className="h-px w-full bg-[#334155] mt-6"></div>
            </div>
            
            <div className="flex-1 bg-[#0f172a] md:rounded-2xl border-x md:border border-[#334155] overflow-hidden shadow-2xl flex flex-col md:flex-row h-full">
                {/* Sidebar: Officer Profile - Hidden on Mobile */}
                <div className="hidden md:flex w-full md:w-1/3 bg-[#1e293b] p-6 border-r border-[#334155] flex-col relative shrink-0">
                    <div className="flex flex-col items-center text-center mb-6">
                        <div className="relative mb-4">
                            <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(officerName)}&background=0f172a&color=fff&size=128`} className="w-24 h-24 rounded-full border-2 border-[#dc2626] shadow-lg" alt="Officer" />
                            <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 rounded-full border-2 border-[#1e293b] flex items-center justify-center">
                                <div className="w-5 h-5 bg-green-500 rounded-full animate-ping absolute opacity-75"></div>
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-white">{officerFullName}</h3>
                        <p className="text-sm text-[#dc2626] font-medium tracking-wide uppercase">Dedicated Wealth Manager</p>
                        <div className="flex items-center gap-1 mt-2 text-[#9ca3af] text-xs">
                            <BadgeCheck className="w-4 h-4 text-blue-500" />
                            <span>Verified Personnel</span>
                        </div>
                    </div>

                    <div className="space-y-4 mb-auto">
                        <div className="p-3 bg-[#334155]/50 rounded border border-[#334155]">
                            <p className="text-xs text-[#9ca3af] uppercase mb-1">Expertise</p>
                            <div className="flex flex-wrap gap-2">
                                {['OTC Crypto', 'Private Equity', 'Tax Structures'].map(tag => (
                                    <span key={tag} className="text-[10px] bg-[#0f172a] px-2 py-1 rounded text-white">{tag}</span>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-[#9ca3af]">
                            <Phone className="w-4 h-4 text-[#dc2626]" />
                            <span>{officer.phone || '+1 (212) 555-0199'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-[#9ca3af]">
                            <ShieldCheck className="w-4 h-4 text-[#dc2626]" />
                            <span className="truncate" title={officer.email}>{officer.email}</span>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-[#334155]">
                        <p className="text-[10px] text-center text-[#64748b]">
                            Available Mon-Fri, 08:00 - 20:00 EST.<br />
                            For emergencies, call the VIP line.
                        </p>
                    </div>
                </div>

                {/* Main: Chat Interface */}
                <div className="flex-1 flex flex-col bg-[#0f172a] relative h-full">
                    {/* Chat Header - Enhanced for Mobile */}
                    <div className="p-3 md:p-4 border-b border-[#334155] flex justify-between items-center bg-[#1e293b]/80 backdrop-blur-md sticky top-0 z-10">
                        <div className="flex items-center gap-3">
                            <Drawer.Root>
                                <Drawer.Trigger asChild>
                                    <button className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                                        <div className="relative md:hidden">
                                            <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(officerName)}&background=0f172a&color=fff&size=64`} className="w-10 h-10 rounded-full border border-[#dc2626]" alt="Officer" />
                                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-[#1e293b]"></div>
                                        </div>
                                        <div className="text-left">
                                            <p className="text-sm font-bold text-white flex items-center gap-1">
                                                {officerFullName}
                                                <BadgeCheck className="w-3.5 h-3.5 text-blue-500" />
                                            </p>
                                            <div className="flex items-center gap-1">
                                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                                                <span className="text-[10px] text-[#9ca3af] font-medium uppercase tracking-tighter">Active Now</span>
                                            </div>
                                        </div>
                                    </button>
                                </Drawer.Trigger>
                                <Drawer.Portal>
                                    <Drawer.Overlay className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm" />
                                    <Drawer.Content className="bg-[#1e293b] flex flex-col rounded-t-[32px] h-[75%] mt-24 fixed bottom-0 left-0 right-0 z-[101] border-t border-[#334155] outline-none">
                                        <div className="p-4 bg-[#1e293b] rounded-t-[32px] flex-1 overflow-y-auto">
                                            <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-[#334155] mb-8" />
                                            
                                            <Drawer.Title className="sr-only">Account Officer Profile</Drawer.Title>
                                            <Drawer.Description className="sr-only">Detailed credentials and contact information for your wealth manager.</Drawer.Description>

                                            <div className="flex flex-col items-center text-center">
                                                <div className="relative mb-6">
                                                    <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(officerName)}&background=0f172a&color=fff&size=200`} className="w-32 h-32 rounded-full border-4 border-[#dc2626] shadow-2xl" alt="Officer" />
                                                    <div className="absolute bottom-1 right-1 w-8 h-8 bg-green-500 rounded-full border-4 border-[#1e293b] flex items-center justify-center">
                                                        <div className="w-4 h-4 bg-green-500 rounded-full animate-ping absolute opacity-75"></div>
                                                    </div>
                                                </div>
                                                <h3 className="text-2xl font-bold text-white mb-1">{officerFullName}</h3>
                                                <p className="text-sm text-[#dc2626] font-bold tracking-widest uppercase mb-6">Dedicated Wealth Manager</p>
                                                
                                                <div className="w-full grid grid-cols-2 gap-4 mb-8">
                                                    <button className="flex flex-col items-center gap-2 p-4 bg-[#0f172a] rounded-2xl border border-[#334155]">
                                                        <Phone className="w-6 h-6 text-[#dc2626]" />
                                                        <span className="text-xs text-white">Voice Call</span>
                                                    </button>
                                                    <button className="flex flex-col items-center gap-2 p-4 bg-[#0f172a] rounded-2xl border border-[#334155]">
                                                        <ShieldCheck className="w-6 h-6 text-[#dc2626]" />
                                                        <span className="text-xs text-white">Verification</span>
                                                    </button>
                                                </div>

                                                <div className="w-full space-y-4 text-left">
                                                    <div className="p-5 bg-[#0f172a] rounded-2xl border border-[#334155]">
                                                        <p className="text-[10px] text-[#64748b] uppercase font-bold tracking-widest mb-3">Professional Expertise</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {['OTC Crypto', 'Private Equity', 'Tax Structures', 'Asset Protection'].map(tag => (
                                                                <span key={tag} className="text-xs bg-[#1e293b] px-3 py-1.5 rounded-lg border border-[#334155] text-white font-medium">{tag}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="p-5 bg-[#0f172a] rounded-2xl border border-[#334155] space-y-4">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs text-[#64748b] uppercase font-bold tracking-widest">Office Line</span>
                                                            <span className="text-sm text-white font-medium">{officer.phone || '+1 (212) 555-0199'}</span>
                                                        </div>
                                                        <div className="h-px bg-[#334155]"></div>
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs text-[#64748b] uppercase font-bold tracking-widest">Secure Email</span>
                                                            <span className="text-sm text-white font-medium truncate ml-4">{officer.email}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mt-8 mb-4">
                                                    <p className="text-[11px] text-[#64748b] leading-relaxed">
                                                        All interactions are recorded and encrypted for institutional compliance and client security. Certified wealth managers are available under Brickstone Capital regulation.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </Drawer.Content>
                                </Drawer.Portal>
                            </Drawer.Root>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="hidden sm:flex items-center gap-1 text-[10px] text-[#22c55e] border border-[#22c55e]/30 bg-[#22c55e]/5 px-2 py-1 rounded-full uppercase tracking-wider">
                                <Lock className="w-3 h-3" />
                                <span>Encrypted</span>
                            </div>
                            <button className="p-2 text-[#9ca3af] hover:text-white transition-colors">
                                <MoreVertical size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Chat Messages */}
                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth scrollbar-thin scrollbar-thumb-[#334155]">
                        {messages.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-center p-8 opacity-40">
                                <ShieldCheck className="w-16 h-16 mb-4 text-[#64748b]" />
                                <p className="text-sm font-medium text-white max-w-[200px]">Secure channel active with {officerFullName}</p>
                            </div>
                        )}
                        {messages.map((msg, idx) => {
                            const isUser = msg.sender_id === user.id;
                            const showAvatar = !isUser && (idx === 0 || messages[idx-1].sender_id !== msg.sender_id);
                            
                            return (
                                <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                                    {!isUser && (
                                        <div className="w-8 shrink-0 mr-2 flex items-end mb-1">
                                            {showAvatar ? (
                                                <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(officerName)}&background=1e293b&color=dc2626&size=32`} className="w-8 h-8 rounded-full border border-[#334155]" alt="" />
                                            ) : (
                                                <div className="w-8" />
                                            )}
                                        </div>
                                    )}
                                    <div className={`group relative max-w-[85%] md:max-w-[70%] ${isUser ? 'order-1' : 'order-2'}`}>
                                        <div className={`p-3.5 rounded-2xl text-[14px] leading-[1.6] shadow-lg ${
                                            isUser
                                            ? 'bg-[#2563eb] text-white rounded-br-sm'
                                            : 'bg-[#1e293b] text-[#e2e8f0] rounded-bl-sm border border-[#334155]'
                                            }`}>
                                            {msg.content}
                                        </div>
                                        <div className={`mt-1.5 text-[9px] text-[#64748b] uppercase font-bold tracking-widest ${isUser ? 'text-right mr-1' : 'text-left ml-1'}`}>
                                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Input Area */}
                    <div className="p-3 md:p-6 border-t border-[#334155] bg-[#1e293b]/50 backdrop-blur-xl">
                        <form
                            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                            className="flex gap-2 items-center bg-[#0f172a] border border-[#334155] rounded-[24px] p-1 shadow-inner focus-within:border-[#2563eb] focus-within:ring-1 focus-within:ring-[#2563eb] transition-all"
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Message securely..."
                                className="flex-1 bg-transparent border-none rounded-full px-5 py-2.5 text-white text-[15px] outline-none placeholder:text-[#64748b]"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim()}
                                className="flex items-center justify-center h-10 w-10 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-full transition-all active:scale-90 disabled:opacity-50 disabled:bg-[#334155]"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </form>
                        <p className="text-[9px] text-center text-[#64748b] mt-3 uppercase tracking-[0.2em] font-bold">Encrypted End-to-End</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
