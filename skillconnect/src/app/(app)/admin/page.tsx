'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { toast } from '@/components/ui/Toast';
import { formatCurrency } from '@/lib/utils';
import { type AdminStats, type Application, type AppStatus, type GigStatus } from '@/types';

type Tab = 'apps' | 'assign' | 'pay' | 'reports';

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('apps');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTab = async (t: Tab) => {
    setLoading(true);
    try {
      if (t === 'apps') {
        const d = await api<{ applications: any[] }>('/admin/applications');
        setApplications(d.applications || []);
      } else if (t === 'assign') {
        const d = await api<{ assignments: any[] }>('/admin/assignments');
        setAssignments(d.assignments || []);
      } else if (t === 'pay') {
        const d = await api<{ payments: any[] }>('/admin/payments');
        setPayments(d.payments || []);
      } else {
        const d = await api<{ stats: AdminStats }>('/admin/stats');
        setStats(d.stats);
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Access denied — admin role required', 'error');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadTab('apps'); }, []);

  const switchTab = (t: Tab) => { setTab(t); loadTab(t); };

  const accept = async (id: string) => {
    try { await api(`/applications/${id}/accept`, { method: 'PATCH' }); toast('Accepted ✅'); loadTab('apps'); }
    catch (err) { toast(err instanceof Error ? err.message : 'Failed', 'error'); }
  };

  const reject = async (id: string) => {
    try { await api(`/applications/${id}/reject`, { method: 'PATCH' }); toast('Rejected'); loadTab('apps'); }
    catch (err) { toast(err instanceof Error ? err.message : 'Failed', 'error'); }
  };

  const complete = async (id: string) => {
    try { await api(`/gigs/${id}/complete`, { method: 'PATCH' }); toast('Gig completed 💸'); loadTab('assign'); }
    catch (err) { toast(err instanceof Error ? err.message : 'Failed', 'error'); }
  };

  const thCls = 'text-left font-mono text-xs text-muted font-normal pb-2 pr-4';
  const tdCls = 'py-3 pr-4 text-sm';

  return (
    <div className="page-in max-w-5xl">
      <h1 className="font-display font-extrabold text-2xl mb-6">Admin Panel</h1>

      <div className="flex border-b border-border mb-6 gap-1">
        {([['apps','Applications'],['assign','Assignments'],['pay','Payments'],['reports','Reports']] as [Tab, string][]).map(([t, l]) => (
          <button key={t} onClick={() => switchTab(t)}
            className={`px-4 py-2.5 font-display text-sm font-semibold border-b-2 -mb-px transition-colors ${tab === t ? 'text-amber border-amber' : 'text-muted border-transparent hover:text-text'}`}>
            {l}
          </button>
        ))}
      </div>

      {loading && <div className="text-muted font-mono text-sm">Loading…</div>}

      {!loading && tab === 'apps' && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-border">{['Gig','Applicant','Bid','Date','Status','Action'].map(h => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
            <tbody>
              {applications.length === 0 ? <tr><td colSpan={6} className="py-8 text-center text-muted font-mono text-xs">No applications.</td></tr> :
                applications.map((a: any) => (
                  <tr key={a.id} className="border-b border-border/50">
                    <td className={tdCls}>{a.gig_title}</td>
                    <td className={tdCls}>{a.applicant_name}</td>
                    <td className={`${tdCls} font-mono text-amber`}>{formatCurrency(a.bid_amount || 0)}</td>
                    <td className={`${tdCls} font-mono text-xs text-muted`}>{a.applied_at ? new Date(a.applied_at).toLocaleDateString() : '—'}</td>
                    <td className={tdCls}><Badge variant={a.status as AppStatus} /></td>
                    <td className={tdCls}>
                      {a.status === 'pending' && (
                        <div className="flex gap-1.5">
                          <Button size="sm" variant="success" onClick={() => accept(a.id)}>Accept</Button>
                          <Button size="sm" variant="danger" onClick={() => reject(a.id)}>Reject</Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === 'assign' && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-border">{['Gig','Assigned To','Date','Status','Action'].map(h => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
            <tbody>
              {assignments.length === 0 ? <tr><td colSpan={5} className="py-8 text-center text-muted font-mono text-xs">No assignments.</td></tr> :
                assignments.map((a: any) => (
                  <tr key={a.id} className="border-b border-border/50">
                    <td className={tdCls}>{a.title}</td>
                    <td className={tdCls}>{a.assignee_name}</td>
                    <td className={`${tdCls} font-mono text-xs text-muted`}>{new Date(a.created_at).toLocaleDateString()}</td>
                    <td className={tdCls}><Badge variant={a.status as GigStatus} /></td>
                    <td className={tdCls}>{a.status === 'in_progress' && <Button size="sm" variant="success" onClick={() => complete(a.id)}>Mark Done</Button>}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === 'pay' && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-border">{['Gig','Worker','Amount','Status'].map(h => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
            <tbody>
              {payments.length === 0 ? <tr><td colSpan={4} className="py-8 text-center text-muted font-mono text-xs">No payments.</td></tr> :
                payments.map((p: any, i: number) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className={tdCls}>{p.gig_title}</td>
                    <td className={tdCls}>{p.worker_name}</td>
                    <td className={`${tdCls} font-mono text-amber`}>{formatCurrency(p.amount)}</td>
                    <td className={tdCls}><Badge variant="paid" /></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === 'reports' && stats && (
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
            {[
              [formatCurrency(stats.totalPayout), 'Total Payout', 'paid to workers'],
              [stats.completedGigs, 'Completed Gigs', 'assignments done'],
              [stats.pendingApplications, 'Pending Apps', 'awaiting decision'],
              [stats.totalGigs, 'Total Gigs', 'all time'],
              [stats.topSkill, 'Top Skill', 'most applications'],
              [formatCurrency(stats.avgBudget), 'Avg Budget', 'across all gigs'],
            ].map(([v, l, s]) => (
              <div key={String(l)} className="bg-card border border-border rounded-xl p-5">
                <div className="font-mono text-xs text-muted mb-1">{l}</div>
                <div className="font-display font-bold text-2xl text-text">{v}</div>
                <div className="font-mono text-xs text-muted mt-1">↑ {s}</div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[['Total Users', stats.totalUsers], ['Total Teams', stats.totalTeams], ['Internships', stats.totalInternships], ['Total Applications', stats.totalApplications]].map(([l, v]) => (
              <div key={String(l)} className="flex items-center justify-between px-4 py-3 bg-card border border-border rounded-xl">
                <span className="font-body text-sm text-text2">{l}</span>
                <span className="font-mono font-bold text-amber">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
