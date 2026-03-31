'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    User, Wallet, Shield, FileText, MessageSquare, AlertTriangle,
    Lock, Unlock, Ban, Eye, Globe, ChevronLeft, Save, Key, LogIn,
    PlusCircle, MinusCircle, X, CheckCircle, XCircle
} from 'lucide-react';

export default function UserProfilePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();

    const [user, setUser] = useState<any>(null);
    const [officers, setOfficers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile');
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<any>({});

    // Action States
    const [actionLoading, setActionLoading] = useState(false);

    // Wallet Modal State
    const [showWalletModal, setShowWalletModal] = useState(false);
    const [walletForm, setWalletForm] = useState({ type: 'CREDIT', amount: '', description: '' });

    useEffect(() => {
        fetchUser();
        fetchOfficers();
    }, [id]);

    const fetchOfficers = async () => {
        try {
            const res = await fetch('/api/superadmin/officers');
            const data = await res.json();
            if (data.officers) setOfficers(data.officers);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchUser = async () => {
        try {
            const res = await fetch(`/api/superadmin/users/${id}`);
            const data = await res.json();
            if (data.user) {
                setUser(data.user);
                setFormData(data.user);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setActionLoading(true);
        try {
            const res = await fetch(`/api/superadmin/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setIsEditing(false);
                fetchUser();
                alert('Profile updated successfully');
            }
        } catch (err) {
            console.error(err);
            alert('Failed to update profile');
        } finally {
            setActionLoading(false);
        }
    };

    const handleAction = async (action: string, value: boolean, reason: string) => {
        if (!confirm(`Are you sure you want to ${action} this user?`)) return;

        setActionLoading(true);
        try {
            const res = await fetch(`/api/superadmin/users/${id}/actions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, value, reason })
            });
            if (res.ok) fetchUser();
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleImpersonate = async () => {
        if (!confirm("You are about to login as this user. Proceed?")) return;
        try {
            const res = await fetch(`/api/superadmin/users/${id}/impersonate`, { method: 'POST' });
            if (res.ok) {
                window.location.href = '/dashboard';
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handlePasswordReset = async () => {
        const newPass = prompt("Enter new temporary password:");
        if (!newPass) return;

        setActionLoading(true);
        try {
            const res = await fetch(`/api/superadmin/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: newPass })
            });
            if (res.ok) alert(`Password reset to: ${newPass}`);
        } finally {
            setActionLoading(false);
        }
    };

    const handleWalletAdjustment = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            const res = await fetch(`/api/superadmin/users/${id}/wallet`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: walletForm.type,
                    amount: parseFloat(walletForm.amount),
                    description: walletForm.description
                })
            });

            if (res.ok) {
                setShowWalletModal(false);
                setWalletForm({ type: 'CREDIT', amount: '', description: '' });
                fetchUser();
            } else {
                alert('Failed to adjust wallet');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-[#9ca3af]">Loading profile...</div>;
    if (!user) return <div className="p-8 text-red-500">User not found</div>;

    const tabs = [
        { id: 'profile', label: 'Profile', icon: <User size={16} /> },
        { id: 'wallet', label: 'Wallet & Ledger', icon: <Wallet size={16} /> },
        { id: 'compliance', label: 'Compliance', icon: <Shield size={16} /> },
        { id: 'tickets', label: 'Tickets', icon: <MessageSquare size={16} /> },
        { id: 'notes', label: 'Internal Notes', icon: <FileText size={16} /> },
        { id: 'audit', label: 'Audit Log', icon: <AlertTriangle size={16} /> },
    ];

    return (
        <div className="space-y-6 relative">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div className="flex items-center gap-4">
                    <Link href="/superadmin/users" className="p-2 bg-[#1e293b] border border-[#334155] rounded hover:border-[#64748b] text-[#9ca3af]">
                        <ChevronLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                            {user.username}
                            <span className="text-sm font-mono text-[#9ca3af] bg-[#1e293b] px-2 py-1 rounded border border-[#334155]">{user.investor_id}</span>
                        </h1>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`text-xs px-2 py-0.5 rounded font-bold ${user.account_status === 'ACTIVE' ? 'text-green-500 bg-green-500/10' : 'text-red-500 bg-red-500/10'}`}>
                                {user.account_status}
                            </span>
                            <span className={`text-xs px-2 py-0.5 rounded font-bold ${user.kycStatus === 'VERIFIED' ? 'text-green-500 bg-green-500/10' : 'text-amber-500 bg-amber-500/10'}`}>
                                KYC: {user.kycStatus}
                            </span>
                            {user.country && (
                                <span className="text-xs text-[#9ca3af] flex items-center gap-1">
                                    <Globe size={12} /> {user.country}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={handleImpersonate}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded shadow-lg transition-colors border border-purple-500"
                    >
                        <LogIn size={16} /> Login As User
                    </button>
                    <div className="h-8 w-px bg-[#334155] mx-2"></div>
                    {user.account_status !== 'FROZEN' ? (
                        <button onClick={() => handleAction('freeze', true, 'Manual Admin Action')} className="p-2 text-blue-400 bg-blue-900/20 border border-blue-900/50 rounded hover:bg-blue-900/40" title="Freeze Account"><Lock size={18} /></button>
                    ) : (
                        <button onClick={() => handleAction('freeze', false, 'Manual Admin Action')} className="p-2 text-white bg-blue-600 border border-blue-500 rounded hover:bg-blue-700" title="Unfreeze Account"><Unlock size={18} /></button>
                    )}

                    {user.account_status !== 'SUSPENDED' ? (
                        <button onClick={() => handleAction('suspend', true, 'Manual Admin Action')} className="p-2 text-red-400 bg-red-900/20 border border-red-900/50 rounded hover:bg-red-900/40" title="Suspend User"><Ban size={18} /></button>
                    ) : (
                        <button onClick={() => handleAction('suspend', false, 'Manual Admin Action')} className="p-2 text-white bg-red-600 border border-red-500 rounded hover:bg-red-700" title="Unsuspend User"><Ban size={18} /></button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-[#334155] flex gap-6">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`pb-3 text-sm font-medium flex items-center gap-2 transition-colors relative ${activeTab === tab.id ? 'text-white' : 'text-[#9ca3af] hover:text-[#cbd5e1]'
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                        {activeTab === tab.id && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#dc2626]"></div>}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-6 min-h-[400px]">

                {activeTab === 'profile' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-medium text-white">Profile Details</h3>
                            <div className="flex gap-2">
                                <button onClick={handlePasswordReset} className="px-3 py-1.5 text-xs font-medium text-[#9ca3af] bg-[#0f172a] border border-[#334155] rounded hover:text-white hover:border-[#64748b] flex items-center gap-2">
                                    <Key size={12} /> Reset Password
                                </button>
                                <button
                                    onClick={() => isEditing ? handleSaveProfile() : setIsEditing(true)}
                                    className={`px-4 py-1.5 text-xs font-bold rounded flex items-center gap-2 ${isEditing ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-[#3b82f6] text-white hover:bg-[#2563eb]'
                                        }`}
                                >
                                    {isEditing ? <><Save size={12} /> Save Changes</> : 'Edit Profile'}
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            {[
                                { label: 'Username', key: 'username' },
                                { label: 'Email', key: 'email' },
                                { label: 'First Name', key: 'first_name', placeholder: 'Not set' },
                                { label: 'Last Name', key: 'last_name', placeholder: 'Not set' },
                                { label: 'Phone', key: 'phone', placeholder: 'Not set' },
                                { label: 'Country', key: 'country' },
                                { label: 'Risk Level', key: 'risk_level' },
                                { label: 'KYC Status', key: 'kycStatus' }
                            ].map((field) => (
                                <div key={field.key}>
                                    <label className="block text-xs uppercase text-[#64748b] mb-1">{field.label}</label>
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={formData[field.key] || ''}
                                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                                        className={`w-full p-2.5 rounded border text-sm ${isEditing
                                            ? 'bg-[#0f172a] border-[#334155] text-white focus:border-[#3b82f6]'
                                            : 'bg-[#1e293b] border-transparent text-[#cbd5e1]'
                                            }`}
                                    />
                                </div>
                            ))}
                            
                            {/* Account Officer Dropdown */}
                            <div className="col-span-2 pt-4 border-t border-[#334155] mt-2">
                                <label className="block text-xs uppercase text-[#64748b] mb-2">Assigned Account Officer</label>
                                {isEditing ? (
                                    <select
                                        value={formData.account_officer_id || ''}
                                        onChange={(e) => setFormData({ ...formData, account_officer_id: e.target.value || null })}
                                        className="w-full p-2.5 rounded border bg-[#0f172a] border-[#334155] text-white focus:border-[#3b82f6] text-sm outline-none"
                                    >
                                        <option value="">-- Unassigned (No Officer) --</option>
                                        {officers.map(off => (
                                            <option key={off.id} value={off.id}>
                                                {off.first_name ? `${off.first_name} ${off.last_name || ''}` : off.username} ({off.email})
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="w-full p-2.5 rounded border bg-[#1e293b] border-[#334155] text-white text-sm flex items-center gap-3 w-max pr-6">
                                        {user.account_officer ? (
                                            <>
                                                <div className="w-7 h-7 rounded-full bg-[#dc2626]/20 flex items-center justify-center text-[#dc2626] font-bold text-xs ring-1 ring-[#dc2626]/30">
                                                    {user.account_officer.username[0].toUpperCase()}
                                                </div>
                                                <span className="font-medium">{user.account_officer.username}</span>
                                            </>
                                        ) : (
                                            <span className="text-[#9ca3af] italic">User has no officer assigned. Click edit to assign one.</span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'wallet' && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-medium text-white">Wallet Overview</h3>
                            <button
                                onClick={() => setShowWalletModal(true)}
                                className="px-4 py-2 bg-[#1e40af] text-white text-sm font-bold rounded hover:bg-[#1e3a8a] border border-[#3b82f6] flex items-center gap-2"
                            >
                                <Wallet size={16} /> Manage Funds
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-8">
                            {user.wallets?.map((w: any) => (
                                <div key={w.id} className="p-4 bg-[#0f172a] rounded border border-[#334155]">
                                    <p className="text-xs text-[#9ca3af] uppercase">{w.currency} Balance</p>
                                    <p className="text-2xl text-white font-mono mt-1">${w.available_capital.toLocaleString()}</p>
                                </div>
                            ))}
                        </div>

                        <h4 className="text-sm font-bold text-[#cbd5e1] mb-4">Transaction Ledger</h4>
                        <div className="bg-[#0f172a] border border-[#334155] rounded-lg overflow-hidden">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#1e293b] text-[#9ca3af] text-xs uppercase">
                                    <tr>
                                        <th className="px-4 py-3">Date</th>
                                        <th className="px-4 py-3">Type</th>
                                        <th className="px-4 py-3 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#334155]">
                                    {/* Mock Ledger for now, or real if connected */}
                                    {/* This would come from user.profitLedgers or similar */}
                                    <tr>
                                        <td colSpan={3} className="px-4 py-8 text-center text-[#64748b]">
                                            No ledger entries found.
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'tickets' && (
                    <div>
                        <h3 className="text-lg font-medium text-white mb-6">Support Tickets</h3>
                        <div className="space-y-3">
                            {user.tickets?.length > 0 ? user.tickets.map((t: any) => (
                                <div key={t.id} className="p-4 bg-[#0f172a] border border-[#334155] rounded flex justify-between items-center hover:bg-[#1e293b] transition-colors cursor-pointer">
                                    <div>
                                        <p className="text-white font-medium">{t.subject}</p>
                                        <p className="text-xs text-[#9ca3af] mt-1 line-clamp-1">{t.message}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${t.status === 'OPEN' ? 'bg-green-500/10 text-green-500' : 'bg-gray-500/10 text-gray-500'
                                            }`}>{t.status}</span>
                                        <p className="text-[10px] text-[#64748b] mt-1">{new Date(t.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-12 text-[#9ca3af] border border-dashed border-[#334155] rounded">
                                    <MessageSquare className="mx-auto h-8 w-8 mb-2 opacity-50" />
                                    No support tickets found for this user.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'audit' && (
                    <div>
                        <h3 className="text-lg font-medium text-white mb-4">Audit Logs</h3>
                        <div className="space-y-2">
                            {user.audit_logs?.length > 0 ? user.audit_logs.map((log: any) => (
                                <div key={log.id} className="p-3 bg-[#0f172a] border border-[#334155] rounded text-sm flex justify-between items-center">
                                    <div>
                                        <span className="text-[#3b82f6] font-bold">{log.action}</span>
                                        <span className="text-[#9ca3af] mx-2">•</span>
                                        <span className="text-[#cbd5e1]">{log.admin?.username || 'System'}</span>
                                    </div>
                                    <span className="text-[#64748b] text-xs">{new Date(log.created_at).toLocaleString()}</span>
                                </div>
                            )) : (
                                <p className="text-[#9ca3af] text-sm">No actions recorded on this account.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'compliance' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-medium text-white">KYC Compliance Review</h3>
                            <div className="flex items-center gap-2">
                                <span className={`text-xs px-3 py-1 rounded-full font-bold border ${
                                    user.kycStatus === 'VERIFIED' ? 'bg-green-500/10 text-green-500 border-green-500/30' :
                                    user.kycStatus === 'PENDING' ? 'bg-amber-500/10 text-amber-500 border-amber-500/30' :
                                    'bg-gray-500/10 text-gray-400 border-gray-500/30'
                                }`}>
                                    {user.kycStatus}
                                </span>
                            </div>
                        </div>

                        {/* Document Info */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-[#0f172a] rounded border border-[#334155]">
                                <p className="text-xs text-[#64748b] uppercase mb-1">Document Type</p>
                                <p className="text-white font-medium">
                                    {user.kyc_document_type === 'SSN' ? 'Social Security Number' :
                                     user.kyc_document_type === 'DRIVERS_LICENSE' ? "Driver's License" :
                                     'No document uploaded'}
                                </p>
                            </div>
                            <div className="p-4 bg-[#0f172a] rounded border border-[#334155]">
                                <p className="text-xs text-[#64748b] uppercase mb-1">Document Status</p>
                                <p className={`font-medium ${
                                    user.kycStatus === 'VERIFIED' ? 'text-green-500' :
                                    user.kycStatus === 'PENDING' ? 'text-amber-500' :
                                    'text-gray-400'
                                }`}>
                                    {user.kycStatus === 'VERIFIED' ? 'Verified' :
                                     user.kycStatus === 'PENDING' ? 'Awaiting Review' :
                                     'Not Submitted'}
                                </p>
                            </div>
                        </div>

                        {/* Document Viewer */}
                        {user.kyc_document_url ? (
                            <div className="border border-[#334155] rounded-lg overflow-hidden">
                                <div className="bg-[#0f172a] px-4 py-3 flex items-center justify-between border-b border-[#334155]">
                                    <span className="text-sm text-[#cbd5e1] font-medium flex items-center gap-2">
                                        <Eye size={14} /> Uploaded Document
                                    </span>
                                    <a
                                        href={user.kyc_document_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-[#3b82f6] hover:underline"
                                    >
                                        Open in new tab ↗
                                    </a>
                                </div>
                                <div className="p-4 bg-[#0f172a] flex items-center justify-center min-h-[300px]">
                                    {user.kyc_document_url.endsWith('.pdf') ? (
                                        <div className="text-center space-y-3">
                                            <FileText className="h-16 w-16 text-[#64748b] mx-auto" />
                                            <p className="text-[#9ca3af] text-sm">PDF Document</p>
                                            <a
                                                href={user.kyc_document_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-block px-4 py-2 bg-[#3b82f6] text-white text-sm rounded hover:bg-[#2563eb]"
                                            >
                                                View PDF
                                            </a>
                                        </div>
                                    ) : (
                                        <img
                                            src={user.kyc_document_url}
                                            alt="KYC Document"
                                            className="max-w-full max-h-[400px] rounded object-contain"
                                        />
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-16 border border-dashed border-[#334155] rounded-lg text-[#9ca3af]">
                                <Shield className="h-12 w-12 mb-3 opacity-30" />
                                <p className="text-sm">No KYC document has been uploaded by this user.</p>
                            </div>
                        )}

                        {/* Action Buttons */}
                        {user.kyc_document_url && user.kycStatus === 'PENDING' && (
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={async () => {
                                        if (!confirm('Approve this user\'s KYC verification?')) return;
                                        setActionLoading(true);
                                        try {
                                            const res = await fetch(`/api/superadmin/users/${id}/kyc`, {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({ action: 'VERIFY' })
                                            });
                                            if (res.ok) fetchUser();
                                        } catch (err) { console.error(err); }
                                        finally { setActionLoading(false); }
                                    }}
                                    disabled={actionLoading}
                                    className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                                >
                                    <CheckCircle size={16} /> Verify KYC
                                </button>
                                <button
                                    onClick={async () => {
                                        if (!confirm('Decline this user\'s KYC? Their document will be cleared and they can re-upload.')) return;
                                        setActionLoading(true);
                                        try {
                                            const res = await fetch(`/api/superadmin/users/${id}/kyc`, {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({ action: 'DECLINE' })
                                            });
                                            if (res.ok) fetchUser();
                                        } catch (err) { console.error(err); }
                                        finally { setActionLoading(false); }
                                    }}
                                    disabled={actionLoading}
                                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                                >
                                    <XCircle size={16} /> Decline KYC
                                </button>
                            </div>
                        )}

                        {user.kycStatus === 'VERIFIED' && (
                            <div className="p-4 bg-green-900/10 border border-green-500/20 rounded-lg flex items-center gap-3">
                                <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                                <p className="text-sm text-green-400">This user&apos;s identity has been verified. Full access granted.</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'notes' && (
                    <div className="flex flex-col items-center justify-center h-48 text-[#9ca3af]">
                        <p>Module under construction</p>
                    </div>
                )}

            </div>

            {/* Wallet Modal */}
            {showWalletModal && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm rounded-lg">
                    <div className="bg-[#1e293b] border border-[#334155] p-6 rounded-lg shadow-2xl w-full max-w-md animate-in zoom-in-95">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-white">Manual Fund Adjustment</h3>
                            <button onClick={() => setShowWalletModal(false)} className="text-[#9ca3af] hover:text-white"><X size={20} /></button>
                        </div>

                        <form onSubmit={handleWalletAdjustment} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setWalletForm({ ...walletForm, type: 'CREDIT' })}
                                    className={`p-3 rounded border text-sm font-bold flex flex-col items-center gap-2 ${walletForm.type === 'CREDIT'
                                            ? 'bg-green-900/20 border-green-500 text-green-500'
                                            : 'bg-[#0f172a] border-[#334155] text-[#64748b] hover:border-[#64748b]'
                                        }`}
                                >
                                    <PlusCircle size={24} />
                                    CREDIT (Add)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setWalletForm({ ...walletForm, type: 'DEBIT' })}
                                    className={`p-3 rounded border text-sm font-bold flex flex-col items-center gap-2 ${walletForm.type === 'DEBIT'
                                            ? 'bg-red-900/20 border-red-500 text-red-500'
                                            : 'bg-[#0f172a] border-[#334155] text-[#64748b] hover:border-[#64748b]'
                                        }`}
                                >
                                    <MinusCircle size={24} />
                                    DEBIT (Deduct)
                                </button>
                            </div>

                            <div>
                                <label className="block text-xs uppercase text-[#64748b] mb-1">Amount (USD)</label>
                                <input
                                    type="number"
                                    required
                                    min="0.01"
                                    step="0.01"
                                    value={walletForm.amount}
                                    onChange={(e) => setWalletForm({ ...walletForm, amount: e.target.value })}
                                    className="w-full bg-[#0f172a] border border-[#334155] rounded p-3 text-white focus:border-[#3b82f6] outline-none font-mono text-lg"
                                    placeholder="0.00"
                                />
                            </div>

                            <div>
                                <label className="block text-xs uppercase text-[#64748b] mb-1">Reason / Note (Audit Log)</label>
                                <textarea
                                    required
                                    value={walletForm.description}
                                    onChange={(e) => setWalletForm({ ...walletForm, description: e.target.value })}
                                    className="w-full bg-[#0f172a] border border-[#334155] rounded p-3 text-white focus:border-[#3b82f6] outline-none text-sm h-24 resize-none"
                                    placeholder="Values adjustment per wire transfer..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={actionLoading}
                                className="w-full py-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-bold rounded shadow-lg transition-colors disabled:opacity-50 mt-2"
                            >
                                {actionLoading ? 'Processing...' : 'Confirm Adjustment'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
