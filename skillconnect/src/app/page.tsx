'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Toast, toast } from '@/components/ui/Toast';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export default function LandingPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (localStorage.getItem('token')) router.replace('/dashboard');
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!data.success) { setError(data.message || 'Login failed'); return; }
      localStorage.setItem('token', data.session.access_token);
      localStorage.setItem('userId', data.user.id);
      localStorage.setItem('userEmail', data.user.email);
      router.push('/dashboard');
    } catch { setError('Network error — is the server running?'); }
    finally { setLoading(false); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (password !== confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!data.success) { setError(data.message || 'Registration failed'); return; }
      toast('Account created! You can now log in.');
      setTab('login');
      setPassword('');
      setConfirm('');
    } catch { setError('Network error'); }
    finally { setLoading(false); }
  };

  const scrollToAuth = (t: 'login' | 'register') => {
    setTab(t);
    setError('');
    document.getElementById('auth')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-bg text-text">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-10 h-16 bg-bg/85 backdrop-blur border-b border-border">
        <div className="flex items-center gap-3">
          <span className="font-display font-extrabold text-xl">Skill<span className="text-amber">Connect</span></span>
          <span className="font-mono text-xs text-muted hidden sm:block">Campus Gig Platform</span>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => scrollToAuth('login')}>Log In</Button>
          <Button size="sm" onClick={() => scrollToAuth('register')}>Sign Up Free</Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-8 pt-24 pb-16 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber/10 border border-amber/25 rounded-full font-mono text-xs text-amber mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-amber" />
            Now live · Open to all
          </div>
          <h1 className="font-display font-extrabold text-5xl leading-tight mb-5">
            Skills meet,<br /><span className="text-amber">opportunity.</span>
          </h1>
          <p className="text-text2 text-lg leading-relaxed mb-8 max-w-md">
            Find projects, gigs and internships based on your skills. Post work, apply, collaborate and build your reputation.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Button onClick={() => scrollToAuth('register')}>Get Started Free →</Button>
            <Button variant="ghost" onClick={() => scrollToAuth('login')}>Log In</Button>
          </div>
        </div>
        <div className="hidden lg:flex flex-col gap-3">
          {[
            { title: 'Build landing page for E-Summit', skill: 'Web Dev', budget: '₹1,500', status: 'Open', sc: 'text-green' },
            { title: 'Design poster for Cognizance Fest', skill: 'Graphic Design', budget: '₹800', status: 'Open', sc: 'text-green' },
            { title: 'Python script for data analysis', skill: 'Python', budget: '₹600', status: 'In Progress', sc: 'text-amber' },
          ].map(c => (
            <div key={c.title} className="bg-card border border-border rounded-xl p-4 hover:border-border-h transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between mb-2">
                <span className="font-display font-semibold text-sm">{c.title}</span>
                <span className={`font-mono text-xs ${c.sc}`}>{c.status}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-amber px-2 py-0.5 bg-amber/10 rounded">{c.skill}</span>
                <span className="font-mono font-semibold text-amber">{c.budget}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <div className="border-y border-border bg-surface">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4">
          {[['500+','Gigs Posted'],['1,200+','Users'],['₹8L+','Total Payouts'],['4.8★','Avg Rating']].map(([v,l]) => (
            <div key={l} className="py-7 text-center border-r border-border last:border-r-0">
              <div className="font-display font-extrabold text-3xl text-amber">{v}</div>
              <div className="font-mono text-xs text-muted mt-1">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-8 py-20">
        <div className="font-mono text-xs text-amber uppercase tracking-widest mb-4">What we offer</div>
        <h2 className="font-display font-extrabold text-3xl mb-10">Everything you need to find or post work</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            ['◈','Gig Board','Browse open gigs by skill, location and budget. Apply with a custom bid in seconds.'],
            ['💬','Real-time Chat','Message collaborators with live typing indicators and online presence.'],
            ['◎','Skill Profiles','Build a verified profile with skills, experience, resume and portfolio.'],
            ['⭐','Reviews & Trust','Every completed gig earns a review. Build your reputation over time.'],
            ['🤝','Teams','Create or join project teams. Collaborate on larger work.'],
            ['🎓','Internships','Find or post internship opportunities and apply directly.'],
          ].map(([icon, title, desc]) => (
            <div key={title} className="bg-card border border-border rounded-xl p-6 hover:border-amber transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="text-3xl mb-4">{icon}</div>
              <div className="font-display font-bold mb-2">{title}</div>
              <div className="text-text2 text-sm leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Auth */}
      <section id="auth" className="py-20 px-8">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="font-display font-extrabold text-3xl mb-4">
              Join <span className="text-amber">SkillConnect</span><br />today — it&apos;s free.
            </h2>
            <p className="text-text2 mb-6 leading-relaxed">Whether you want to post work or find it, SkillConnect gives you the tools to do it seamlessly.</p>
            {['No subscription required','Post your first gig in 2 minutes','Real-time notifications & messaging','Verified skill profiles with resume upload'].map(p => (
              <div key={p} className="flex items-center gap-2.5 text-text2 text-sm mb-3">
                <span className="text-green font-mono font-bold">✓</span>{p}
              </div>
            ))}
          </div>
          <div className="bg-card border border-border rounded-xl p-8 shadow-lg">
            <div className="flex border-b border-border mb-6">
              {(['login','register'] as const).map(t => (
                <button key={t} onClick={() => { setTab(t); setError(''); }}
                  className={`flex-1 pb-3 font-display font-semibold text-sm transition-colors border-b-2 -mb-px capitalize ${tab === t ? 'text-amber border-amber' : 'text-muted border-transparent'}`}>
                  {t === 'login' ? 'Log In' : 'Sign Up'}
                </button>
              ))}
            </div>
            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="Your password" />
                {error && <p className="text-red text-xs font-mono">{error}</p>}
                <Button type="submit" loading={loading} className="w-full mt-1">Log In →</Button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="At least 6 characters" />
                <Field label="Confirm Password" type="password" value={confirm} onChange={setConfirm} placeholder="Repeat your password" />
                {error && <p className="text-red text-xs font-mono">{error}</p>}
                <Button type="submit" loading={loading} className="w-full mt-1">Create Account →</Button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-border px-8 py-8 flex items-center justify-between max-w-6xl mx-auto">
        <div className="font-display font-bold">Skill<span className="text-amber">Connect</span></div>
        <div className="font-mono text-xs text-muted">Campus Gig Platform</div>
      </footer>
      <Toast />
    </div>
  );
}

function Field({ label, type, value, onChange, placeholder }: { label: string; type: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div>
      <label className="block font-mono text-xs text-muted uppercase tracking-wide mb-1.5">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required
        className="w-full bg-surface border border-border rounded-sm px-3 py-2.5 text-sm text-text placeholder:text-muted focus:border-amber focus:outline-none transition-colors" />
    </div>
  );
}
