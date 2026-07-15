'use client';

import { useState } from 'react';
import { useProfile } from '@/hooks/useProfile';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SkillBar } from '@/components/ui/SkillBar';
import { toast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { stars, formatCurrency } from '@/lib/utils';
import { type Application, type AppStatus } from '@/types';
import { useEffect } from 'react';

type Tab = 'applications' | 'skills' | 'edit' | 'reviews';

export default function ProfilePage() {
  const { profile, skills, reviews, avgRating, loading, reload } = useProfile();
  const [tab, setTab] = useState<Tab>('applications');
  const [applications, setApplications] = useState<Application[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ full_name: '', username: '', profession: '', location: '', company: '', experience: '', github_url: '', linkedin_url: '', website_url: '', bio: '' });
  const [customSkill, setCustomSkill] = useState('');
  const [skillId, setSkillId] = useState('');
  const [skillLevel, setSkillLevel] = useState('Beginner');
  const [allSkills, setAllSkills] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    api<{ applications: Application[] }>('/applications/my').then(d => setApplications(d.applications || [])).catch(() => {});
    api<{ skills: { id: number; name: string }[] }>('/skills').then(d => setAllSkills(d.skills || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (profile) setForm({ full_name: profile.full_name || '', username: profile.username || '', profession: profile.profession || '', location: profile.location || '', company: profile.company || '', experience: profile.experience || '', github_url: profile.github_url || '', linkedin_url: profile.linkedin_url || '', website_url: profile.website_url || '', bio: profile.bio || '' });
  }, [profile]);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const endpoint = profile ? '/profile/update' : '/profile/create';
      const method = profile ? 'PUT' : 'POST';
      await api(endpoint, { method, body: form });
      toast('Profile saved ✅');
      reload();
    } catch (err) { toast(err instanceof Error ? err.message : 'Failed', 'error'); }
    finally { setSaving(false); }
  };

  const addSkill = async () => {
    try {
      await api('/skills/add', { method: 'POST', body: { skill_id: skillId ? Number(skillId) : undefined, custom_skill: customSkill || undefined, level: skillLevel } });
      toast('Skill added ✅');
      setCustomSkill(''); setSkillId('');
      reload();
    } catch (err) { toast(err instanceof Error ? err.message : 'Failed', 'error'); }
  };

  const removeSkill = async (id: string) => {
    try {
      await api(`/skills/${id}`, { method: 'DELETE' });
      toast('Skill removed');
      reload();
    } catch { toast('Failed', 'error'); }
  };

  const uploadResume = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData(); fd.append('file', file);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/upload/resume`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
      const data = await res.json();
      if (data.success) { toast('Resume uploaded ✅'); reload(); }
      else toast(data.message, 'error');
    } catch { toast('Upload failed', 'error'); }
    finally { setUploading(false); }
  };

  if (loading) return <div className="text-muted font-mono text-sm page-in">Loading…</div>;

  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="page-in max-w-3xl">
      {/* Hero */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber to-amber2" />
        <div className="flex items-start gap-5">
          <Avatar name={profile?.full_name} index={0} size="xl" />
          <div className="flex-1">
            <div className="font-display font-extrabold text-xl">{profile?.full_name || 'No Profile Yet'}</div>
            <div className="font-mono text-sm text-muted">{profile?.profession || profile?.branch || '—'}</div>
            {profile?.bio && <p className="text-text2 text-sm mt-2 leading-relaxed max-w-md">{profile.bio}</p>}
            <div className="flex items-center gap-1 mt-2">
              <span className="text-amber text-sm">{stars(avgRating)}</span>
              <span className="font-mono text-xs text-muted">{avgRating}/5.0</span>
            </div>
            {profile?.profile_strength !== undefined && (
              <div className="mt-3 max-w-xs">
                <div className="flex justify-between mb-1">
                  <span className="font-mono text-xs text-muted">Profile Strength</span>
                  <span className="font-mono text-xs text-amber">{profile.profile_strength}%</span>
                </div>
                <div className="h-1.5 bg-border rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-amber to-green rounded-full transition-all" style={{ width: `${profile.profile_strength}%` }} />
                </div>
              </div>
            )}
            <div className="flex gap-6 mt-4">
              {[['Gigs Done', applications.filter(a => a.status === 'accepted').length], ['Applications', applications.length]].map(([l, v]) => (
                <div key={String(l)}>
                  <div className="font-display font-bold text-xl">{v}</div>
                  <div className="font-mono text-xs text-muted">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border mb-6 gap-1 overflow-x-auto">
        {(['applications','skills','edit','reviews'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 font-display text-sm font-semibold capitalize whitespace-nowrap border-b-2 -mb-px transition-colors ${tab === t ? 'text-amber border-amber' : 'text-muted border-transparent hover:text-text'}`}>
            {t === 'edit' ? 'Edit Profile' : t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'applications' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border text-left font-mono text-xs text-muted">{['Gig','Bid','Applied','Status'].map(h => <th key={h} className="pb-2 pr-4 font-normal">{h}</th>)}</tr></thead>
            <tbody>
              {applications.length === 0 ? (
                <tr><td colSpan={4} className="py-8 text-center text-muted font-mono text-xs">No applications yet.</td></tr>
              ) : applications.map(a => (
                <tr key={a.id} className="border-b border-border/50">
                  <td className="py-3 pr-4 font-body">{a.gig_id}</td>
                  <td className="py-3 pr-4 font-mono text-amber">{formatCurrency(a.bid_amount || 0)}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-muted">{new Date(a.applied_at).toLocaleDateString()}</td>
                  <td className="py-3"><Badge variant={a.status as AppStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'skills' && (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {skills.map(s => (
              <div key={s.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
                <div className="flex-1">
                  <div className="font-body text-sm font-medium">{s.skills.name}</div>
                  <SkillBar level={s.level} />
                  <div className="font-mono text-xs text-muted mt-1">{s.level}</div>
                </div>
                <button onClick={() => removeSkill(s.id)} className="text-muted hover:text-red transition-colors ml-3 text-xs font-mono">✕</button>
              </div>
            ))}
          </div>
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="font-display font-semibold mb-4">Add a Skill</div>
            <div className="flex flex-col gap-3">
              <select value={skillId} onChange={e => setSkillId(e.target.value)} className={inputCls}>
                <option value="">Choose from list</option>
                {allSkills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input value={customSkill} onChange={e => setCustomSkill(e.target.value)} placeholder="Or type a custom skill" className={inputCls} />
              <select value={skillLevel} onChange={e => setSkillLevel(e.target.value)} className={inputCls}>
                {['Beginner','Intermediate','Advanced','Expert'].map(l => <option key={l}>{l}</option>)}
              </select>
              <Button onClick={addSkill}>Add Skill</Button>
            </div>
            <div className="mt-5 pt-4 border-t border-border">
              <div className="font-display font-semibold mb-3">Upload Resume (PDF)</div>
              <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-transparent border border-border rounded-sm text-text2 hover:border-amber hover:text-amber text-xs font-body transition-all">
                <span>{uploading ? 'Uploading…' : '📎 Choose PDF'}</span>
                <input type="file" accept=".pdf" className="hidden" onChange={uploadResume} disabled={uploading} />
              </label>
              {profile?.resume_url && <a href={profile.resume_url} target="_blank" rel="noopener noreferrer" className="ml-3 font-mono text-xs text-amber hover:underline">View current resume</a>}
            </div>
          </div>
        </div>
      )}

      {tab === 'edit' && (
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {([['Full Name *','full_name','text'],['Username *','username','text'],['Profession *','profession','text'],['Location *','location','text'],['Company','company','text'],['Experience *','experience','text'],['GitHub URL *','github_url','url'],['LinkedIn URL *','linkedin_url','url'],['Website','website_url','url']] as const).map(([label, key, type]) => (
              <div key={key}>
                <label className="block font-mono text-xs text-muted uppercase tracking-wide mb-1.5">{label}</label>
                <input type={type} value={form[key as keyof typeof form]} onChange={f(key as keyof typeof form)} className={inputCls} />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="block font-mono text-xs text-muted uppercase tracking-wide mb-1.5">Bio *</label>
              <textarea value={form.bio} onChange={f('bio')} rows={4} className={`${inputCls} resize-none`} />
            </div>
          </div>
          <Button onClick={saveProfile} loading={saving} className="mt-5">Save Profile</Button>
        </div>
      )}

      {tab === 'reviews' && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-amber text-2xl">{stars(avgRating)}</span>
            <span className="font-mono text-sm">{avgRating}/5.0 · {reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
          </div>
          {reviews.length === 0 ? <p className="text-muted font-mono text-sm">No reviews yet.</p> : (
            <div className="flex flex-col gap-3">
              {reviews.map(r => (
                <div key={r.id} className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display font-semibold text-sm">{r.profiles?.full_name || 'Anonymous'}</span>
                    <span className="text-amber text-sm">{stars(r.rating)}</span>
                  </div>
                  {r.comment && <p className="text-text2 text-sm leading-relaxed">{r.comment}</p>}
                  <div className="font-mono text-xs text-muted mt-2">{new Date(r.created_at).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const inputCls = 'w-full bg-surface border border-border rounded-sm px-3 py-2 text-sm text-text placeholder:text-muted focus:border-amber focus:outline-none transition-colors';
