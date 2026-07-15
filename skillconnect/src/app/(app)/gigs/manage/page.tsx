'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMyGigs } from '@/hooks/useGigs';
import { GigCard } from '@/components/gigs/GigCard';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { toast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { type Gig, type Application } from '@/types';
import { formatCurrency } from '@/lib/utils';

export default function ManageGigsPage() {
  const { gigs, loading, reload } = useMyGigs();
  const router = useRouter();
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [applicantsGig, setApplicantsGig] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const activeGigs = gigs.filter(g => g.status !== 'completed');
  const completedGigs = gigs.filter(g => g.status === 'completed');

  const handleViewApplicants = async (gigId: string) => {
    try {
      const data = await api<{ success: boolean; applicants: Application[] }>(`/applications/gig/${gigId}`);
      setApplicants(data.applicants || []);
      setApplicantsGig(gigId);
      setModalOpen(true);
    } catch { toast('Failed to load applicants', 'error'); }
  };

  const handleDelete = async (gigId: string) => {
    if (!confirm('Delete this gig?')) return;
    try {
      await api(`/gigs/${gigId}`, { method: 'DELETE' });
      toast('Gig deleted');
      reload();
    } catch (err) { toast(err instanceof Error ? err.message : 'Failed', 'error'); }
  };

  const handleComplete = async (gigId: string) => {
    try {
      await api(`/gigs/${gigId}/complete`, { method: 'PATCH' });
      toast('Gig marked complete ✅');
      reload();
    } catch (err) { toast(err instanceof Error ? err.message : 'Failed', 'error'); }
  };

  const handleAccept = async (appId: string) => {
    try {
      await api(`/applications/${appId}/accept`, { method: 'PATCH' });
      toast('Application accepted ✅');
      setModalOpen(false);
      reload();
    } catch (err) { toast(err instanceof Error ? err.message : 'Failed', 'error'); }
  };

  const handleReject = async (appId: string) => {
    try {
      await api(`/applications/${appId}/reject`, { method: 'PATCH' });
      toast('Application rejected');
      const data = await api<{ success: boolean; applicants: Application[] }>(`/applications/gig/${applicantsGig}`);
      setApplicants(data.applicants || []);
    } catch (err) { toast(err instanceof Error ? err.message : 'Failed', 'error'); }
  };

  if (loading) return <div className="text-muted font-mono text-sm page-in">Loading…</div>;

  return (
    <div className="page-in max-w-4xl">
      <h1 className="font-display font-extrabold text-2xl mb-6">Manage My Gigs</h1>

      <h2 className="font-display font-semibold mb-3">Active Gigs</h2>
      {activeGigs.length === 0 ? (
        <p className="text-muted font-mono text-sm mb-8">No active gigs. <a href="/gigs/post" className="text-amber hover:underline">Post one →</a></p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {activeGigs.map(g => (
            <GigCard key={g.id} gig={g} showActions="manage"
              onEdit={(gig: Gig) => router.push(`/gigs/post?edit=${gig.id}`)}
              onDelete={handleDelete}
              onComplete={handleComplete}
              onViewApplicants={handleViewApplicants}
            />
          ))}
        </div>
      )}

      <h2 className="font-display font-semibold mb-3">Completed Gigs</h2>
      {completedGigs.length === 0 ? (
        <p className="text-muted font-mono text-sm">No completed gigs yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {completedGigs.map(g => <GigCard key={g.id} gig={g} showActions="manage" />)}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Applicants" width="max-w-2xl">
        {applicants.length === 0 ? (
          <p className="text-muted font-mono text-sm text-center py-8">No applicants yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {applicants.map(app => (
              <div key={app.id} className="bg-surface border border-border rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display font-semibold text-sm">{app.profile?.full_name || app.applicant_id}</div>
                    {app.profile?.profession && <div className="font-mono text-xs text-muted">{app.profile.profession}</div>}
                    {app.proposal && <p className="text-text2 text-xs mt-2 leading-relaxed">{app.proposal}</p>}
                    <div className="font-mono font-semibold text-amber text-sm mt-2">{formatCurrency(app.bid_amount || 0)}</div>
                  </div>
                  <Badge variant={app.status} />
                </div>
                {app.status === 'pending' && (
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" variant="success" onClick={() => handleAccept(app.id)}>Accept</Button>
                    <Button size="sm" variant="danger" onClick={() => handleReject(app.id)}>Reject</Button>
                    {app.profile?.resume_url && (
                      <a href={app.profile.resume_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="ghost">📄 Resume</Button>
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
