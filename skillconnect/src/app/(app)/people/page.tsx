'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SkillBar } from '@/components/ui/SkillBar';
import { type Profile, type UserSkill } from '@/types';

export default function PeoplePage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Profile | null>(null);
  const [selectedSkills, setSelectedSkills] = useState<UserSkill[]>([]);

  useEffect(() => {
    api<{ profiles: Profile[] }>('/profile/people').then(d => setProfiles(d.profiles || [])).catch(() => {});
  }, []);

  const filtered = profiles.filter(p =>
    !search ||
    (p.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.profession || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.branch || '').toLowerCase().includes(search.toLowerCase())
  );

  const openProfile = async (p: Profile) => {
    setSelected(p);
    try {
      const data = await api<{ skills: UserSkill[] }>(`/skills/user/${p.user_id}`);
      setSelectedSkills(data.skills || []);
    } catch { setSelectedSkills([]); }
  };

  return (
    <div className="page-in max-w-5xl">
      <h1 className="font-display font-extrabold text-2xl mb-6">People</h1>
      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search people, skills, profession…"
        className="bg-card border border-border rounded-sm px-3 py-2 text-sm text-text placeholder:text-muted focus:border-amber focus:outline-none w-full mb-6" />

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted font-mono">
          <div className="text-4xl mb-3">👥</div><p>No people found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p, i) => (
            <div key={p.id} className="bg-card border border-border rounded-xl p-5 hover:border-border-h transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center gap-3 mb-3">
                <Avatar name={p.full_name} index={i} />
                <div>
                  <div className="font-display font-semibold text-sm">{p.full_name || '-'}</div>
                  <div className="font-mono text-xs text-muted">{p.profession || p.branch || 'Member'}</div>
                </div>
              </div>
              {p.bio && <p className="text-text2 text-xs leading-relaxed mb-3 line-clamp-2">{p.bio}</p>}
              <Button size="sm" variant="outline" className="w-full" onClick={() => openProfile(p)}>View Profile</Button>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.full_name || 'Profile'} width="max-w-lg">
        {selected && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <Avatar name={selected.full_name} index={0} size="lg" />
              <div>
                <div className="font-display font-bold">{selected.full_name}</div>
                <div className="font-mono text-xs text-muted">{selected.profession || selected.branch || 'Member'}</div>
                {selected.location && <div className="font-mono text-xs text-muted">{selected.location}</div>}
              </div>
            </div>
            {selected.bio && <p className="text-text2 text-sm leading-relaxed">{selected.bio}</p>}
            {selectedSkills.length > 0 && (
              <div>
                <div className="font-mono text-xs text-muted uppercase tracking-wide mb-2">Skills</div>
                <div className="flex flex-col gap-2">
                  {selectedSkills.map(s => (
                    <div key={s.id}>
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="font-body">{s.skills.name}</span>
                        <span className="font-mono text-muted">{s.level}</span>
                      </div>
                      <SkillBar level={s.level} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-2 flex-wrap">
              {selected.github_url && <a href={selected.github_url} target="_blank" rel="noopener noreferrer"><Button size="sm" variant="ghost">GitHub</Button></a>}
              {selected.linkedin_url && <a href={selected.linkedin_url} target="_blank" rel="noopener noreferrer"><Button size="sm" variant="ghost">LinkedIn</Button></a>}
              {selected.resume_url && <a href={selected.resume_url} target="_blank" rel="noopener noreferrer"><Button size="sm" variant="ghost">📄 Resume</Button></a>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
