'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2, UploadCloud, Trash2 } from 'lucide-react';

export default function EditDealPage(props: { params: Promise<{ id: string }> }) {
    const params = use(props.params);
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        category: 'PRIVATE_EQUITY',
        duration: '',
        durationDays: '365',
        description: '',
        target: '',
        minInvestment: '',
        roi: '',
        status: 'OPEN',
        startDate: '',
        endDate: '',
        imageUrl: ''
    });

    useEffect(() => {
        // Fetch existing deal data
        fetch(`/api/superadmin/deals/${params.id}`)
            .then(res => res.json())
            .then(data => {
                if (data.deal) {
                    setFormData({
                        name: data.deal.name,
                        category: data.deal.category,
                        duration: data.deal.duration || '',
                        durationDays: (data.deal.duration_days || 365).toString(),
                        description: data.deal.description,
                        target: data.deal.funding_target.toString(),
                        minInvestment: data.deal.min_investment.toString(),
                        roi: data.deal.base_roi.toString(),
                        status: data.deal.status,
                        startDate: data.deal.start_date || '',
                        endDate: data.deal.end_date || '',
                        imageUrl: data.deal.image_url
                    });
                }
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                alert('Failed to load deal');
                setLoading(false);
            });
    }, [params.id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const res = await fetch(`/api/superadmin/deals/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error('Failed to update deal');

            router.push('/superadmin/deals');
        } catch (err) {
            console.error(err);
            alert('Error updating deal. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="animate-spin text-white h-8 w-8" />
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center gap-4">
                <Link href="/superadmin/deals" className="text-[#9ca3af] hover:text-white transition-colors">
                    <ArrowLeft size={24} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-white">Edit Deal</h1>
                    <p className="text-[#9ca3af] text-sm">Update details for <span className="text-white">{formData.name}</span></p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-[#1e293b] rounded-lg border border-[#334155] p-6 md:p-8 space-y-8">

                {/* Section 1: Basic Info */}
                <div className="space-y-4">
                    <h3 className="text-white font-bold border-b border-[#334155] pb-2">Basic Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Deal Name</label>
                            <input
                                type="text"
                                name="name"
                                required
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                value={formData.name}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Category</label>
                            <select
                                name="category"
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                value={formData.category}
                                onChange={handleChange}
                            >
                                <option value="PRIVATE_EQUITY">Private Equity</option>
                                <option value="FIX_AND_FLIP">Fix & Flip</option>
                                <option value="COMMERCIAL">Commercial</option>
                                <option value="LAND_DEV">Land Dev</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Duration</label>
                            <input
                                type="text"
                                name="duration"
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                placeholder="e.g. 12-18 Months"
                                value={formData.duration}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Duration (Days)</label>
                            <input
                                type="number"
                                name="durationDays"
                                required
                                min="1"
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                value={formData.durationDays}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Description</label>
                            <textarea
                                name="description"
                                required
                                rows={4}
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none resize-none"
                                value={formData.description}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                {/* Section 2: Financials */}
                <div className="space-y-4">
                    <h3 className="text-white font-bold border-b border-[#334155] pb-2">Financials & Returns</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Funding Target ($)</label>
                            <input
                                type="number"
                                name="target"
                                required
                                min="0"
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                value={formData.target}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Min Investment ($)</label>
                            <input
                                type="number"
                                name="minInvestment"
                                required
                                min="0"
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                value={formData.minInvestment}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Proj. ROI (%)</label>
                            <input
                                type="number"
                                name="roi"
                                required
                                step="0.1"
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                value={formData.roi}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Status</label>
                            <select
                                name="status"
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="DRAFT">Draft (Hidden)</option>
                                <option value="OPEN">Open (Visible)</option>
                                <option value="RUNNING">Running / Active</option>
                                <option value="RETURNING">Returning (Paying)</option>
                                <option value="CLOSED">Closed</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Kick-off Date (Starts Countdown)</label>
                            <input
                                type="date"
                                name="startDate"
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                value={formData.startDate ? formData.startDate.split('T')[0] : ''}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#9ca3af]">Project End Date</label>
                            <input
                                type="date"
                                name="endDate"
                                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg p-3 text-white focus:border-[#dc2626] outline-none"
                                value={formData.endDate ? formData.endDate.split('T')[0] : ''}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-4 pt-4 border-t border-[#334155]">
                    <Link
                        href="/superadmin/deals"
                        className="px-6 py-3 text-[#9ca3af] hover:text-white font-medium transition-colors"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 px-8 py-3 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold rounded-lg transition-colors disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="animate-spin h-5 w-5" /> : <Save size={20} />}
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}
