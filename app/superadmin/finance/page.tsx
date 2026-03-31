'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Wallet, ArrowUpRight, ArrowDownLeft, Search, Filter, Loader2, AlertCircle, X, PlusCircle, MinusCircle } from 'lucide-react';

export default function FinancePage() {
    const [wallets, setWallets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('wallets'); // wallets, withdrawals, deposits

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState<any>(null); // { userId, username, type: 'CREDIT' | 'DEBIT' }
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        fetchWallets();
    }, []);

    const fetchWallets = () => {
        setLoading(true);
        fetch('/api/superadmin/finance/wallets')
            .then(res => res.json())
            .then(data => {
                setWallets(data.wallets || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    const handleActionClick = (wallet: any, type: 'CREDIT' | 'DEBIT') => {
        setModalData({
            userId: wallet.userId,
            username: wallet.username,
            type: type
        });
        setAmount('');
        setDescription('');
        setShowModal(true);
    };

    const handleConfirmAction = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!modalData) return;

        setActionLoading(true);
        try {
            const res = await fetch(`/api/superadmin/users/${modalData.userId}/wallet`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: modalData.type,
                    amount: parseFloat(amount),
                    description: description
                })
            });

            if (res.ok) {
                setShowModal(false);
                fetchWallets(); // Refresh data
                alert('Transaction processed successfully');
            } else {
                alert('Failed to process transaction');
            }
        } catch (err) {
            console.error(err);
            alert('Error processing transaction');
        } finally {
            setActionLoading(false);
        }
    };

    const filteredWallets = wallets.filter(w =>
        w.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.investorId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalAUM = wallets.reduce((acc, curr) => acc + curr.balance, 0);

    return (
        <div className="space-y-6 animate-in fade-in duration-300 relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Financial Overview</h1>
                    <p className="text-[#9ca3af] text-sm">Monitor user wallets, AUM, and transactions.</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-[#1e293b] px-4 py-2 rounded border border-[#334155] flex items-center gap-3">
                        <span className="text-[#9ca3af] text-xs font-bold uppercase">Total Platform Capital</span>
                        <span className="text-white font-bold text-lg">${totalAUM.toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Quick Actions / Tabs */}
            <div className="flex overflow-x-auto pb-1 border-b border-[#334155] hide-scrollbar">
                <div className="flex gap-4 min-w-max">
                    <button
                        onClick={() => setActiveTab('wallets')}
                        className={`px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'wallets' ? 'text-white border-b-2 border-[#dc2626]' : 'text-[#9ca3af] hover:text-white'}`}
                    >
                        User Wallets
                    </button>
                    <button
                        onClick={() => setActiveTab('withdrawals')}
                        className={`px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'withdrawals' ? 'text-white border-b-2 border-[#dc2626]' : 'text-[#9ca3af] hover:text-white'}`}
                    >
                        Withdrawal Requests <span className="ml-2 bg-[#dc2626] text-white text-[10px] px-1.5 py-0.5 rounded-full">3</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('deposits')}
                        className={`px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'deposits' ? 'text-white border-b-2 border-[#dc2626]' : 'text-[#9ca3af] hover:text-white'}`}
                    >
                        Deposit Log
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            {activeTab === 'wallets' && (
                <div className="space-y-6">
                    {/* Filters */}
                    <div className="flex justify-between items-center bg-[#1e293b] p-4 rounded-lg border border-[#334155]">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                            <input
                                type="text"
                                placeholder="Search investor or ID..."
                                className="bg-[#0f172a] border border-[#334155] rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-[#dc2626] outline-none w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className="flex items-center gap-2 px-3 py-2 bg-[#0f172a] border border-[#334155] rounded-lg text-sm text-white hover:bg-[#334155]">
                            <Filter size={16} />
                            Range
                        </button>
                    </div>

                    {/* Wallets Table */}
                    <div className="bg-[#1e293b] rounded-lg border border-[#334155] overflow-x-auto">
                        <table className="w-full text-left min-w-[800px] md:min-w-full">
                            <thead className="bg-[#0f172a] text-[#9ca3af] text-xs uppercase font-medium">
                                <tr>
                                    <th className="px-6 py-4">Investor</th>
                                    <th className="px-6 py-4">KYC Status</th>
                                    <th className="px-6 py-4 text-right">Available Capital</th>
                                    <th className="px-6 py-4 text-center">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#334155]">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-[#9ca3af]">
                                            <Loader2 className="mx-auto h-6 w-6 animate-spin mb-2" />
                                            Syncing financial data...
                                        </td>
                                    </tr>
                                ) : filteredWallets.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-[#9ca3af]">
                                            No wallets found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredWallets.map((wallet) => (
                                        <tr key={wallet.id} className="hover:bg-[#334155]/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="text-white font-medium text-sm">{wallet.username}</p>
                                                    <p className="text-[#64748b] text-xs font-mono">{wallet.investorId}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${wallet.kycStatus === 'VERIFIED' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                                                    }`}>
                                                    {wallet.kycStatus}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="text-white font-mono font-bold">${wallet.balance.toLocaleString()}</span>
                                                <span className="text-[#64748b] text-xs ml-1">{wallet.currency}</span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {wallet.balance > 100000 && (
                                                    <span className="inline-flex items-center gap-1 bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded text-[10px] border border-purple-500/20">
                                                        High Value
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => handleActionClick(wallet, 'CREDIT')}
                                                        className="p-1.5 text-[#22c55e] bg-[#22c55e]/10 border border-[#22c55e]/20 rounded hover:bg-[#22c55e]/20"
                                                        title="Credit"
                                                    >
                                                        <ArrowDownLeft size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleActionClick(wallet, 'DEBIT')}
                                                        className="p-1.5 text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/20 rounded hover:bg-[#ef4444]/20"
                                                        title="Debit"
                                                    >
                                                        <ArrowUpRight size={16} />
                                                    </button>
                                                    <Link href={`/superadmin/users/${wallet.userId}`} className="p-1.5 text-[#9ca3af] bg-[#334155]/30 border border-[#334155] rounded hover:text-white" title="View Profile">
                                                        <Search size={16} />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Withdrawals Placeholder */}
            {activeTab === 'withdrawals' && (
                <div className="bg-[#1e293b] p-8 rounded-lg border border-[#334155] text-center">
                    <AlertCircle className="h-12 w-12 text-[#9ca3af] mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white">Withdrawal Queue</h3>
                    <p className="text-[#9ca3af] mt-2">Here you will see pending withdrawal requests requiring approval.</p>
                </div>
            )}

            {/* Deposits Placeholder */}
            {activeTab === 'deposits' && (
                <div className="bg-[#1e293b] p-8 rounded-lg border border-[#334155] text-center">
                    <Loader2 className="h-12 w-12 text-[#9ca3af] mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white">Deposit Logs</h3>
                    <p className="text-[#9ca3af] mt-2">Incoming wire transfers and crypto deposits will appear here.</p>
                </div>
            )}

            {/* Transaction Modal */}
            {showModal && modalData && (
                <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm h-full min-h-screen top-0 left-0 fixed">
                    <div className="bg-[#1e293b] border border-[#334155] p-6 rounded-lg shadow-2xl w-full max-w-md animate-in zoom-in-95 relative">
                        <button
                            onClick={() => setShowModal(false)}
                            className="absolute top-4 right-4 text-[#9ca3af] hover:text-white"
                        >
                            <X size={20} />
                        </button>

                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                {modalData.type === 'CREDIT' ? <PlusCircle className="text-green-500" /> : <MinusCircle className="text-red-500" />}
                                {modalData.type === 'CREDIT' ? 'Credit Account' : 'Debit Account'}
                            </h3>
                            <p className="text-[#9ca3af] text-sm mt-1">Adjusting balance for <span className="text-white font-mono">{modalData.username}</span></p>
                        </div>

                        <form onSubmit={handleConfirmAction} className="space-y-4">
                            <div>
                                <label className="block text-xs uppercase text-[#64748b] mb-1">Amount (USD)</label>
                                <input
                                    type="number"
                                    required
                                    min="0.01"
                                    step="0.01"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full bg-[#0f172a] border border-[#334155] rounded p-3 text-white focus:border-[#3b82f6] outline-none font-mono text-lg"
                                    placeholder="0.00"
                                />
                            </div>

                            <div>
                                <label className="block text-xs uppercase text-[#64748b] mb-1">Reason / Note (Audit Log)</label>
                                <textarea
                                    required
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full bg-[#0f172a] border border-[#334155] rounded p-3 text-white focus:border-[#3b82f6] outline-none text-sm h-24 resize-none"
                                    placeholder={modalData.type === 'CREDIT' ? "Wire transfer reference #12345..." : "Correction or withdrawal processing..."}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={actionLoading}
                                className={`w-full py-3 font-bold rounded shadow-lg transition-colors disabled:opacity-50 mt-2 text-white ${modalData.type === 'CREDIT' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                                    }`}
                            >
                                {actionLoading ? 'Processing...' : `Confirm ${modalData.type}`}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
