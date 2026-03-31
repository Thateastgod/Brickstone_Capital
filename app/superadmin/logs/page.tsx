'use client';

import { useState, useEffect } from 'react';
import { FileText, Search, Filter, Loader2, Download } from 'lucide-react';

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetch('/api/superadmin/logs')
            .then(res => res.json())
            .then(data => {
                setLogs(data.logs || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const filteredLogs = logs.filter(log =>
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.admin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.target.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">System Audit Logs</h1>
                    <p className="text-[#9ca3af] text-sm">Track all administrative actions and security events.</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] border border-[#334155] rounded-lg text-sm text-white hover:bg-[#334155]">
                    <Download size={16} />
                    Export CSV
                </button>
            </div>

            {/* Filters */}
            <div className="bg-[#1e293b] p-4 rounded-lg border border-[#334155] flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                    <input
                        type="text"
                        placeholder="Search action, admin, or target..."
                        className="w-full bg-[#0f172a] border border-[#334155] rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-[#dc2626] outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-3 py-2 bg-[#0f172a] border border-[#334155] rounded-lg text-sm text-white hover:bg-[#334155]">
                        <Filter size={16} />
                        Filter Action
                    </button>
                </div>
            </div>

            {/* Logs Table */}
            <div className="bg-[#1e293b] rounded-lg border border-[#334155] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#0f172a] text-[#9ca3af] text-xs uppercase font-medium">
                            <tr>
                                <th className="px-6 py-4">Timestamp</th>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4">Admin</th>
                                <th className="px-6 py-4">Target</th>
                                <th className="px-6 py-4">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#334155]">
                            {loading ? (
                                <tr><td colSpan={5} className="p-8 text-center text-[#9ca3af]"><Loader2 className="animate-spin h-6 w-6 mx-auto mb-2" />Loading logs...</td></tr>
                            ) : filteredLogs.length === 0 ? (
                                <tr><td colSpan={5} className="p-8 text-center text-[#9ca3af]">No logs found in this period.</td></tr>
                            ) : (
                                filteredLogs.map(log => (
                                    <tr key={log.id} className="hover:bg-[#334155]/30">
                                        <td className="px-6 py-3 text-[#9ca3af] whitespace-nowrap">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className="font-mono text-xs font-bold bg-[#0f172a] px-2 py-1 rounded text-white border border-[#334155]">
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-white">
                                            {log.admin}
                                        </td>
                                        <td className="px-6 py-3 text-[#9ca3af]">
                                            {log.target} {log.targetId && <span className="text-xs opacity-50 ml-1">#{log.targetId.slice(-4)}</span>}
                                        </td>
                                        <td className="px-6 py-3 text-[#9ca3af] max-w-xs truncate" title={log.details}>
                                            {log.details}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
