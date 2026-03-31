'use client';

import { useState, useEffect } from 'react';
import { HelpCircle, Plus, MessageSquare, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SupportPage() {
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const router = useRouter();

    const fetchTickets = async () => {
        try {
            const res = await fetch('/api/support');
            if (res.status === 401) {
                router.push('/login');
                return;
            }
            if (res.ok) {
                const data = await res.json();
                setTickets(data.tickets);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, [router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-[#9ca3af]" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-light text-white">Support & Tickets</h1>
                    <p className="text-[#9ca3af] mt-2">Track the status of your inquiries and requests.</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-2 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-medium rounded transition-colors shadow-lg"
                >
                    <Plus size={18} />
                    New Ticket
                </button>
            </div>

            <div className="h-px w-full bg-[#334155]"></div>

            {/* Ticket List */}
            <div className="space-y-4">
                {tickets.length > 0 ? (
                    tickets.map((ticket) => (
                        <TicketCard key={ticket.id} ticket={ticket} />
                    ))
                ) : (
                    <div className="text-center py-20 bg-[#1e293b] rounded-lg border border-[#334155]">
                        <div className="w-16 h-16 bg-[#334155] rounded-full flex items-center justify-center mx-auto mb-4">
                            <MessageSquare className="h-8 w-8 text-[#9ca3af]" />
                        </div>
                        <h3 className="text-white font-medium mb-1">No Tickets Found</h3>
                        <p className="text-[#9ca3af] text-sm">You haven't raised any support requests yet.</p>
                    </div>
                )}
            </div>

            {/* Create Ticket Modal */}
            {isCreateModalOpen && (
                <CreateTicketModal
                    onClose={() => setIsCreateModalOpen(false)}
                    onSuccess={() => {
                        setIsCreateModalOpen(false);
                        fetchTickets();
                    }}
                />
            )}
        </div>
    );
}

function TicketCard({ ticket }: { ticket: any }) {
    let statusLabel = 'Pending';
    let statusColor = 'text-[#fbbf24]';
    let statusIcon = <Clock size={16} />;
    let statusBg = 'bg-[#fbbf24] bg-opacity-10 border-[#fbbf24] border-opacity-20';

    if (ticket.status === 'CLOSED') {
        statusLabel = 'Resolved';
        statusColor = 'text-[#22c55e]';
        statusIcon = <CheckCircle size={16} />;
        statusBg = 'bg-[#22c55e] bg-opacity-10 border-[#22c55e] border-opacity-20';
    } else if (ticket.status === 'OPEN') {
        // OPEN = Pending in user view
        statusLabel = 'Pending';
        statusColor = 'text-[#fbbf24]';
        statusIcon = <Clock size={16} />;
        statusBg = 'bg-[#fbbf24] bg-opacity-10 border-[#fbbf24] border-opacity-20';
    } else {
        // Fallback for OTHER statuses
        statusLabel = ticket.status;
    }

    return (
        <Link href={`/dashboard/support/${ticket.id}`}>
            <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155] hover:border-[#dc2626] transition-all group cursor-pointer relative top-0 hover:-top-1 hover:shadow-xl">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs font-mono text-[#64748b]">#{ticket.id.slice(-8).toUpperCase()}</span>
                            <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusBg} ${statusColor}`}>
                                {statusIcon}
                                {statusLabel}
                            </div>
                            <span className="text-xs text-[#64748b]">• {new Date(ticket.created_at).toLocaleDateString()}</span>
                        </div>
                        <h3 className="text-lg font-medium text-white mb-2 group-hover:text-[#dc2626] transition-colors">{ticket.subject}</h3>
                        <p className="text-sm text-[#9ca3af] line-clamp-2">{ticket.message}</p>
                    </div>
                    <div className="text-[#334155] group-hover:text-[#dc2626] transition-colors self-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                    </div>
                </div>
            </div>
        </Link>
    );
}

function CreateTicketModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch('/api/support', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subject, message }),
            });

            if (res.ok) {
                onSuccess();
            } else {
                alert('Failed to create ticket');
            }
        } catch (err) {
            console.error(err);
            alert('Something went wrong');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-[#1e293b] rounded-lg shadow-2xl w-full max-w-lg border border-[#334155] relative overflow-hidden max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="h-1 bg-[#dc2626] w-full absolute top-0 left-0 shrink-0"></div>

                <div className="p-6 pb-4 border-b border-[#334155]">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white">Create New Ticket</h2>
                        <button onClick={onClose} className="text-[#9ca3af] hover:text-white">
                            <XCircle size={24} />
                        </button>
                    </div>
                </div>

                <div className="overflow-y-auto">
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm text-[#9ca3af] mb-1">Subject</label>
                            <select
                                required
                                className="w-full p-3 bg-[#0f172a] border border-[#334155] rounded-lg text-white focus:border-[#dc2626] outline-none"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                            >
                                <option value="" disabled>Select a topic...</option>
                                <option value="Investment Inquiry">Investment Inquiry</option>
                                <option value="Deposit/Withdrawal Issue">Deposit/Withdrawal Issue</option>
                                <option value="Account Verification (KYC)">Account Verification (KYC)</option>
                                <option value="Technical Support">Technical Support</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm text-[#9ca3af] mb-1">Message</label>
                            <textarea
                                required
                                rows={5}
                                placeholder="Describe your issue in detail..."
                                className="w-full p-3 bg-[#0f172a] border border-[#334155] rounded-lg text-white placeholder-[#475569] focus:border-[#dc2626] outline-none resize-none"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 py-3 bg-[#334155] text-white font-medium rounded-lg hover:bg-[#475569] transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-1 py-3 bg-[#dc2626] text-white font-bold rounded-lg hover:bg-[#b91c1c] transition-colors disabled:opacity-50"
                            >
                                {submitting ? 'Submitting...' : 'Submit Ticket'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
