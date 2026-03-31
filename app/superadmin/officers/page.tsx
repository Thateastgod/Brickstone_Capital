'use client';

import { useState, useEffect } from 'react';
import { Plus, Users, Search, Save, X, User, Check, Loader2 } from 'lucide-react';

export default function OfficersPage() {
    const [officers, setOfficers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedOfficer, setSelectedOfficer] = useState<any>(null);

    const fetchOfficers = async () => {
        try {
            const res = await fetch('/api/superadmin/officers');
            const data = await res.json();
            if (data.officers) setOfficers(data.officers);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOfficers();
    }, []);

    const openAssignModal = (officer: any) => {
        setSelectedOfficer(officer);
        setIsAssignModalOpen(true);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="animate-spin text-white h-8 w-8" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Account Officers</h1>
                    <p className="text-[#9ca3af]">Manage staff members and their assigned portfolios.</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#dc2626] hover:bg-[#b91c1c] text-white rounded transition-colors font-medium shadow-lg"
                >
                    <Plus size={18} />
                    Add Officer
                </button>
            </div>

            {/* Officers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {officers.map((officer) => (
                    <div key={officer.id} className="bg-[#1e293b] rounded-lg border border-[#334155] p-6 flex flex-col gap-4 hover:border-[#475569] transition-all">
                        <div className="flex items-start gap-4">
                            <div className="w-16 h-16 rounded-full bg-[#0f172a] flex items-center justify-center border border-[#334155] text-2xl font-bold text-[#dc2626]">
                                {(officer.first_name?.[0] || officer.username?.[0] || 'O').toUpperCase()}
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white">
                                    {officer.first_name ? `${officer.first_name} ${officer.last_name}` : officer.username}
                                </h3>
                                <p className="text-sm text-[#9ca3af]">{officer.email}</p>
                                <p className="text-xs text-[#64748b] mt-1 font-mono">{officer.phone || 'No phone'}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-[#334155]">
                            <div>
                                <span className="text-xs text-[#64748b] uppercase font-bold">Clients</span>
                                <p className="text-xl font-bold text-white">{officer._count?.assigned_users || 0}</p>
                            </div>
                            <div>
                                <span className="text-xs text-[#64748b] uppercase font-bold">Status</span>
                                <div className="flex items-center gap-1.5 mt-1">
                                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                    <span className="text-sm font-medium text-white">Active</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={() => openAssignModal(officer)}
                            className="mt-auto w-full py-2 bg-[#334155] hover:bg-[#475569] text-white rounded font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            <Users size={16} />
                            Manage Clients
                        </button>
                    </div>
                ))}

                {/* Empty State */}
                {officers.length === 0 && (
                    <div className="col-span-full py-12 text-center border border-dashed border-[#334155] rounded-lg">
                        <Users className="mx-auto h-12 w-12 text-[#475569] mb-4" />
                        <h3 className="text-lg font-medium text-white">No Officers Found</h3>
                        <p className="text-[#9ca3af]">Create your first Account Officer to get started.</p>
                    </div>
                )}
            </div>

            {/* Modals */}
            {isCreateModalOpen && (
                <CreateOfficerModal
                    onClose={() => setIsCreateModalOpen(false)}
                    onSuccess={() => {
                        setIsCreateModalOpen(false);
                        fetchOfficers();
                    }}
                />
            )}

            {isAssignModalOpen && selectedOfficer && (
                <AssignClientsModal
                    officer={selectedOfficer}
                    onClose={() => setIsAssignModalOpen(false)}
                    onSuccess={() => {
                        setIsAssignModalOpen(false);
                        fetchOfficers();
                    }}
                />
            )}
        </div>
    );
}

function CreateOfficerModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        first_name: '',
        last_name: '',
        phone: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch('/api/superadmin/officers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                onSuccess();
            } else {
                alert('Failed to create officer');
            }
        } catch (error) {
            console.error(error);
            alert('Error creating officer');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-[#0f172a] rounded-lg border border-[#334155] w-full max-w-lg shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-[#334155] flex justify-between items-center bg-[#1e293b]">
                    <h2 className="text-xl font-bold text-white">Add New Officer</h2>
                    <button onClick={onClose} className="text-[#9ca3af] hover:text-white"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-[#9ca3af] uppercase mb-1">First Name</label>
                            <input required type="text" className="w-full bg-[#020617] border border-[#334155] rounded p-2.5 text-white focus:border-[#dc2626] outline-none"
                                value={formData.first_name} onChange={e => setFormData({ ...formData, first_name: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-[#9ca3af] uppercase mb-1">Last Name</label>
                            <input required type="text" className="w-full bg-[#020617] border border-[#334155] rounded p-2.5 text-white focus:border-[#dc2626] outline-none"
                                value={formData.last_name} onChange={e => setFormData({ ...formData, last_name: e.target.value })} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-[#9ca3af] uppercase mb-1">Username</label>
                        <input required type="text" className="w-full bg-[#020617] border border-[#334155] rounded p-2.5 text-white focus:border-[#dc2626] outline-none"
                            value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-[#9ca3af] uppercase mb-1">Email Address</label>
                        <input required type="email" className="w-full bg-[#020617] border border-[#334155] rounded p-2.5 text-white focus:border-[#dc2626] outline-none"
                            value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-[#9ca3af] uppercase mb-1">Phone Number</label>
                        <input type="tel" className="w-full bg-[#020617] border border-[#334155] rounded p-2.5 text-white focus:border-[#dc2626] outline-none"
                            value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-[#9ca3af] uppercase mb-1">Password</label>
                        <input required type="password" className="w-full bg-[#020617] border border-[#334155] rounded p-2.5 text-white focus:border-[#dc2626] outline-none"
                            value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                    </div>
                    <div className="pt-4 flex gap-3">
                        <button type="button" onClick={onClose} className="flex-1 py-2.5 bg-[#334155] text-white font-medium rounded hover:bg-[#475569]">Cancel</button>
                        <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-[#dc2626] text-white font-bold rounded hover:bg-[#b91c1c] disabled:opacity-50">
                            {submitting ? 'Creating...' : 'Create Officer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function AssignClientsModal({ officer, onClose, onSuccess }: { officer: any, onClose: () => void, onSuccess: () => void }) {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        // Fetch users for assignment (simplified fetch all for now, ideally paginated/filtered)
        fetch('/api/superadmin/users') // You might want a dedicated light-weight endpoint
            .then(res => res.json())
            .then(data => {
                if (data.users) setUsers(data.users);
                setLoading(false);
            })
            .catch(e => {
                console.error(e);
                setLoading(false);
            });
    }, []);

    const filteredUsers = users.filter(u =>
        (u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase())) &&
        u.role === 'USER' // Only assign regular users
    );

    const toggleUser = (id: string) => {
        const newSet = new Set(selectedUsers);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedUsers(newSet);
    };

    const handleAssign = async () => {
        setSubmitting(true);
        try {
            const res = await fetch(`/api/superadmin/officers/${officer.id}/assign`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userIds: Array.from(selectedUsers) })
            });

            if (res.ok) {
                onSuccess();
            } else {
                alert('Assignment failed');
            }
        } catch (error) {
            console.error(error);
            alert('Error assigning users');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-[#0f172a] rounded-lg border border-[#334155] w-full max-w-2xl shadow-2xl flex flex-col max-h-[85vh]" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-[#334155] flex justify-between items-center bg-[#1e293b] shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-white">Assign Clients</h2>
                        <p className="text-sm text-[#9ca3af]">Assigning to <span className="text-white font-medium">{officer.first_name || officer.username}</span></p>
                    </div>
                    <button onClick={onClose} className="text-[#9ca3af] hover:text-white"><X size={24} /></button>
                </div>

                <div className="p-4 border-b border-[#334155] bg-[#020617]">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" size={18} />
                        <input
                            type="text"
                            placeholder="Search users by name or email..."
                            className="w-full bg-[#1e293b] border border-[#334155] rounded pl-10 pr-4 py-2.5 text-white focus:border-[#dc2626] outline-none"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                    {loading ? (
                        <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
                    ) : (
                        <div className="space-y-1">
                            {filteredUsers.map(user => {
                                const isAssignedToOther = user.account_officer_id && user.account_officer_id !== officer.id;
                                const isAssignedToThis = user.account_officer_id === officer.id;
                                const isSelected = selectedUsers.has(user.id) || isAssignedToThis; // Simplified for visual, logic on save only adds new ones

                                return (
                                    <div
                                        key={user.id}
                                        onClick={() => toggleUser(user.id)}
                                        className={`flex items-center justify-between p-3 rounded cursor-pointer transition-colors ${selectedUsers.has(user.id) ? 'bg-[#dc2626]/10 border border-[#dc2626]/30' : 'hover:bg-[#1e293b] border border-transparent'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-[#334155] flex items-center justify-center text-xs font-bold text-white">
                                                {user.name?.[0]?.toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium text-white">{user.name}</p>
                                                <p className="text-xs text-[#9ca3af]">{user.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {isAssignedToThis && <span className="text-xs bg-green-500/10 text-green-500 px-2 py-0.5 rounded border border-green-500/20">Already Assigned</span>}
                                            {isAssignedToOther && <span className="text-xs bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded border border-yellow-500/20">Switch Officer</span>}
                                            <div className={`w-5 h-5 rounded border flex items-center justify-center ${selectedUsers.has(user.id) ? 'bg-[#dc2626] border-[#dc2626]' : 'border-[#475569]'
                                                }`}>
                                                {selectedUsers.has(user.id) && <Check size={14} className="text-white" />}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {filteredUsers.length === 0 && (
                                <div className="text-center py-8 text-[#64748b]">No match found</div>
                            )}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-[#334155] bg-[#1e293b] flex justify-between items-center shrink-0">
                    <span className="text-sm text-[#9ca3af]">{selectedUsers.size} users selected</span>
                    <div className="flex gap-3">
                        <button onClick={onClose} className="px-4 py-2 bg-[#0f172a] text-white rounded hover:bg-[#334155] border border-[#334155]">Cancel</button>
                        <button
                            onClick={handleAssign}
                            disabled={submitting || selectedUsers.size === 0}
                            className="px-6 py-2 bg-[#dc2626] text-white font-bold rounded hover:bg-[#b91c1c] disabled:opacity-50"
                        >
                            {submitting ? 'Saving...' : 'Confirm Assignment'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
