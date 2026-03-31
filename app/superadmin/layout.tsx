'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard, Users, Wallet, Briefcase,
    ShieldAlert, FileText, Settings, LogOut, Menu, X, Globe, BarChart, MessageSquare, Mail
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/superadmin/login');
    };

    if (pathname === '/superadmin/login') {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen bg-[#020617] text-white flex font-sans overflow-hidden">
            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 lg:w-64 bg-[#0f172a] border-r border-[#1e293b] transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 transition-transform duration-300 ease-in-out`}
            >
                <div className="h-16 flex items-center px-6 border-b border-[#1e293b] justify-between">
                    <span className="text-lg font-bold text-[#f8fafc] tracking-tight">Brickstone <span className="text-[#dc2626]">Admin</span></span>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#9ca3af] hover:bg-[#1e293b] p-2 rounded-lg">
                        <X size={20} />
                    </button>
                </div>

                <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-64px)]">
                    <div className="text-xs font-bold text-[#64748b] uppercase px-3 py-2 mt-2">Core</div>
                    <AdminNavItem icon={<LayoutDashboard size={18} />} label="Overview" href="/superadmin" active={pathname === '/superadmin'} />
                    <AdminNavItem icon={<Users size={18} />} label="User Management" href="/superadmin/users" active={pathname.startsWith('/superadmin/users')} />
                    <AdminNavItem icon={<Users size={18} />} label="Account Officers" href="/superadmin/officers" active={pathname.startsWith('/superadmin/officers')} />

                    <div className="text-xs font-bold text-[#64748b] uppercase px-3 py-2 mt-4">Finance</div>
                    <AdminNavItem icon={<Wallet size={18} />} label="Wallets & Funds" href="/superadmin/finance" active={pathname.startsWith('/superadmin/finance')} />
                    <AdminNavItem icon={<Briefcase size={18} />} label="Deals & ROI" href="/superadmin/deals" active={pathname.startsWith('/superadmin/deals')} />

                    <div className="text-xs font-bold text-[#64748b] uppercase px-3 py-2 mt-4">Operations</div>
                    <AdminNavItem icon={<ShieldAlert size={18} />} label="Compliance (KYC)" href="/superadmin/compliance" active={pathname.startsWith('/superadmin/compliance')} />
                    <AdminNavItem icon={<FileText size={18} />} label="Audit Logs" href="/superadmin/logs" active={pathname.startsWith('/superadmin/logs')} />
                    <AdminNavItem icon={<MessageSquare size={18} />} label="Support Tickets" href="/superadmin/tickets" active={pathname.startsWith('/superadmin/tickets')} />
                    <AdminNavItem icon={<Mail size={18} />} label="Contact Inquiries" href="/superadmin/inquiries" active={pathname.startsWith('/superadmin/inquiries')} />

                    <div className="text-xs font-bold text-[#64748b] uppercase px-3 py-2 mt-4">System</div>
                    <AdminNavItem icon={<Settings size={18} />} label="Configuration" href="/superadmin/settings" active={pathname.startsWith('/superadmin/settings')} />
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
                        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#dc2626]/10 border border-[#dc2626]/20 rounded-full">
                            <Globe size={14} className="text-[#dc2626]" />
                            <span className="text-[10px] font-bold text-[#dc2626] uppercase tracking-wider">Production</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 md:gap-6">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#dc2626] flex items-center justify-center text-xs font-bold">SA</div>
                            <div className="hidden md:block text-sm">
                                <p className="font-medium text-white">Super Admin</p>
                                <p className="text-[#64748b] text-xs">admin@brickstone.com</p>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="p-2 text-[#9ca3af] hover:text-white hover:bg-[#1e293b] rounded-full transition-colors">
                            <LogOut size={20} />
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-8">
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

function AdminNavItem({ icon, label, href, active }: { icon: any, label: string, href: string, active: boolean }) {
    return (
        <Link
            href={href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${active
                ? 'bg-[#dc2626] text-white shadow shadow-[#dc2626]/20'
                : 'text-[#9ca3af] hover:text-white hover:bg-[#1e293b]'
                }`}
        >
            {icon}
            {label}
        </Link>
    );
}
