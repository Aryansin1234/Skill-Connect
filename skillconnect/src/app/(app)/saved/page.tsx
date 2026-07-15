'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { GigCard } from '@/components/gigs/GigCard';
import { ApplyModal } from '@/components/gigs/ApplyModal';
import { toast } from '@/components/ui/Toast';
import { type SavedGig, type Gig } from '@/types';

export default function SavedPage() {
  const [saved, setSaved] = useState<SavedGig[]>([]);
  const [applyGig, setApplyGig] = useState<Gig | null>(null);

  const load = async () => {
    try {
      const data = await api<{ savedGigs: SavedGig[] }>('/saved/gigs');
      setSaved(data.savedGigs || []);
    } catch { /* ignore */ }
  };

  useEffect(() => { load(); }, []);

  const remove = async (savedId: string) => {
    try {
      await api(`/saved/gigs/${savedId}`, { method: 'DELETE' });
      toast('Removed from saved');
      load();
    } catch { toast('Failed', 'error'); }
  };

  return (
    <div className="page-in max-w-5xl">
      <h1 className="font-display font-extrabold text-2xl mb-6">Saved Gigs</h1>
      {saved.length === 0 ? (
        <div className="text-center py-16 text-muted font-mono">
          <div className="text-4xl mb-3">❤️</div>
          <p>No saved gigs yet. Browse gigs and save ones you like.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {saved.map(s => (
            <GigCard key={s.id} gig={s.gigs} showActions="saved"
              onApply={setApplyGig}
              onRemove={() => remove(s.id)}
            />
          ))}
        </div>
      )}
      <ApplyModal gig={applyGig} open={!!applyGig} onClose={() => setApplyGig(null)} onSuccess={load} />
    </div>
  );
}
