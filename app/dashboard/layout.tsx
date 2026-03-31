'use client';

import React, { useState, useEffect } from 'react';
import { Menu, X, LogOut, Home, Briefcase, Wallet, User, TrendingUp, Settings, HelpCircle, Users, Headset } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [user, setUser] = useState<any>(null);
    const pathname = usePathname();

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    useEffect(() => {
        fetch('/api/auth/me')
            .then((res) => {
                if (res.ok) return res.json();
                if (res.status === 401) window.location.href = '/login';
                return null;
            })
            .then((data) => {
                if (data) setUser(data);
            })
            .catch(console.error);
    }, []);

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/login';
    };

    return (
        <div className="flex h-screen bg-[#0f172a] overflow-hidden">
            {/* Sidebar */}
            <div
                className={`fixed inset-y-0 left-0 w-72 lg:w-64 bg-[#1a1f3a] transform transition-transform duration-300 ease-in-out z-50 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    } lg:translate-x-0 lg:relative lg:flex lg:flex-col border-r border-[#334155]`}
            >
                {/* Brand */}
                <div className="p-6 border-b border-[#334155]">
                    <h1 className="text-2xl font-bold">
                        <span className="text-[#dc2626]">Brickstone</span>
                        <span className="text-white">.</span>
                    </h1>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    <NavItem
                        icon={<Home size={20} />}
                        label="Overview"
                        href="/dashboard"
                        active={pathname === '/dashboard'}
                        onClick={() => setSidebarOpen(false)}
                    />
                    <NavItem
                        icon={<Users size={20} />}
                        label="Affiliate"
                        href="/dashboard/affiliate"
                        active={pathname === '/dashboard/affiliate'}
                        onClick={() => setSidebarOpen(false)}
                    />
                    <NavItem
                        icon={<Briefcase size={20} />}
                        label="Deals"
                        href="/dashboard/deals"
                        active={pathname === '/dashboard/deals'}
                        onClick={() => setSidebarOpen(false)}
                    />
                    <NavItem
                        icon={<TrendingUp size={20} />}
                        label="My Portfolio"
                        href="/dashboard/portfolio"
                        active={pathname === '/dashboard/portfolio'}
                        onClick={() => setSidebarOpen(false)}
                    />
                    <NavItem
                        icon={<Settings size={20} />}
                        label="Profile & Settings"
                        href="/dashboard/settings"
                        active={pathname === '/dashboard/settings'}
                        onClick={() => setSidebarOpen(false)}
                    />
                    <NavItem
                        icon={<Wallet size={20} />}
                        label="Wallet"
                        href="/dashboard/wallet"
                        active={pathname === '/dashboard/wallet'}
                        onClick={() => setSidebarOpen(false)}
                    />
                    <NavItem
                        icon={<Headset size={20} />}
                        label="Account Officer"
                        href="/dashboard/officer"
                        active={pathname === '/dashboard/officer'}
                        onClick={() => setSidebarOpen(false)}
                    />
                    <NavItem
                        icon={<HelpCircle size={20} />}
                        label="Support"
                        href="/dashboard/support"
                        active={pathname === '/dashboard/support'}
                        onClick={() => setSidebarOpen(false)}
                    />
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-[#334155] space-y-4">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-[#dc2626] hover:bg-[#dc2626] hover:bg-opacity-10 rounded-lg transition-colors duration-200"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Log Out</span>
                    </button>

                    {/* User Profile */}
                    {user && (
                        <div className="flex items-center gap-3 px-2 py-3">
                            <div className="w-12 h-12 rounded-full bg-[#334155] flex items-center justify-center">
                                <span className="text-white font-bold text-sm">
                                    {user.username ? user.username.substring(0, 2).toUpperCase() : 'US'}
                                </span>
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-white font-semibold text-sm truncate">{user.username}</p>
                                <p className="text-[#9ca3af] text-xs">ID: {user.investor_id || user.investorId}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content Shell */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                {/* Top Bar */}
                <div className="bg-[#1e293b] border-b border-[#334155] px-4 md:px-8 py-4 flex items-center justify-between shrink-0">
                    <button
                        onClick={toggleSidebar}
                        className="lg:hidden text-white hover:bg-[#334155] p-2 rounded-lg transition-colors"
                    >
                        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                    <div className="flex-1 text-right">
                    </div>
                </div>

                {/* Page Content */}
                <div className="flex-1 overflow-auto bg-[#0f172a]">
                    {children}
                </div>

                {/* Mobile Overlay Overlay */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </div>
        </div>
    );
}

function NavItem({
    icon,
    label,
    active = false,
    href = '#',
    onClick,
}: {
    icon: React.ReactNode;
    label: string;
    active?: boolean;
    href?: string;
    onClick?: () => void;
}) {
    return (
        <Link href={href} onClick={onClick}>
            <button
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors duration-200 ${active
                    ? 'bg-[#dc2626] text-white'
                    : 'text-[#d1d5db] hover:bg-[#334155] hover:text-white'
                    }`}
            >
                {icon}
                <span className="font-medium">{label}</span>
            </button>
        </Link>
    );
}
