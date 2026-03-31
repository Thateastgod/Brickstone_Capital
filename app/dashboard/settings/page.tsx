'use client';

import { useState, useEffect } from 'react';
import { Shield, User, FileCheck, Lock, Smartphone, Loader2, CheckCircle, AlertTriangle, Upload as UploadIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
    const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });

    // KYC Upload State
    const [kycDocType, setKycDocType] = useState('');
    const [kycFile, setKycFile] = useState<File | null>(null);
    const [isUploadingKyc, setIsUploadingKyc] = useState(false);
    const [kycMsg, setKycMsg] = useState<{ type: string; text: string } | null>(null);
    const [kycStatusMsg, setKycStatusMsg] = useState<string>('');

    // Deed of Contract Upload State
    const [contractFile, setContractFile] = useState<File | null>(null);
    const [isUploadingContract, setIsUploadingContract] = useState(false);
    const [contractMsg, setContractMsg] = useState<{ type: string; text: string } | null>(null);
    const [contractStatusMsg, setContractStatusMsg] = useState<string>('');

    const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);
    
    // Profile Edit State
    const [profileForm, setProfileForm] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        date_of_birth: '',
        country: '',
        address_street: '',
        address_city: '',
        address_state: '',
        address_zip: ''
    });
    const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
    const [isSavingProfile, setIsSavingProfile] = useState(false);

    const router = useRouter();

    useEffect(() => {
        fetch('/api/auth/me')
            .then((res) => {
                if (res.status === 401) {
                    router.push('/login');
                    throw new Error('Unauthorized');
                }
                return res.json();
            })
            .then((data) => {
                setUser(data);
                // Initialize profile form
                setProfileForm({
                    first_name: data.first_name || '',
                    last_name: data.last_name || '',
                    phone: data.phone || '',
                    date_of_birth: data.date_of_birth ? new Date(data.date_of_birth).toISOString().split('T')[0] : '',
                    country: data.country || '',
                    address_street: data.address_street || '',
                    address_city: data.address_city || '',
                    address_state: data.address_state || '',
                    address_zip: data.address_zip || ''
                });
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [router]);

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordForm.new !== passwordForm.confirm) {
            setPasswordMsg({ type: 'error', text: 'New passwords do not match' });
            return;
        }
        setIsUpdatingPassword(true);
        setPasswordMsg({ type: '', text: '' });

        try {
            const res = await fetch('/api/auth/update-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentPassword: passwordForm.current,
                    newPassword: passwordForm.new
                }),
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || 'Failed to update password');

            setPasswordMsg({ type: 'success', text: 'Password updated successfully' });
            setPasswordForm({ current: '', new: '', confirm: '' });
        } catch (err: any) {
            setPasswordMsg({ type: 'error', text: err.message });
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    const toggle2FA = async () => {
        if (!user) return;
        setIsUpdatingSettings(true);
        try {
            const newState = !user.twoFactorEnabled;
            const res = await fetch('/api/auth/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ twoFactorEnabled: newState }),
            });
            const data = await res.json();
            if (res.ok) {
                setUser({ ...user, twoFactorEnabled: newState });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsUpdatingSettings(false);
        }
    };

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingProfile(true);
        setProfileMsg({ type: '', text: '' });

        try {
            const res = await fetch('/api/auth/update-profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(profileForm),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to update profile');

            setProfileMsg({ type: 'success', text: 'Profile updated successfully' });
            // Update local user state
            setUser({ ...user, ...profileForm });
        } catch (err: any) {
            setProfileMsg({ type: 'error', text: err.message });
        } finally {
            setIsSavingProfile(false);
        }
    };

    const handleKycUpload = async () => {
        if (!kycFile || !kycDocType || !user) return;
        setIsUploadingKyc(true);
        setKycMsg(null);
        setKycStatusMsg('Initializing secure transfer...');
        
        try {
            const formData = new FormData();
            formData.append('file', kycFile);
            formData.append('type', 'KYC');
            formData.append('documentType', kycDocType);

            setKycStatusMsg('Uploading and verifying document...');
            const res = await fetch('/api/user/upload-document', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Upload failed');

            setKycMsg({ type: 'success', text: data.message });
            setUser({ ...user, kycStatus: 'PENDING' });
            setKycFile(null);
            setKycDocType('');
        } catch (err: any) {
            console.error('KYC Upload error:', err);
            setKycMsg({ type: 'error', text: err.message || 'The upload failed. Please check your connection and try again.' });
        } finally {
            setIsUploadingKyc(false);
            setKycStatusMsg('');
        }
    };

    const handleContractUpload = async () => {
        if (!contractFile || !user) return;
        setIsUploadingContract(true);
        setContractMsg(null);
        setContractStatusMsg('Initializing secure transfer...');
        
        try {
            const formData = new FormData();
            formData.append('file', contractFile);
            formData.append('type', 'CONTRACT');

            setContractStatusMsg('Uploading signed deed...');
            const res = await fetch('/api/user/upload-document', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Upload failed');

            setContractMsg({ type: 'success', text: data.message });
            setUser({ ...user, contract_status: 'PENDING_VERIFICATION' });
            setContractFile(null);
        } catch (err: any) {
            console.error('Contract Upload error:', err);
            setContractMsg({ type: 'error', text: err.message || 'The upload failed. Please try again.' });
        } finally {
            setIsUploadingContract(false);
            setContractStatusMsg('');
        }
    };

    const toggleDeliveryMethod = async () => {
        if (!user) return;
        setIsUpdatingSettings(true);
        try {
            const newMethod = user.document_delivery_method === 'EMAIL' ? 'HOME' : 'EMAIL';
            const res = await fetch('/api/auth/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ documentDeliveryMethod: newMethod }),
            });
            if (res.ok) {
                setUser({ ...user, document_delivery_method: newMethod });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsUpdatingSettings(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-[#9ca3af]" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-light text-white">Profile & Settings</h1>
                <p className="text-[#9ca3af] mt-2">Manage your account security and institutional preferences.</p>
                <div className="h-px w-full bg-[#334155] mt-6"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Personal Information Form */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155] shadow-lg">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-medium text-white flex items-center gap-2">
                                <User className="h-5 w-5 text-[#9ca3af]" />
                                Personal Information
                            </h3>
                            <span className="text-xs text-[#64748b]">Update your institutional profile.</span>
                        </div>

                        <form onSubmit={handleProfileUpdate} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Name Fields */}
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">First Name</label>
                                    <input
                                        type="text"
                                        value={profileForm.first_name}
                                        onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                                        className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                        placeholder="Enter first name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Last Name</label>
                                    <input
                                        type="text"
                                        value={profileForm.last_name}
                                        onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                                        className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                        placeholder="Enter last name"
                                    />
                                </div>

                                {/* Contact Info */}
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Email Address</label>
                                    <div className="w-full p-2.5 bg-[#0f172a]/50 border border-[#334155] rounded text-[#64748b] text-sm cursor-not-allowed">
                                        {user.email} (Non-editable)
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={profileForm.phone}
                                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                                        className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                        placeholder="+1 234 567 8901"
                                    />
                                </div>

                                {/* Demographics */}
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        value={profileForm.date_of_birth}
                                        onChange={(e) => setProfileForm({ ...profileForm, date_of_birth: e.target.value })}
                                        className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Country of Residence</label>
                                    <input
                                        type="text"
                                        value={profileForm.country}
                                        onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                                        className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                        placeholder="e.g. United Kingdom"
                                    />
                                </div>
                            </div>

                            <div className="h-px bg-[#334155] w-full my-6"></div>

                            {/* Address Section */}
                            <div>
                                <h4 className="text-sm font-semibold text-[#cbd5e1] mb-4 uppercase tracking-widest text-[10px]">Residential Address</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Street Address</label>
                                        <input
                                            type="text"
                                            value={profileForm.address_street}
                                            onChange={(e) => setProfileForm({ ...profileForm, address_street: e.target.value })}
                                            className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                            placeholder="123 Financial District"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">City</label>
                                        <input
                                            type="text"
                                            value={profileForm.address_city}
                                            onChange={(e) => setProfileForm({ ...profileForm, address_city: e.target.value })}
                                            className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                            placeholder="London"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">State / Province</label>
                                            <input
                                                type="text"
                                                value={profileForm.address_state}
                                                onChange={(e) => setProfileForm({ ...profileForm, address_state: e.target.value })}
                                                className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                                placeholder="Greater London"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">ZIP / Postal Code</label>
                                            <input
                                                type="text"
                                                value={profileForm.address_zip}
                                                onChange={(e) => setProfileForm({ ...profileForm, address_zip: e.target.value })}
                                                className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                                placeholder="EC1A 1BB"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    type="submit"
                                    disabled={isSavingProfile}
                                    className="px-8 py-3 bg-[#dc2626] text-white text-sm font-bold rounded hover:bg-[#b91c1c] transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-red-900/20"
                                >
                                    {isSavingProfile ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Saving Changes...
                                        </>
                                    ) : 'Save Profile Information'}
                                </button>
                            </div>

                            {profileMsg.text && (
                                <div className={`text-sm p-4 rounded border ${profileMsg.type === 'error' ? 'text-red-400 bg-red-900/10 border-red-900/30' : 'text-emerald-400 bg-emerald-900/10 border-emerald-900/30'}`}>
                                    {profileMsg.text}
                                </div>
                            )}
                        </form>
                    </div>
                </div>

                {/* Right Column: Account Status & Info */}
                <div className="space-y-8">
                    <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155] shadow-lg">
                        <h3 className="text-sm font-semibold text-[#9ca3af] uppercase tracking-wider mb-4">Account Metadata</h3>

                        <div className="space-y-4">
                            <div className="p-4 bg-[#0f172a] rounded border border-[#334155]">
                                <p className="text-xs text-[#64748b] uppercase mb-1">Investor ID</p>
                                <p className="text-xl font-mono text-white tracking-widest">{user.investor_id}</p>
                            </div>
                            <div className="p-4 bg-[#0f172a] rounded border border-[#334155]">
                                <p className="text-xs text-[#64748b] uppercase mb-1">Username</p>
                                <p className="text-base font-medium text-white">{user.username}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-[#1e40af] bg-opacity-20 text-[#60a5fa] border border-[#1e40af]">
                                    Active Status
                                </span>
                                <span className="text-xs text-[#64748b]">Member since {new Date(user.created_at).getFullYear()}</span>
                            </div>
                        </div>
                    </div>

                    {/* KYC Status Card */}
                    <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155] shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                            <Shield className="h-24 w-24 text-white" />
                        </div>

                        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                            <FileCheck className="h-5 w-5 text-[#9ca3af]" />
                            KYC Compliance
                        </h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-[#334155] rounded">
                                <span className="text-sm font-medium text-[#cbd5e1]">Verification Level</span>
                                {user.kycStatus === 'VERIFIED' ? (
                                    <span className="flex items-center gap-1 text-sm font-bold text-[#22c55e]">
                                        <CheckCircle className="h-4 w-4" /> Verified
                                    </span>
                                ) : user.kycStatus === 'PENDING' ? (
                                    <span className="flex items-center gap-1 text-sm font-bold text-[#fbbf24]">
                                        <Loader2 className="h-4 w-4 animate-spin" /> Pending Review
                                    </span>
                                ) : user.kycStatus === 'REJECTED' ? (
                                    <span className="flex items-center gap-1 text-sm font-bold text-[#ef4444]">
                                        <AlertTriangle className="h-4 w-4" /> Rejected
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1 text-sm font-bold text-[#9ca3af]">
                                        Unverified
                                    </span>
                                )}
                            </div>

                            {['UNVERIFIED', 'REJECTED'].includes(user.kycStatus) && (
                                <div>
                                    {user.kycStatus === 'REJECTED' && (
                                        <div className="mb-4 p-3 bg-red-900/10 border border-red-900/30 rounded text-red-500 text-xs">
                                            Your previous verification was rejected. Please review your profile data and upload a valid document to try again.
                                        </div>
                                    )}
                                    <p className="text-sm text-[#9ca3af] mb-3">
                                        Upload your government-issued ID to complete verification and unlock full access.
                                    </p>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Document Type</label>
                                            <select
                                                value={kycDocType}
                                                onChange={(e) => setKycDocType(e.target.value)}
                                                className="w-full p-2.5 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] outline-none"
                                            >
                                                <option value="">Select document type...</option>
                                                <option value="SSN">Social Security Number (SSN)</option>
                                                <option value="DRIVERS_LICENSE">Driver&apos;s License</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs uppercase tracking-wider text-[#64748b] mb-1">Upload Document</label>
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp,application/pdf"
                                                onChange={(e) => setKycFile(e.target.files?.[0] || null)}
                                                className="w-full p-2 bg-[#0f172a] border border-[#334155] rounded text-white text-sm file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-[#dc2626] file:text-white file:text-xs file:font-medium file:cursor-pointer"
                                            />
                                            <p className="text-[10px] text-[#64748b] mt-1">JPG, PNG, WebP or PDF — Max 5MB</p>
                                        </div>
                                        <div className="space-y-2">
                                            <button
                                                onClick={handleKycUpload}
                                                disabled={isUploadingKyc || !kycFile || !kycDocType}
                                                className="w-full py-2 px-4 bg-[#dc2626] text-white text-sm font-medium rounded hover:bg-[#b91c1c] transition-colors disabled:opacity-50"
                                            >
                                                {isUploadingKyc ? (
                                                    <span className="flex items-center gap-2">
                                                        <Loader2 className="animate-spin" size={16} />
                                                        {kycStatusMsg}
                                                    </span>
                                                ) : 'Submit for Verification'}
                                            </button>
                                            {!kycFile && !kycDocType && (
                                                <p className="text-[10px] text-[#64748b] text-center">Please select a document type and file to enable submission.</p>
                                            )}
                                        </div>
                                        {kycMsg && (
                                            <p className={`text-xs p-2 rounded ${kycMsg?.type === 'error' ? 'text-red-400 bg-red-900/20' : 'text-emerald-400 bg-emerald-900/20'}`}>
                                                {kycMsg?.text}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                            {user.kycStatus === 'PENDING' && (
                                <p className="text-sm text-[#9ca3af]">
                                    Your documents are currently under review by our compliance team. This typically takes 1-2 business days.
                                </p>
                            )}
                            {user.kycStatus === 'VERIFIED' && (
                                <p className="text-sm text-[#9ca3af]">
                                    Your account is fully verified for unlimited capital deployment.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Deed of Contract Status Card */}
                    <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155] shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                            <FileCheck className="h-24 w-24 text-white" />
                        </div>

                        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                            <Shield className="h-5 w-5 text-[#9ca3af]" />
                            Deed of Contract
                        </h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-[#334155] rounded">
                                <span className="text-sm font-medium text-[#cbd5e1]">Contract Status</span>
                                {user.contract_status === 'VERIFIED' ? (
                                    <span className="flex items-center gap-1 text-sm font-bold text-[#22c55e]">
                                        <CheckCircle className="h-4 w-4" /> Finalized
                                    </span>
                                ) : user.contract_status === 'PENDING_VERIFICATION' ? (
                                    <span className="flex items-center gap-1 text-sm font-bold text-[#fbbf24]">
                                        <Loader2 className="h-4 w-4 animate-spin" /> Under Review
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1 text-sm font-bold text-[#9ca3af]">
                                        Not Uploaded
                                    </span>
                                )}
                            </div>

                            {user.contract_status === 'NOT_UPLOADED' && (
                                <div>
                                    <p className="text-sm text-[#9ca3af] mb-3">
                                        Please upload the signed version of the Deed of Contract sent to your email.
                                    </p>
                                    <div className="space-y-3">
                                        <div>
                                            <input
                                                type="file"
                                                accept="application/pdf,image/jpeg,image/png,image/webp"
                                                onChange={(e) => setContractFile(e.target.files?.[0] || null)}
                                                className="w-full p-2 bg-[#0f172a] border border-[#334155] rounded text-white text-sm file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-[#dc2626] file:text-white file:text-xs file:font-medium file:cursor-pointer"
                                            />
                                            <p className="text-[10px] text-[#64748b] mt-1">PDF or Image — Max 10MB</p>
                                        </div>
                                        <button
                                            onClick={handleContractUpload}
                                            disabled={isUploadingContract || !contractFile}
                                            className="w-full py-2 px-4 bg-[#dc2626] text-white text-sm font-medium rounded hover:bg-[#b91c1c] transition-colors disabled:opacity-50"
                                        >
                                            {isUploadingContract ? (
                                                <span className="flex items-center gap-2">
                                                    <Loader2 className="animate-spin" size={16} />
                                                    {contractStatusMsg}
                                                </span>
                                            ) : 'Submit Signed Deed'}
                                        </button>
                                        {contractMsg && (
                                            <p className={`text-xs p-2 rounded ${contractMsg?.type === 'error' ? 'text-red-400 bg-red-900/20' : 'text-emerald-400 bg-emerald-900/20'}`}>
                                                {contractMsg?.text}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                            {user.contract_status === 'PENDING_VERIFICATION' && (
                                <p className="text-sm text-[#9ca3af]">
                                    Your signed deed is with our compliance team. You will be notified once verification is complete.
                                </p>
                            )}
                            {user.contract_status === 'VERIFIED' && (
                                <p className="text-sm text-[#9ca3af]">
                                    Your investment deed has been successfully verified and filed.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Document Delivery Card */}
                    <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155] shadow-lg relative overflow-hidden">
                        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                            <FileCheck className="h-5 w-5 text-[#9ca3af]" />
                            Document Delivery Preference
                        </h3>
                        <div className="p-4 bg-[#0f172a] rounded border border-[#334155]">
                            <p className="text-xs text-[#64748b] uppercase mb-1">Current Method</p>
                            <div className="flex items-center justify-between">
                                <p className="text-lg font-medium text-white">
                                    {user.document_delivery_method === 'HOME' ? 'Home Delivery' : 'Email Delivery'}
                                </p>
                                <button
                                    onClick={toggleDeliveryMethod}
                                    disabled={isUpdatingSettings}
                                    className="px-4 py-1.5 text-xs font-medium border border-[#334155] text-white rounded hover:bg-[#334155] hover:text-white transition-colors disabled:opacity-50"
                                >
                                    {isUpdatingSettings ? 'Updating...' : 'Change'}
                                </button>
                            </div>
                        </div>
                        <p className="text-xs text-[#9ca3af] mt-4">
                            Select how you wish to receive legal documents for fund investments.
                        </p>
                    </div>
                </div>

                {/* Middle & Right Column: Security Settings */}
                <div className="lg:col-span-2 space-y-8">

                    <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155] shadow-lg">
                        <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                            <Lock className="h-5 w-5 text-[#9ca3af]" />
                            Security Settings
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Password Update Form */}
                            <div>
                                <h4 className="text-sm font-semibold text-[#cbd5e1] uppercase tracking-wider mb-4">Update Password</h4>
                                <form onSubmit={handlePasswordUpdate} className="space-y-4">
                                    <div>
                                        <label className="block text-sm text-[#9ca3af] mb-1">Current Password</label>
                                        <input
                                            type="password"
                                            required
                                            className="w-full p-2 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] focus:ring-1 focus:ring-[#dc2626] outline-none transition-colors"
                                            value={passwordForm.current}
                                            onChange={e => setPasswordForm({ ...passwordForm, current: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-[#9ca3af] mb-1">New Password</label>
                                        <input
                                            type="password"
                                            required
                                            className="w-full p-2 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] focus:ring-1 focus:ring-[#dc2626] outline-none transition-colors"
                                            value={passwordForm.new}
                                            onChange={e => setPasswordForm({ ...passwordForm, new: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-[#9ca3af] mb-1">Confirm New Password</label>
                                        <input
                                            type="password"
                                            required
                                            className="w-full p-2 bg-[#0f172a] border border-[#334155] rounded text-white text-sm focus:border-[#dc2626] focus:ring-1 focus:ring-[#dc2626] outline-none transition-colors"
                                            value={passwordForm.confirm}
                                            onChange={e => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                                        />
                                    </div>

                                    {passwordMsg.text && (
                                        <div className={`text-xs p-2 rounded ${passwordMsg.type === 'error' ? 'text-red-400 bg-red-900 bg-opacity-20' : 'text-emerald-400 bg-emerald-900 bg-opacity-20'}`}>
                                            {passwordMsg.text}
                                        </div>
                                    )}

                                    <div className="pt-2">
                                        <button
                                            type="submit"
                                            disabled={isUpdatingPassword}
                                            className="px-6 py-2 bg-[#334155] text-white text-sm font-medium rounded hover:bg-[#475569] transition-colors disabled:opacity-50"
                                        >
                                            {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* 2FA Settings */}
                            <div>
                                <h4 className="text-sm font-semibold text-[#cbd5e1] uppercase tracking-wider mb-4">Two-Factor Authentication</h4>
                                <div className="p-4 border border-[#334155] bg-[#0f172a] rounded space-y-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-[#1e293b] border border-[#334155] rounded-md">
                                            <Smartphone className="h-6 w-6 text-[#9ca3af]" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-white">Secure your account</p>
                                            <p className="text-xs text-[#9ca3af] mt-1">
                                                Enable 2FA to add an extra layer of security to your Brickstone Capital account.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-2 border-t border-[#334155] mt-4">
                                        <span className={`text-sm font-medium ${user.twoFactorEnabled ? 'text-[#22c55e]' : 'text-[#64748b]'}`}>
                                            {user.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                                        </span>
                                        <button
                                            onClick={toggle2FA}
                                            disabled={isUpdatingSettings}
                                            className={`
                                        px-4 py-1.5 text-xs font-medium border rounded transition-colors
                                        ${user.twoFactorEnabled
                                                    ? 'border-red-900 text-red-500 hover:bg-red-900 hover:bg-opacity-20'
                                                    : 'border-emerald-900 text-emerald-500 hover:bg-emerald-900 hover:bg-opacity-20'
                                                }
                                    `}
                                        >
                                            {isUpdatingSettings ? 'Processing...' : (user.twoFactorEnabled ? 'Disable' : 'Enable')}
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-6 p-4 border border-amber-900 bg-amber-900 bg-opacity-10 rounded-sm flex gap-3">
                                    <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                                    <div className="text-xs text-amber-500">
                                        Please ensure you have access to your authenticator app or recovery codes before enabling. (Simulation: Toggle only updates DB flag).
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
