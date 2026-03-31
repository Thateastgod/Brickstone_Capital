'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard, Users,
    Settings, LogOut, Menu, X, Shield, MessageSquare
} from 'lucide-react';

export default function OfficerLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const [officer, setOfficer] = useState<any>(null);

    useEffect(() => {
        // Fetch officer details on load
        fetch('/api/auth/me')
            .then(res => res.json())
            .then(data => setOfficer(data))
            .catch(console.error);
    }, []);

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-[#020617] text-white flex font-sans overflow-hidden">
            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 lg:w-64 bg-[#0f172a] border-r border-[#1e293b] transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 transition-transform duration-300 ease-in-out`}
            >
                <div className="h-16 flex items-center px-6 border-b border-[#1e293b] justify-between">
                    <span className="text-lg font-bold text-[#f8fafc] tracking-tight">Brickstone <span className="text-[#3b82f6]">Officer</span></span>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#9ca3af] hover:bg-[#1e293b] p-2 rounded-lg">
                        <X size={20} />
                    </button>
                </div>

                <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-64px)]">
                    <div className="text-xs font-bold text-[#64748b] uppercase px-3 py-2 mt-2">Workspace</div>
                    <OfficerNavItem icon={<LayoutDashboard size={18} />} label="Overview" href="/officer" active={pathname === '/officer'} />
                    <OfficerNavItem icon={<Users size={18} />} label="My Clients" href="/officer/clients" active={pathname.startsWith('/officer/clients')} />

                    <div className="text-xs font-bold text-[#64748b] uppercase px-3 py-2 mt-4">System</div>
                    <OfficerNavItem icon={<Settings size={18} />} label="Preferences" href="/officer/settings" active={pathname.startsWith('/officer/settings')} />
                </nav>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
                {/* Header */}
                <header className="h-16 shrink-0 bg-[#0f172a] border-b border-[#1e293b] flex items-center justify-between px-4 lg:px-8">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden text-[#9ca3af] hover:bg-[#1e293b] p-2 rounded-lg">
                            <Menu size={20} />
                        </button>
                        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#3b82f6]/10 border border-[#3b82f6]/20 rounded-full">
                            <Shield size={14} className="text-[#3b82f6]" />
                            <span className="text-[10px] font-bold text-[#3b82f6] uppercase tracking-wider">Secure Terminal</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 md:gap-6">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#1e293b] border border-[#3b82f6]/50 flex items-center justify-center text-xs font-bold text-white">
                                {officer?.username ? officer.username[0].toUpperCase() : 'O'}
                            </div>
                            <div className="hidden md:block text-sm">
                                <p className="font-medium text-white">{officer?.first_name ? `${officer.first_name} ${officer.last_name || ''}` : officer?.username || 'Officer'}</p>
                                <p className="text-[#64748b] text-xs uppercase text-right tracking-wider">Account Manager</p>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="p-2 text-[#9ca3af] hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors">
                            <LogOut size={20} />
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-8 bg-[#020617] scrollbar-thin scrollbar-thumb-[#1e293b] scrollbar-track-transparent">
                    {children}
                </main>

                {/* Mobile Backdrop Overlay */}
                {sidebarOpen && (
                    <div
                        className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </div>
        </div>
    );
}

function OfficerNavItem({ icon, label, href, active }: { icon: any, label: string, href: string, active: boolean }) {
    return (
        <Link
            href={href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${active
                ? 'bg-[#3b82f6] text-white shadow shadow-[#3b82f6]/20'
                : 'text-[#9ca3af] hover:text-white hover:bg-[#1e293b]'
                }`}
        >
            {icon}
            {label}
        </Link>
    );
}
