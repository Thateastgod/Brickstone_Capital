'use client';

import { Users, Briefcase, Activity, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function SuperAdminDashboard() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-light text-white">Dashboard Overview</h1>
                <p className="text-[#9ca3af] mt-2">Platform performance and operational metrics.</p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Link href="/superadmin/finance">
                    <MetricCard
                        title="Total AUM"
                        value="$12.5M"
                        change="+12%"
                        icon={<Activity size={24} className="text-[#dc2626]" />}
                    />
                </Link>
                <Link href="/superadmin/users">
                    <MetricCard
                        title="Active Investors"
                        value="1,240"
                        change="+5%"
                        icon={<Users size={24} className="text-[#60a5fa]" />}
                    />
                </Link>
                <Link href="/superadmin/deals">
                    <MetricCard
                        title="Active Deals"
                        value="8"
                        change="2 closing soon"
                        icon={<Briefcase size={24} className="text-[#fbbf24]" />}
                    />
                </Link>
                <Link href="/superadmin/compliance">
                    <MetricCard
                        title="Pending KYC"
                        value="14"
                        change="Requires Review"
                        icon={<AlertTriangle size={24} className="text-[#f87171]" />}
                    />
                </Link>
            </div>

            {/* Quick Actions / Recent Activity Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]">
                    <h3 className="text-lg font-bold text-white mb-4">Recent Audit Logs</h3>
                    <div className="space-y-4">
                        <LogItem action="ADMIN_LOGIN" user="SA (You)" time="Just now" />
                        <LogItem action="UPDATE_DEAL" user="JD (Admin)" time="2 hours ago" />
                        <LogItem action="APPROVE_KYC" user="SA (You)" time="5 hours ago" />
                        <LogItem action="USER_FREEZE" user="System" time="Yesterday" />
                    </div>
                </div>

                <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]">
                    <h3 className="text-lg font-bold text-white mb-4">Urgent Tasks</h3>
                    <div className="space-y-3">
                        <TaskItem title="Direct Deposit #8821 Review" priority="High" />
                        <TaskItem title="KYC Verification: User #9921" priority="Medium" />
                        <TaskItem title="Support Ticket Escalation #221" priority="High" />
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ title, value, change, icon }: { title: string, value: string, change: string, icon: any }) {
    return (
        <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]">
            <div className="flex justify-between items-start mb-4">
                <span className="text-[#9ca3af] text-xs font-bold uppercase">{title}</span>
                {icon}
            </div>
            <p className="text-3xl font-bold text-white mb-1">{value}</p>
            <p className="text-[#64748b] text-sm">{change}</p>
        </div>
    );
}

function LogItem({ action, user, time }: { action: string, user: string, time: string }) {
    return (
        <div className="flex items-center justify-between text-sm py-2 border-b border-[#334155] last:border-0">
            <div>
                <span className="text-white font-medium block">{action}</span>
                <span className="text-[#64748b] text-xs">{user}</span>
            </div>
            <span className="text-[#64748b] text-xs">{time}</span>
        </div>
    );
}

function TaskItem({ title, priority }: { title: string, priority: string }) {
    return (
        <div className="flex items-center justify-between bg-[#0f172a] p-3 rounded text-sm border border-[#334155]">
            <span className="text-white">{title}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${priority === 'High' ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                {priority}
            </span>
        </div>
    );
}
