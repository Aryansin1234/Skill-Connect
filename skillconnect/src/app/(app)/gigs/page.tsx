'use client';

import { useState, useEffect } from 'react';
import { useGigs } from '@/hooks/useGigs';
import { GigCard } from '@/components/gigs/GigCard';
import { ApplyModal } from '@/components/gigs/ApplyModal';
import { api } from '@/lib/api';
import { type Gig, type Skill } from '@/types';

export default function GigsPage() {
  const { gigs, loading, reload } = useGigs();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [applyGig, setApplyGig] = useState<Gig | null>(null);
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [locFilter, setLocFilter] = useState('');

  useEffect(() => {
    api<{ skills: Skill[] }>('/skills').then(d => setSkills(d.skills || [])).catch(() => {});
  }, []);

  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;

  const filtered = gigs.filter(g => {
    if (g.created_by === userId) return false;
    if (g.status !== 'open') return false;
    if (search && !g.title.toLowerCase().includes(search.toLowerCase()) && !(g.description || '').toLowerCase().includes(search.toLowerCase())) return false;
    if (skillFilter && String(g.skill_id) !== skillFilter) return false;
    if (locFilter && g.location_type !== locFilter) return false;
    return true;
  });

  const saveGig = async (gig: Gig) => {
    try {
      await api('/saved/gigs', { method: 'POST', body: { gig_id: gig.id } });
    } catch { /* already saved */ }
  };

  return (
    <div className="page-in max-w-5xl">
      <h1 className="font-display font-extrabold text-2xl mb-6">Gig Board</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search gigs…"
          className="bg-card border border-border rounded-sm px-3 py-2 text-sm text-text placeholder:text-muted focus:border-amber focus:outline-none flex-1 min-w-48" />
        <select value={skillFilter} onChange={e => setSkillFilter(e.target.value)}
          className="bg-card border border-border rounded-sm px-3 py-2 text-sm text-text focus:border-amber focus:outline-none">
          <option value="">All Skills</option>
          {skills.map(s => <option key={s.id} value={String(s.id)}>{s.name}</option>)}
        </select>
        <select value={locFilter} onChange={e => setLocFilter(e.target.value)}
          className="bg-card border border-border rounded-sm px-3 py-2 text-sm text-text focus:border-amber focus:outline-none">
          <option value="">All Locations</option>
          <option value="Remote">Remote</option>
          <option value="On-Campus">On-Campus</option>
          <option value="Hybrid">Hybrid</option>
        </select>
      </div>

      {loading ? (
        <div className="text-muted font-mono text-sm">Loading gigs…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted font-mono">
          <div className="text-4xl mb-3">🔍</div>
          <p>No gigs found matching your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(g => (
            <GigCard key={g.id} gig={g} onApply={setApplyGig} onSave={saveGig} showActions="apply" />
          ))}
        </div>
      )}

      <ApplyModal gig={applyGig} open={!!applyGig} onClose={() => setApplyGig(null)} onSuccess={reload} />
    </div>
  );
}
