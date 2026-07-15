'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { toast } from '@/components/ui/Toast';
import { type Skill, type Gig } from '@/types';

export default function PostGigPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');

  const [skills, setSkills] = useState<Skill[]>([]);
  const [form, setForm] = useState({ title: '', description: '', budget: '', skill_id: '', deadline: '', location_type: 'Remote' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api<{ skills: Skill[] }>('/skills').then(d => setSkills(d.skills || [])).catch(() => {});
    if (editId) {
      api<{ success: boolean; gig: Gig }>(`/gigs/${editId}`).then(d => {
        const g = d.gig;
        setForm({ title: g.title, description: g.description || '', budget: String(g.budget), skill_id: String(g.skill_id), deadline: g.deadline || '', location_type: g.location_type || 'Remote' });
      }).catch(() => {});
    }
  }, [editId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.budget || !form.skill_id) { setError('Title, budget and skill are required.'); return; }
    setError('');
    setLoading(true);
    try {
      if (editId) {
        await api(`/gigs/${editId}/edit`, { method: 'PATCH', body: { ...form, budget: Number(form.budget), skill_id: Number(form.skill_id) } });
        toast('Gig updated ✅');
      } else {
        await api('/gigs', { method: 'POST', body: { ...form, budget: Number(form.budget), skill_id: Number(form.skill_id) } });
        toast('Gig posted! 🎉');
        setForm({ title: '', description: '', budget: '', skill_id: '', deadline: '', location_type: 'Remote' });
      }
      router.push('/gigs/manage');
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed'); }
    finally { setLoading(false); }
  };

  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="page-in max-w-lg">
      <h1 className="font-display font-extrabold text-2xl mb-6">{editId ? 'Edit Gig' : 'Post a New Gig'}</h1>
      <div className="bg-card border border-border rounded-xl p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormField label="Gig Title *">
            <input value={form.title} onChange={f('title')} placeholder="e.g. Design poster for Cognizance Fest" className={inputCls} required />
          </FormField>
          <FormField label="Description">
            <textarea value={form.description} onChange={f('description')} rows={4} placeholder="Describe the work in detail…" className={`${inputCls} resize-none`} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Skill Required *">
              <select value={form.skill_id} onChange={f('skill_id')} className={inputCls} required>
                <option value="">Select skill</option>
                {skills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormField>
            <FormField label="Budget (₹) *">
              <input type="number" value={form.budget} onChange={f('budget')} min="1" placeholder="e.g. 1000" className={inputCls} required />
            </FormField>
            <FormField label="Deadline">
              <input type="date" value={form.deadline} onChange={f('deadline')} className={inputCls} />
            </FormField>
            <FormField label="Location">
              <select value={form.location_type} onChange={f('location_type')} className={inputCls}>
                <option value="Remote">Remote</option>
                <option value="On-Campus">On-Campus</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </FormField>
          </div>
          {error && <p className="text-red text-xs font-mono">{error}</p>}
          <Button type="submit" loading={loading} className="w-full">{editId ? 'Update Gig' : 'Post Gig →'}</Button>
        </form>
      </div>
    </div>
  );
}

const inputCls = 'w-full bg-surface border border-border rounded-sm px-3 py-2 text-sm text-text placeholder:text-muted focus:border-amber focus:outline-none transition-colors';

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block font-mono text-xs text-muted uppercase tracking-wide mb-1.5">{label}</label>
      {children}
    </div>
  );
}
