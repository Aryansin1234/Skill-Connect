'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { StatTile } from '@/components/ui/StatTile';
import { GigCard } from '@/components/gigs/GigCard';
import { ApplyModal } from '@/components/gigs/ApplyModal';
import { Avatar } from '@/components/ui/Avatar';
import { type Gig, type Profile, type DashboardStats } from '@/types';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [people, setPeople] = useState<Profile[]>([]);
  const [applyGig, setApplyGig] = useState<Gig | null>(null);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    Promise.all([
      api<{ success: boolean; dashboard: { stats: DashboardStats } }>('/dashboard'),
      api<{ success: boolean; gigs: Gig[] }>('/gigs'),
      api<{ success: boolean; profiles: Profile[] }>('/profile/people'),
    ]).then(([dash, gigsData, peopleData]) => {
      setStats(dash.dashboard.stats);
      setGigs((gigsData.gigs || []).filter(g => g.created_by !== userId && g.status === 'open').slice(0, 4));
      setPeople((peopleData.profiles || []).slice(0, 4));
    }).catch(console.error);
  }, []);

  const statItems = stats ? [
    { value: stats.totalSkills, label: 'Skills', sub: 'added' },
    { value: stats.totalPostedGigs, label: 'My Gigs', sub: 'created' },
    { value: stats.totalApplications, label: 'Applications', sub: 'sent' },
    { value: stats.completedGigs, label: 'Completed', sub: 'finished' },
    { value: stats.averageRating || 0, label: 'Rating', sub: 'average' },
  ] : [];

  return (
    <div className="page-in max-w-5xl">
      <div className="mb-8">
        <h1 className="font-display font-extrabold text-2xl mb-1">Skills meet, <span className="text-amber">opportunity.</span></h1>
        <p className="text-text2 text-sm">Find projects, gigs and opportunities based on your skills.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-10">
        {statItems.map(s => <StatTile key={s.label} value={s.value} label={s.label} sub={s.sub} />)}
      </div>

      {/* Two-col */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold">Open Gigs</h2>
            <a href="/gigs" className="font-mono text-xs text-amber hover:underline">View all →</a>
          </div>
          <div className="flex flex-col gap-3">
            {gigs.map(g => <GigCard key={g.id} gig={g} onApply={setApplyGig} onSave={() => {}} />)}
            {gigs.length === 0 && <p className="text-muted text-sm font-mono">No open gigs right now.</p>}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold">Featured People</h2>
            <a href="/people" className="font-mono text-xs text-amber hover:underline">View all →</a>
          </div>
          <div className="flex flex-col gap-3">
            {people.map((p, i) => (
              <div key={p.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
                <Avatar name={p.full_name} index={i} />
                <div>
                  <div className="font-display font-semibold text-sm">{p.full_name}</div>
                  <div className="font-mono text-xs text-muted">{p.profession || p.branch || 'Member'}</div>
                </div>
              </div>
            ))}
            {people.length === 0 && <p className="text-muted text-sm font-mono">No members yet.</p>}
          </div>
        </div>
      </div>

      <ApplyModal gig={applyGig} open={!!applyGig} onClose={() => setApplyGig(null)} />
    </div>
  );
}
