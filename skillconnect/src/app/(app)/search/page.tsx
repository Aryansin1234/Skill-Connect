'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { GigCard } from '@/components/gigs/GigCard';
import { Avatar } from '@/components/ui/Avatar';
import { ApplyModal } from '@/components/gigs/ApplyModal';
import { type Gig, type Profile } from '@/types';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';
  const router = useRouter();
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [input, setInput] = useState(q);
  const [applyGig, setApplyGig] = useState<Gig | null>(null);

  useEffect(() => {
    if (!q) return;
    Promise.all([
      api<{ gigs: Gig[] }>(`/search/gigs?q=${encodeURIComponent(q)}`),
      api<{ users: Profile[] }>(`/search/users?q=${encodeURIComponent(q)}`),
    ]).then(([g, u]) => { setGigs(g.gigs || []); setUsers(u.users || []); }).catch(() => {});
  }, [q]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) router.push(`/search?q=${encodeURIComponent(input.trim())}`);
  };

  return (
    <div className="page-in max-w-5xl">
      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input value={input} onChange={e => setInput(e.target.value)}
          placeholder="Search gigs, people, skills…"
          className="flex-1 bg-card border border-border rounded-sm px-4 py-2.5 text-text placeholder:text-muted focus:border-amber focus:outline-none transition-colors" />
        <button type="submit" className="bg-amber text-black font-display font-bold px-4 py-2 rounded-sm hover:opacity-90 transition-opacity">Search</button>
      </form>

      {q && (
        <p className="font-mono text-xs text-muted mb-6">Results for &ldquo;{q}&rdquo; — {gigs.length + users.length} found</p>
      )}

      {gigs.length > 0 && (
        <div className="mb-8">
          <h2 className="font-display font-semibold mb-4">Gigs ({gigs.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gigs.map(g => <GigCard key={g.id} gig={g} onApply={setApplyGig} />)}
          </div>
        </div>
      )}

      {users.length > 0 && (
        <div>
          <h2 className="font-display font-semibold mb-4">People ({users.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u, i) => (
              <div key={u.id} className="bg-card border border-border rounded-xl p-5 flex items-center gap-3">
                <Avatar name={u.full_name} index={i} />
                <div>
                  <div className="font-display font-semibold text-sm">{u.full_name}</div>
                  <div className="font-mono text-xs text-muted">{u.profession || u.branch || 'Member'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {q && gigs.length === 0 && users.length === 0 && (
        <div className="text-center py-16 text-muted font-mono">
          <div className="text-4xl mb-3">🔍</div>
          <p>No results found for &ldquo;{q}&rdquo;</p>
        </div>
      )}

      <ApplyModal gig={applyGig} open={!!applyGig} onClose={() => setApplyGig(null)} />
    </div>
  );
}
