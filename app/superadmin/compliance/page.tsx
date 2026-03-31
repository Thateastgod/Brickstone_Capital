'use client';

import { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, CheckCircle, XCircle, Search, Filter, Loader2, FileText } from 'lucide-react';

export default function CompliancePage() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('PENDING');
    
    // Document Viewer State
    const [viewingDoc, setViewingDoc] = useState<{ url: string; title: string } | null>(null);
    const [docLoading, setDocLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = () => {
        setLoading(true);
        fetch('/api/superadmin/compliance')
            .then(res => res.json())
            .then(data => {
                setUsers(data.users || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    const handleAction = async (userId: string, action: 'APPROVE' | 'REJECT') => {
        if (!confirm(`Are you sure you want to ${action.toLowerCase()} this user?`)) return;

        try {
            const res = await fetch('/api/superadmin/compliance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, action, notes: 'Manual review' }),
            });

            if (res.ok) {
                fetchData(); // Refresh list
            }
        } catch (err) {
            console.error(err);
            alert('Action failed');
        }
    };

    const filteredUsers = users.filter(u => u.status === activeTab);

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Compliance Center</h1>
                    <p className="text-[#9ca3af] text-sm">Review KYC applications and manage risk.</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex overflow-x-auto pb-1 border-b border-[#334155] hide-scrollbar">
                <div className="flex gap-4 min-w-max">
                    <TabButton
                        label="Pending Review"
                        count={users.filter(u => u.status === 'PENDING').length}
                        active={activeTab === 'PENDING'}
                        onClick={() => setActiveTab('PENDING')}
                    />
                    <TabButton
                        label="Approved"
                        active={activeTab === 'VERIFIED'}
                        onClick={() => setActiveTab('VERIFIED')}
                    />
                    <TabButton
                        label="Rejected"
                        active={activeTab === 'REJECTED'}
                        onClick={() => setActiveTab('REJECTED')}
                    />
                </div>
            </div>

            {/* List */}
            <div className="bg-[#1e293b] rounded-lg border border-[#334155] overflow-x-auto">
                <table className="w-full text-left min-w-[800px] md:min-w-full">
                    <thead className="bg-[#0f172a] text-[#9ca3af] text-xs uppercase font-medium">
                        <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">Submitted</th>
                            <th className="px-6 py-4 text-center">Doc Type</th>
                            <th className="px-6 py-4 text-center">Delivery</th>
                            <th className="px-6 py-4 text-center">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#334155]">
                        {loading ? (
                            <tr><td colSpan={6} className="p-8 text-center text-[#9ca3af]"><Loader2 className="animate-spin h-6 w-6 mx-auto mb-2" />Loading...</td></tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr><td colSpan={6} className="p-8 text-center text-[#9ca3af]">No users in this queue.</td></tr>
                        ) : (
                            filteredUsers.map(user => (
                                <tr key={user.id} className="hover:bg-[#334155]/30">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-[#64748b]/20 flex items-center justify-center text-[#9ca3af] font-bold text-xs">
                                                {user.name.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-white font-medium text-sm">{user.name}</p>
                                                <p className="text-[#64748b] text-xs">{user.investorId}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-[#9ca3af] text-sm">
                                        {new Date(user.submittedDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-[#9ca3af] text-sm text-center">
                                        {user.kycDocumentType || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${user.deliveryMethod === 'HOME' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
                                            {user.deliveryMethod || 'EMAIL'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center space-y-1">
                                        <div className="flex flex-col items-center gap-1">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded w-20 text-center ${user.status === 'VERIFIED' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                                                    user.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                                                        'bg-red-500/10 text-red-500 border border-red-500/20'
                                                }`}>
                                                KYC: {user.status}
                                            </span>
                                            {user.contractStatus && (
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded w-20 text-center ${user.contractStatus === 'VERIFIED' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                                                        user.contractStatus === 'PENDING_VERIFICATION' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                                                            'bg-[#334155] text-[#9ca3af] border border-[#475569]'
                                                    }`}>
                                                    DOC: {user.contractStatus === 'PENDING_VERIFICATION' ? 'PENDING' : user.contractStatus}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {user.kycDocumentUrl && (
                                                <button 
                                                    onClick={() => {
                                                        setDocLoading(true);
                                                        setViewingDoc({ 
                                                            url: `/api/superadmin/view-document?url=${encodeURIComponent(user.kycDocumentUrl)}`, 
                                                            title: `KYC: ${user.name}` 
                                                        });
                                                    }}
                                                    className="p-1.5 bg-[#334155] text-white rounded hover:bg-[#475569]" 
                                                    title="View KYC Doc"
                                                >
                                                    <FileText size={16} />
                                                </button>
                                            )}
                                            {user.signedContractUrl && (
                                                <button 
                                                    onClick={() => {
                                                        setDocLoading(true);
                                                        setViewingDoc({ 
                                                            url: `/api/superadmin/view-document?url=${encodeURIComponent(user.signedContractUrl)}`, 
                                                            title: `Contract: ${user.name}` 
                                                        });
                                                    }}
                                                    className="p-1.5 bg-blue-500/10 text-blue-400 rounded border border-blue-500/20 hover:bg-blue-500/20" 
                                                    title="View Signed Contract"
                                                >
                                                    <ShieldCheck size={16} />
                                                </button>
                                            )}
                                            
                                            {/* Contract specific approval/rejection */}
                                            {user.contractStatus === 'PENDING_VERIFICATION' && (
                                                <>
                                                    <button
                                                        onClick={async () => {
                                                            if (!confirm(`Approve Deed of Contract for ${user.name}?`)) return;
                                                            try {
                                                                const res = await fetch('/api/superadmin/compliance', {
                                                                    method: 'POST',
                                                                    headers: { 'Content-Type': 'application/json' },
                                                                    body: JSON.stringify({ userId: user.id, action: 'APPROVE', target: 'CONTRACT' }),
                                                                });
                                                                if (res.ok) fetchData();
                                                            } catch (err) { alert('Failed to approve contract'); }
                                                        }}
                                                        className="p-1.5 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded border border-green-500/40"
                                                        title="Approve Contract"
                                                    >
                                                        <CheckCircle size={16} className="text-green-400" />
                                                    </button>
                                                    <button
                                                        onClick={async () => {
                                                            if (!confirm(`Reject Deed of Contract for ${user.name}? This will require the user to re-upload.`)) return;
                                                            try {
                                                                const res = await fetch('/api/superadmin/compliance', {
                                                                    method: 'POST',
                                                                    headers: { 'Content-Type': 'application/json' },
                                                                    body: JSON.stringify({ userId: user.id, action: 'REJECT', target: 'CONTRACT' }),
                                                                });
                                                                if (res.ok) fetchData();
                                                            } catch (err) { alert('Failed to reject contract'); }
                                                        }}
                                                        className="p-1.5 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded border border-red-500/40"
                                                        title="Reject Contract"
                                                    >
                                                        <XCircle size={16} className="text-red-400" />
                                                    </button>
                                                </>
                                            )}

                                            {user.status === 'PENDING' && (
                                                <>
                                                    <button
                                                        onClick={() => handleAction(user.id, 'APPROVE')}
                                                        className="p-1.5 bg-green-500/10 text-green-500 hover:bg-green-500/20 rounded border border-green-500/20"
                                                        title="Approve KYC"
                                                    >
                                                        <CheckCircle size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(user.id, 'REJECT')}
                                                        className="p-1.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded border border-red-500/20"
                                                        title="Reject KYC"
                                                    >
                                                        <XCircle size={16} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Document Viewer Modal */}
            {viewingDoc && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                    <div className="bg-[#1e293b] w-full max-w-4xl h-[90vh] rounded-lg border border-[#334155] flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-[#334155] flex items-center justify-between">
                            <h2 className="text-lg font-bold text-white">{viewingDoc.title}</h2>
                            <button 
                                onClick={() => setViewingDoc(null)}
                                className="text-[#9ca3af] hover:text-white"
                            >
                                <XCircle size={24} />
                            </button>
                        </div>
                        <div className="flex-1 bg-[#0f172a] flex items-center justify-center overflow-auto p-4 relative">
                            {docLoading && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0f172a] z-10">
                                    <Loader2 className="animate-spin h-10 w-10 text-[#dc2626] mb-2" />
                                    <p className="text-[#9ca3af] text-sm font-medium">Loading secure document...</p>
                                </div>
                            )}
                            
                            {viewingDoc.url.toLowerCase().includes('.pdf') ? (
                                <iframe 
                                    src={viewingDoc.url} 
                                    className="w-full h-full rounded border-0"
                                    title="Document Viewer"
                                    onLoad={() => setDocLoading(false)}
                                />
                            ) : (
                                <img 
                                    src={viewingDoc.url} 
                                    alt="Document" 
                                    className="max-w-full max-h-full object-contain shadow-2xl"
                                    onLoad={() => setDocLoading(false)}
                                    onError={() => {
                                        setDocLoading(false);
                                        alert('Failed to load document image.');
                                    }}
                                />
                            )}
                        </div>
                        <div className="p-4 border-t border-[#334155] flex justify-end">
                            <a 
                                href={viewingDoc.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="px-4 py-2 bg-[#dc2626] text-white rounded text-sm font-medium hover:bg-[#b91c1c] flex items-center gap-2"
                                download
                            >
                                <FileText size={16} /> Download / Open original
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function TabButton({ label, count, active, onClick }: { label: string, count?: number, active: boolean, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`px-4 py-3 text-sm font-medium transition-colors flex items-center gap-2 border-b-2 ${active ? 'border-[#dc2626] text-white' : 'border-transparent text-[#9ca3af] hover:text-white'
                }`}
        >
            {label}
            {count !== undefined && count > 0 && (
                <span className="bg-[#dc2626] text-white text-[10px] px-1.5 py-0.5 rounded-full">{count}</span>
            )}
        </button>
    );
}
