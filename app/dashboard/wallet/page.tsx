'use client';

import { useState, useEffect } from 'react';
import { Wallet, CreditCard, Landmark, Building, Bitcoin, ArrowDownLeft, ArrowUpRight, Loader2, Info, User } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function WalletPage() {
    const [wallet, setWallet] = useState<any>(null);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [transactionsLoading, setTransactionsLoading] = useState(true);
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [activeMethod, setActiveMethod] = useState<string | null>(null);

    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch User
                const userRes = await fetch('/api/auth/me');
                if (userRes.status === 401) {
                    router.push('/login');
                    return;
                }
                const userData = await userRes.json();
                setUser(userData);

                // Fetch Wallet
                const walletRes = await fetch('/api/wallet');
                if (walletRes.ok) {
                    const walletData = await walletRes.json();
                    setWallet(walletData);
                }

                // Fetch Transactions
                const txRes = await fetch('/api/wallet/transactions');
                if (txRes.ok) {
                    const txData = await txRes.json();
                    setTransactions(txData.transactions || []);
                }
                setTransactionsLoading(false);
            } catch (err) {
                console.error(err);
                setTransactionsLoading(false);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [router]);

    // Auto-scroll to details when method is selected on mobile (Removed in favor of direct modal)
    
    // Lock background scroll when modal is active
    useEffect(() => {
        if (activeMethod && activeMethod !== 'officer') {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [activeMethod]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-[#9ca3af]" />
            </div>
        );
    }

    const availableCapital = wallet?.available_capital || 0;

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-light text-white">Wallet & Transactions</h1>
                <p className="text-[#9ca3af] mt-2">Manage your capital, deposits, and withdrawals.</p>
                <div className="h-px w-full bg-[#334155] mt-6"></div>
            </div>

            {/* Top Section: Balance Card */}
            <div className="bg-[#1e293b] rounded-lg border border-[#334155] p-8 shadow-lg flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                {/* Background Decoration */}
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Wallet className="h-64 w-64 text-white" />
                </div>

                <div className="z-10">
                    <p className="text-xs sm:text-sm font-semibold text-[#9ca3af] uppercase tracking-widest mb-2">Total Available Capital</p>
                    <h2 className="text-3xl sm:text-5xl font-bold text-white mb-2 leading-none">
                        ${availableCapital.toLocaleString()}
                        <span className="text-sm sm:text-lg text-[#64748b] ml-2 font-normal">USD</span>
                    </h2>
                    <p className="text-sm text-[#64748b] flex items-center gap-2">
                        <CheckCircleIcon className="h-4 w-4 text-emerald-500" />
                        Available for immediate deployment
                    </p>
                </div>

                <div className="flex gap-4 z-10 w-full md:w-auto">
                    <button onClick={() => window.scrollTo({ top: 500, behavior: 'smooth' })} className="flex-1 md:flex-none px-6 py-3 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-medium rounded-lg shadow-lg transition-all flex items-center justify-center gap-2">
                        <ArrowDownLeft size={18} /> Deposit
                    </button>
                    <button onClick={() => window.scrollTo({ top: 1000, behavior: 'smooth' })} className="flex-1 md:flex-none px-6 py-3 bg-[#334155] hover:bg-[#475569] text-white font-medium rounded-lg shadow-lg transition-all flex items-center justify-center gap-2">
                        <ArrowUpRight size={18} /> Withdraw
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Deposit Methods */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-[#dc2626] bg-opacity-10 rounded">
                            <ArrowDownLeft className="h-5 w-5 text-[#dc2626]" />
                        </div>
                        <h3 className="text-xl font-medium text-white">Deposit Funds</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <DepositMethodCard
                            icon={<CreditCard className="h-6 w-6" />}
                            title="Credit / Debit Card"
                            desc="Instant • 2.9% Fee"
                            active={activeMethod === 'card'}
                            onClick={() => setActiveMethod('card')}
                        />
                        <DepositMethodCard
                            icon={<Landmark className="h-6 w-6" />}
                            title="Bank Transfer (ACH)"
                            desc="1-3 Days • No Fee"
                            active={activeMethod === 'bank'}
                            onClick={() => setActiveMethod('bank')}
                        />
                        <DepositMethodCard
                            icon={<Building className="h-6 w-6" />}
                            title="Wire Transfer"
                            desc="Same Day • $25 Fee"
                            active={activeMethod === 'wire'}
                            onClick={() => setActiveMethod('wire')}
                        />
                        <DepositMethodCard
                            icon={<Bitcoin className="h-6 w-6" />}
                            title="Crypto Currency"
                            desc="USDT / BTC / ETH"
                            active={activeMethod === 'crypto'}
                            onClick={() => setActiveMethod('crypto')}
                        />
                        <DepositMethodCard
                            icon={<User className="h-6 w-6" />}
                            title="Account Officer"
                            desc="Personalized Service"
                            active={false}
                            onClick={() => window.location.href = '/dashboard/officer'}
                        />
                    </div>

                    {/* Method Details Expansion (Removed - Modal opens directly now) */}

                    {/* ... existing code ... */}
                    <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 flex items-start gap-3">
                        <Info className="h-5 w-5 text-[#60a5fa] shrink-0 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-medium text-white">Need large volume or OTC?</h4>
                            <p className="text-xs text-[#9ca3af] mt-1">
                                For deposits over $500k, please contact your dedicated account officer directly for preferential rates and handling.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Column: Withdraw Form */}
                {/* ... (Keep existing withdrawal form) ... */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-[#334155] bg-opacity-50 rounded">
                            <ArrowUpRight className="h-5 w-5 text-white" />
                        </div>
                        <h3 className="text-xl font-medium text-white">Withdraw Funds</h3>
                    </div>

                    <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-6 shadow-lg">
                        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
                            <div>
                                <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Beneficiary Name</label>
                                <input
                                    type="text"
                                    disabled
                                    value={user?.username || ''}
                                    className="w-full p-3 bg-[#0f172a] border border-[#334155] rounded text-[#9ca3af] cursor-not-allowed"
                                />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Registered Address</label>
                                <input
                                    type="text"
                                    disabled
                                    value="123 Investor Lane, Suite 400, New York, NY"
                                    className="w-full p-3 bg-[#0f172a] border border-[#334155] rounded text-[#9ca3af] cursor-not-allowed"
                                />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Withdrawal Amount (USD)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-3 text-white">$</span>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        value={withdrawAmount}
                                        onChange={(e) => setWithdrawAmount(e.target.value)}
                                        max={availableCapital}
                                        className="w-full p-3 pl-8 bg-[#0f172a] border border-[#334155] rounded text-white focus:border-[#dc2626] focus:ring-1 focus:ring-[#dc2626] outline-none transition-colors"
                                    />
                                </div>
                                <div className="flex justify-between mt-1 text-xs">
                                    <span className="text-[#64748b]">Available: ${availableCapital.toLocaleString()}</span>
                                    <button
                                        type="button"
                                        onClick={() => setWithdrawAmount(availableCapital.toString())}
                                        className="text-[#dc2626] hover:underline"
                                    >
                                        Max
                                    </button>
                                </div>
                            </div>

                            <div className="bg-[#0f172a] border border-[#334155] rounded p-3 text-xs text-[#9ca3af]">
                                Standard processing time is 1-3 business days. For urgent withdrawals, please contact support.
                            </div>

                            <button className="w-full py-3 bg-[#334155] hover:bg-[#475569] text-white font-bold rounded transition-colors shadow-lg">
                                Request Withdrawal
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* Transaction History Section */}
            <div className="space-y-6 animate-in fade-in duration-500 delay-150">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-[#3b82f6] bg-opacity-10 rounded">
                        <Landmark className="h-5 w-5 text-[#3b82f6]" />
                    </div>
                    <h3 className="text-xl font-medium text-white">Transaction History</h3>
                </div>

                <div className="bg-[#1e293b] border border-[#334155] rounded-lg shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-[#9ca3af]">
                            <thead className="bg-[#0f172a] text-[#64748b] uppercase font-semibold text-xs border-b border-[#334155]">
                                <tr>
                                    <th className="px-4 md:px-6 py-4">Date</th>
                                    <th className="px-4 md:px-6 py-4">Type</th>
                                    <th className="hidden sm:table-cell px-6 py-4">Description</th>
                                    <th className="px-4 md:px-6 py-4 text-right">Amount</th>
                                    <th className="px-4 md:px-6 py-4 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#334155]">
                                {transactionsLoading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-[#64748b]">
                                            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                                            Loading transactions...
                                        </td>
                                    </tr>
                                ) : transactions.length > 0 ? (
                                    transactions.map((tx: any) => (
                                        <tr key={tx.id} className="hover:bg-[#0f172a]/50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {new Date(tx.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap font-medium text-white">
                                                {tx.type.replace(/_/g, ' ')}
                                            </td>
                                            <td className="px-6 py-4 truncate max-w-xs">
                                                {tx.description || '-'}
                                            </td>
                                            <td className={`px-6 py-4 whitespace-nowrap text-right font-bold ${
                                                ['DEPOSIT', 'PROFIT'].includes(tx.type) ? 'text-[#22c55e]' : 'text-white'
                                            }`}>
                                                {['DEPOSIT', 'PROFIT'].includes(tx.type) ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                                    tx.status === 'COMPLETED' ? 'bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/20' :
                                                    tx.status === 'PENDING' ? 'bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/20' :
                                                    'bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/20'
                                                }`}>
                                                    {tx.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-[#64748b]">
                                            No transactions found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {activeMethod && activeMethod !== 'officer' && (
                <div className="fixed inset-0 bg-black/80 flex justify-center items-start overflow-y-auto p-4 z-50 backdrop-blur-sm animate-in fade-in">
                    <div className="w-full max-w-lg mt-4 sm:mt-20 mb-8 bg-[#1e293b] border border-[#334155] rounded-xl shadow-2xl animate-in slide-in-from-top-4 duration-300">
                        {activeMethod === 'card' && <CardDepositModal onClose={() => setActiveMethod(null)} />}
                        {activeMethod === 'bank' && <BankDepositModal onClose={() => setActiveMethod(null)} />}
                        {activeMethod === 'wire' && <WireDepositModal onClose={() => setActiveMethod(null)} />}
                        {activeMethod === 'crypto' && <CryptoDepositModal onClose={() => setActiveMethod(null)} />}
                    </div>
                </div>
            )}

            {/* Account Officer Concierge Modal (Removed, now at /dashboard/officer) */}
        </div>
    );
}

// ... (Existing components: DepositMethodCard, CheckCircleIcon, ModalHeader, CardDepositModal, WireDepositModal, CryptoDepositModal, BankDepositModal) ...

// DepositMethodCard (Preserved)
function DepositMethodCard({ icon, title, desc, active, onClick }: any) {
    return (
        <button
            onClick={onClick}
            className={`p-4 rounded-lg border text-left transition-all duration-200 flex items-center gap-4 hover:shadow-md hover:border-[#64748b] bg-[#1e293b] border-[#334155]`}
        >
            <div className={`p-2 rounded-full bg-[#334155] text-[#9ca3af]`}>
                {icon}
            </div>
            <div>
                <h4 className={`font-medium text-[#e2e8f0]`}>{title}</h4>
                <p className="text-xs text-[#9ca3af]">{desc}</p>
            </div>
        </button>
    )
}

function CheckCircleIcon({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
            <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
        </svg>
    )
}

// --- MODAL COMPONENTS ---

function ModalHeader({ title, onClose }: { title: string, onClose: () => void }) {
    return (
        <div className="flex justify-between items-center mb-6 border-b border-[#334155] pb-4">
            <h3 className="text-xl font-bold text-white">{title}</h3>
            <button onClick={onClose} className="text-[#9ca3af] hover:text-white transition-colors">
                ✕
            </button>
        </div>
    );
}

import { AlertTriangle } from 'lucide-react';

function CardDepositModal({ onClose }: { onClose: () => void }) {
    const [status, setStatus] = useState<'idle' | 'processing' | 'error'>('idle');

    const handlePay = () => {
        setStatus('processing');
        setTimeout(() => {
            setStatus('error');

            // Redirect/Close after 3 seconds
            setTimeout(() => {
                onClose();
            }, 3000);
        }, 5000);
    };

    if (status === 'processing') {
        return (
            <div className="bg-[#1e293b] rounded-xl border border-[#334155] shadow-2xl p-12 flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="h-12 w-12 text-[#3b82f6] animate-spin mb-6" />
                <h3 className="text-xl font-bold text-white mb-2">Processing Payment</h3>
                <p className="text-[#9ca3af] text-center">Securely connecting to payment gateway...</p>
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className="bg-[#1e293b] rounded-xl border border-[#dc2626] shadow-2xl p-12 flex flex-col items-center justify-center min-h-[400px] animate-in fade-in">
                <div className="p-4 bg-[#dc2626]/20 rounded-full mb-6">
                    <AlertTriangle className="h-12 w-12 text-[#dc2626]" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Gateway Timeout</h3>
                <p className="text-[#9ca3af] text-center max-w-sm">
                    Network issue prevented the completion, please try again.
                </p>
                <p className="text-xs text-[#64748b] mt-8">Redirecting to wallet...</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <ModalHeader title="Credit / Debit Card" onClose={onClose} />

            {/* Visual Card - Hidden on mobile to prevent scrolling */}
            <div className="mb-4 hidden sm:block bg-gradient-to-r from-blue-900 to-slate-900 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20"><CreditCard size={64} /></div>
                <div className="flex justify-between items-start mb-8">
                    <span className="font-mono text-sm opacity-70">Credit/Debit</span>
                    <span className="font-bold tracking-widest text-lg italic">VISA</span>
                </div>
                <p className="font-mono text-xl tracking-widest mb-4">•••• •••• •••• ••••</p>
                <div className="flex gap-8">
                    <div>
                        <p className="text-[10px] uppercase opacity-70">Card Holder</p>
                        <p className="font-medium text-sm">YOUR NAME</p>
                    </div>
                    <div>
                        <p className="text-[10px] uppercase opacity-70">Expires</p>
                        <p className="font-medium text-sm">MM/YY</p>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-xs uppercase text-[#64748b] mb-1">Amount (USD)</label>
                    <input type="number" placeholder="5,000.00" className="w-full bg-[#0f172a] border border-[#334155] rounded p-3 text-white focus:border-[#3b82f6] outline-none" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs uppercase text-[#64748b] mb-1">Card Number</label>
                        <input type="text" placeholder="0000 0000 0000 0000" className="w-full bg-[#0f172a] border border-[#334155] rounded p-3 text-white focus:border-[#3b82f6] outline-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="block text-xs uppercase text-[#64748b] mb-1">Expiry</label>
                            <input type="text" placeholder="MM/YY" className="w-full bg-[#0f172a] border border-[#334155] rounded p-3 text-white focus:border-[#3b82f6] outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs uppercase text-[#64748b] mb-1">CVC</label>
                            <input type="text" placeholder="123" className="w-full bg-[#0f172a] border border-[#334155] rounded p-3 text-white focus:border-[#3b82f6] outline-none" />
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    <button
                        onClick={handlePay}
                        className="w-full py-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-bold rounded shadow-lg transition-colors"
                    >
                        Proceed to Pay
                    </button>
                    <p className="text-center text-xs text-[#64748b] mt-3"> Secured by Stripe • 2.9% Processing Fee</p>
                </div>
            </div>
        </div>
    );
}

function WireDepositModal({ onClose }: { onClose: () => void }) {
    return (
        <div className="p-6">
            <ModalHeader title="Wire Transfer Details" onClose={onClose} />

            <div className="bg-[#dc2626]/10 border border-[#dc2626]/20 rounded-lg p-3 mb-4 flex items-start gap-4 animate-in slide-in-from-top-2">
                <AlertTriangle className="h-5 w-5 text-[#dc2626] shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-[#dc2626] font-bold text-xs mb-1">Payment Method On Hold</h4>
                    <p className="text-[#9ca3af] text-[10px] leading-relaxed">
                        This payment method is currently on hold. Any payment done to this account will not be recovered.
                    </p>
                </div>
            </div>

            <p className="text-sm text-[#9ca3af] mb-4 hidden sm:block">
                Please transfer funds to the following institutional account. Deposits are typically credited within 24 hours of receipt.
            </p>

            <div className="bg-[#0f172a] rounded p-4 border border-[#334155] space-y-4 mb-6 text-sm">
                <div className="flex flex-col sm:flex-row justify-between border-b border-[#334155] pb-2 gap-1">
                    <span className="text-[#64748b]">Bank Name</span>
                    <span className="text-white font-medium">Chase Bank, N.A.</span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between border-b border-[#334155] pb-2 gap-1">
                    <span className="text-[#64748b]">Beneficiary Name</span>
                    <span className="text-white font-medium">Brickstone Capital LLC</span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between border-b border-[#334155] pb-2 gap-1">
                    <span className="text-[#64748b]">Account Number</span>
                    <span className="text-white font-mono select-all">9876543210</span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between border-b border-[#334155] pb-2 gap-1">
                    <span className="text-[#64748b]">Routing (ABA)</span>
                    <span className="text-white font-mono select-all">021000021</span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between gap-1">
                    <span className="text-[#64748b]">SWIFT Code</span>
                    <span className="text-white font-mono select-all">CHASUS33</span>
                </div>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded p-3 mb-6">
                <p className="text-xs text-yellow-500">
                    <strong>Important:</strong> Please include your Investor ID <strong>(INV-8823)</strong> in the transfer reference/memo field to ensure instant crediting.
                </p>
            </div>

            <button onClick={onClose} className="w-full py-3 bg-[#334155] hover:bg-[#475569] text-white font-bold rounded transition-colors">
                I have sent the funds
            </button>
        </div>
    );
}

function CryptoDepositModal({ onClose }: { onClose: () => void }) {
    const [token, setToken] = useState('USDT (TRC20)');

    return (
        <div className="p-6">
            <ModalHeader title="Crypto Deposit" onClose={onClose} />

            <div className="flex gap-2 mb-6">
                {['USDT (TRC20)', 'BTC', 'ETH'].map(t => (
                    <button
                        key={t}
                        onClick={() => setToken(t)}
                        className={`flex-1 py-2 text-xs font-bold rounded border ${token === t ? 'bg-[#dc2626] border-[#dc2626] text-white' : 'bg-[#0f172a] border-[#334155] text-[#9ca3af]'}`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            <div className="flex flex-col items-center justify-center p-6 bg-white rounded-lg mb-6">
                {/* Placeholder QR */}
                <div className="w-48 h-48 bg-black"></div>
                <p className="text-black text-xs mt-2 font-mono">Scan to Deposit</p>
            </div>

            <div className="mb-6">
                <label className="block text-xs uppercase text-[#64748b] mb-1">Deposit Address</label>
                <div className="flex flex-col sm:flex-row gap-2">
                    <input readOnly value="0x71C7656EC7ab88b098defB751B7401B5f6d8976F" className="w-full bg-[#0f172a] border border-[#334155] rounded p-3 text-white font-mono text-[10px] sm:text-xs focus:border-[#dc2626] outline-none break-all" />
                    <button className="px-4 py-2 sm:py-0 bg-[#334155] text-white rounded hover:bg-[#475569] whitespace-nowrap">Copy</button>
                </div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded p-3 mb-4">
                <p className="text-xs text-blue-500">
                    Send only <strong>{token}</strong> to this address. Sending any other asset may result in permanent loss.
                </p>
            </div>
        </div>
    )
}

function BankDepositModal({ onClose }: { onClose: () => void }) {
    const [step, setStep] = useState(1);

    return (
        <div className="p-6 min-h-[400px] flex flex-col">
            <ModalHeader title="Link Bank Account" onClose={onClose} />

            {step === 1 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="p-4 bg-[#0f172a] rounded-full">
                        <Landmark size={48} className="text-[#9ca3af]" />
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-white mb-2">Connect via Plaid</h4>
                        <p className="text-sm text-[#9ca3af] max-w-xs mx-auto">
                            Securely link your bank account to deposit funds instantly via ACH.
                        </p>
                    </div>
                    <button onClick={() => setStep(2)} className="w-full py-3 bg-[#2563eb] text-white font-bold rounded hover:bg-[#1d4ed8] transition-colors">
                        Connect Bank Account
                    </button>
                    <p className="text-xs text-[#64748b]">Uses end-to-end encryption.</p>
                </div>
            ) : step === 2 ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                    <div onClick={() => setStep(3)} className="p-3 bg-[#0f172a] border border-[#334155] rounded flex items-center justify-between cursor-pointer hover:border-[#64748b]">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white font-bold text-xs">C</div>
                            <span className="text-white">Chase</span>
                        </div>
                        <span className="text-[#9ca3af] text-xs">›</span>
                    </div>
                    <div onClick={() => setStep(3)} className="p-3 bg-[#0f172a] border border-[#334155] rounded flex items-center justify-between cursor-pointer hover:border-[#64748b]">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center text-white font-bold text-xs">B</div>
                            <span className="text-white">Bank of America</span>
                        </div>
                        <span className="text-[#9ca3af] text-xs">›</span>
                    </div>
                    <div onClick={() => setStep(3)} className="p-3 bg-[#0f172a] border border-[#334155] rounded flex items-center justify-between cursor-pointer hover:border-[#64748b]">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-yellow-600 flex items-center justify-center text-white font-bold text-xs">W</div>
                            <span className="text-white">Wells Fargo</span>
                        </div>
                        <span className="text-[#9ca3af] text-xs">›</span>
                    </div>
                    <button onClick={() => setStep(1)} className="text-[#9ca3af] text-sm hover:text-white mt-4">Cancel</button>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in">
                    <div className="p-4 bg-[#dc2626]/20 rounded-full">
                        <AlertTriangle className="h-12 w-12 text-[#dc2626]" />
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-white mb-2">Plaid Under Maintenance</h4>
                        <p className="text-sm text-[#9ca3af] max-w-xs mx-auto">
                            The banking connection service is currently undergoing scheduled maintenance. Please use another deposit method or try again later.
                        </p>
                    </div>
                    <button onClick={() => setStep(2)} className="w-full py-3 bg-[#334155] hover:bg-[#475569] text-white font-bold rounded transition-colors">
                        Go Back
                    </button>
                </div>
            )}
        </div>
    )
}
