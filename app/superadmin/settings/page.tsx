'use client';

import { useState, useEffect } from 'react';
import { Save, Loader2, AlertTriangle, Settings, DollarSign, Users, Shield } from 'lucide-react';

export default function SettingsPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [config, setConfig] = useState({
        maintenance_mode: false,
        allow_registrations: true,
        withdrawal_fee_percent: 0.5,
        min_deposit_amount: 1000,
        support_email: 'support@brickstone.com'
    });

    useEffect(() => {
        fetch('/api/superadmin/settings')
            .then(res => res.json())
            .then(data => {
                setConfig(data.config);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setConfig(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch('/api/superadmin/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config),
            });

            if (!res.ok) throw new Error('Failed to save');

            alert('Settings saved successfully');
        } catch (err) {
            console.error(err);
            alert('Error saving settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-[#9ca3af]"><Loader2 className="animate-spin h-8 w-8 mx-auto mb-2" />Loading configuration...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">System Configuration</h1>
                    <p className="text-[#9ca3af] text-sm">Manage global platform settings and parameters.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold rounded-lg transition-colors disabled:opacity-50"
                >
                    {saving ? <Loader2 className="animate-spin h-5 w-5" /> : <Save size={20} />}
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* General Settings */}
                <div className="bg-[#1e293b] rounded-lg border border-[#334155] p-6 space-y-6">
                    <div className="flex items-center gap-3 border-b border-[#334155] pb-4">
                        <Settings className="text-[#dc2626]" size={24} />
                        <h3 className="text-white font-bold text-lg">General</h3>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <label className="text-white font-medium">Maintenance Mode</label>
                            <p className="text-xs text-[#9ca3af]">Disable access for all non-admin users.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                name="maintenance_mode"
                                checked={config.maintenance_mode}
                                onChange={handleChange}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-[#334155] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#dc2626]"></div>
                        </label>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <label className="text-white font-medium">Allow Registrations</label>
                            <p className="text-xs text-[#9ca3af]">Enable new user sign-ups.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                name="allow_registrations"
                                checked={config.allow_registrations}
                                onChange={handleChange}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-[#334155] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#22c55e]"></div>
                        </label>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-[#9ca3af]">Support Email</label>
                        <input
                            type="email"
                            name="support_email"
                            value={config.support_email}
                            onChange={handleChange}
                            className="w-full bg-[#0f172a] border border-[#334155] rounded p-2 text-white focus:border-[#dc2626] outline-none"
                        />
                    </div>
                </div>

                {/* Financial Settings */}
                <div className="bg-[#1e293b] rounded-lg border border-[#334155] p-6 space-y-6">
                    <div className="flex items-center gap-3 border-b border-[#334155] pb-4">
                        <DollarSign className="text-[#22c55e]" size={24} />
                        <h3 className="text-white font-bold text-lg">Financial Parameters</h3>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Withdrawal Fee (%)</label>
                            <input
                                type="number"
                                step="0.1"
                                name="withdrawal_fee_percent"
                                value={config.withdrawal_fee_percent}
                                onChange={handleChange}
                                className="w-full bg-[#0f172a] border border-[#334155] rounded p-2 text-white focus:border-[#dc2626] outline-none"
                            />
                            <p className="text-xs text-[#64748b]">Percentage deducted from withdrawals.</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Min. First Deposit ($)</label>
                            <input
                                type="number"
                                name="min_deposit_amount"
                                value={config.min_deposit_amount}
                                onChange={handleChange}
                                className="w-full bg-[#0f172a] border border-[#334155] rounded p-2 text-white focus:border-[#dc2626] outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-[#1e293b] rounded-lg border border-red-900/50 p-6 space-y-4">
                <div className="flex items-center gap-2 text-red-500">
                    <AlertTriangle size={20} />
                    <h3 className="font-bold">Danger Zone</h3>
                </div>
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between p-4 bg-red-900/10 rounded border border-red-900/20">
                    <div>
                        <p className="text-white font-medium">Reset All User Passwords</p>
                        <p className="text-xs text-[#9ca3af]">Force all users to reset password on next login.</p>
                    </div>
                    <button className="px-4 py-2 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 border border-red-500/20 rounded font-medium transition-colors">
                        Execute
                    </button>
                </div>
            </div>
        </div>
    );
}
