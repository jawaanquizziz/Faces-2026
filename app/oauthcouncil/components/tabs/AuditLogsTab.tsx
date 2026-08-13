'use client';

import { useState, useEffect } from 'react';
import { Search, Download, ShieldCheck, UserCheck, CreditCard, Activity, RefreshCw } from 'lucide-react';
import EmptyState from '../shared/EmptyState';
import type { AuditLogEntry } from '../../../lib/db';

export default function AuditLogsTab() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/admin/logs');
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch audit logs.');
      }
      setLogs(data.logs || []);
    } catch (err: any) {
      setError(err.message || 'Error loading audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesCategory = categoryFilter === 'all' || log.category === categoryFilter;
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      log.actor.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      (log.ip && log.ip.includes(q));
    return matchesCategory && matchesSearch;
  });

  const exportCSV = () => {
    if (filteredLogs.length === 0) return;
    const headers = ['ID', 'Timestamp', 'Category', 'Action', 'Actor', 'Details', 'IP Address'];
    const rows = filteredLogs.map((l) => [
      l.id,
      new Date(l.timestamp).toLocaleString(),
      l.category,
      l.action,
      `"${l.actor.replace(/"/g, '""')}"`,
      `"${l.details.replace(/"/g, '""')}"`,
      l.ip || '—',
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `faces_2026_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Metrics
  const totalLogsCount = logs.length;
  const authCount = logs.filter((l) => l.category === 'auth').length;
  const adminCount = logs.filter((l) => l.category === 'admin').length;
  const paymentCount = logs.filter((l) => l.category === 'payment').length;

  return (
    <div className="space-y-6">
      {/* Stats Header Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl border border-white/10 bg-[#0a0b10] flex items-center gap-3 shadow-md">
          <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Logs</div>
            <div className="text-lg font-black text-white font-mono">{totalLogsCount}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-white/10 bg-[#0a0b10] flex items-center gap-3 shadow-md">
          <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Auth Events</div>
            <div className="text-lg font-black text-emerald-400 font-mono">{authCount}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-white/10 bg-[#0a0b10] flex items-center gap-3 shadow-md">
          <div className="p-2.5 rounded-lg bg-purple-500/15 text-purple-400 border border-purple-500/30">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Admin Actions</div>
            <div className="text-lg font-black text-purple-400 font-mono">{adminCount}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-white/10 bg-[#0a0b10] flex items-center gap-3 shadow-md">
          <div className="p-2.5 rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Payments Recorded</div>
            <div className="text-lg font-black text-cyan-400 font-mono">{paymentCount}</div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'auth', 'admin', 'payment', 'event'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-amber-500 text-black font-black shadow-md'
                  : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white border border-white/10'
              }`}
            >
              {cat === 'all' ? 'All Activity' : cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter logs by actor, IP, details..."
              className="w-full rounded-lg border border-white/[0.08] bg-[#0a0b10] py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-[#E99C05]/60 focus:outline-none"
            />
          </div>

          <button
            onClick={fetchLogs}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
            title="Refresh Logs"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={exportCSV}
            disabled={filteredLogs.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 px-3 py-2 text-xs font-black uppercase tracking-wider text-black shadow-md transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-bold">
          ⚠️ {error}
        </div>
      )}

      {/* Logs Table */}
      {loading ? (
        <div className="py-12 text-center text-zinc-500 text-xs font-mono animate-pulse">
          Loading system audit logs...
        </div>
      ) : filteredLogs.length === 0 ? (
        <EmptyState
          icon={<Activity className="h-5 w-5" />}
          title="No audit logs match criteria"
          description="Try broadening search terms or switching category filters."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#07080c]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Actor / User</th>
                <th className="px-4 py-3 font-semibold">Activity Details</th>
                <th className="px-4 py-3 font-semibold">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filteredLogs.map((log) => {
                let badgeStyle = 'bg-zinc-800 text-zinc-300 border-zinc-700';
                if (log.category === 'auth') badgeStyle = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
                if (log.category === 'admin') badgeStyle = 'bg-purple-500/15 text-purple-300 border-purple-500/40';
                if (log.category === 'payment') badgeStyle = 'bg-amber-500/15 text-amber-300 border-amber-500/40';
                if (log.action === 'admin_password_reset' || log.action === 'event_deleted')
                  badgeStyle = 'bg-rose-500/15 text-rose-300 border-rose-500/40';

                return (
                  <tr key={log.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black uppercase tracking-wider ${badgeStyle}`}>
                        {log.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] font-bold text-white">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 font-bold text-amber-300 max-w-[180px] truncate">
                      {log.actor}
                    </td>
                    <td className="px-4 py-3 text-zinc-300 font-medium">
                      {log.details}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-zinc-500">
                      {log.ip || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
