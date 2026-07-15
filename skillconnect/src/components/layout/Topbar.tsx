'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useNotifications } from '@/hooks/useNotifications';

const pageTitles: Record<string, { title: string; sub: string }> = {
  '/dashboard':    { title: 'Dashboard',      sub: 'Your gig dashboard' },
  '/gigs':         { title: 'Gig Board',       sub: 'Browse & apply for campus gigs' },
  '/gigs/post':    { title: 'Post a Gig',      sub: 'Create a new gig listing' },
  '/gigs/manage':  { title: 'Manage My Gigs',  sub: 'Your posted gigs' },
  '/people':       { title: 'People',          sub: 'Browse professionals and collaborators' },
  '/profile':      { title: 'My Profile',      sub: 'Your activity & skills' },
  '/messages':     { title: 'Messages',        sub: 'Direct messages' },
  '/saved':        { title: 'Saved Gigs',      sub: 'Your bookmarked gigs' },
  '/admin':        { title: 'Admin Panel',     sub: 'Manage assignments & reports' },
  '/search':       { title: 'Search Results',  sub: 'Search results' },
};

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { notifications, unreadCount, open, setOpen, markRead } = useNotifications();
  const [searchQ, setSearchQ] = useState('');
  const dropRef = useRef<HTMLDivElement>(null);

  const page = pageTitles[pathname] ?? { title: '', sub: '' };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [setOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQ.trim()) router.push(`/search?q=${encodeURIComponent(searchQ.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 h-15 flex items-center gap-4 px-6 bg-surface/90 backdrop-blur border-b border-border">
      <div className="flex-1">
        <div className="font-display font-bold text-base">{page.title}</div>
        <div className="font-mono text-xs text-muted">{page.sub}</div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch}>
        <input
          value={searchQ}
          onChange={e => setSearchQ(e.target.value)}
          placeholder="Search gigs, people, skills…"
          className="bg-card border border-border rounded-sm px-3 py-1.5 text-sm text-text placeholder:text-muted w-56 focus:border-amber focus:outline-none transition-colors font-body"
        />
      </form>

      {/* Notifications */}
      <div ref={dropRef} className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="relative w-9 h-9 flex items-center justify-center rounded-sm hover:bg-card transition-colors text-text2 hover:text-text"
        >
          🔔
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-amber text-black text-xs font-mono font-bold rounded-full flex items-center justify-center leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div className="absolute right-0 top-full mt-2 w-72 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-border font-display font-semibold text-sm">Notifications</div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-6 text-center text-muted text-sm font-mono">No notifications</div>
              ) : (
                notifications.slice(0, 20).map(n => (
                  <button
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className={`w-full text-left px-4 py-3 border-b border-border/50 hover:bg-surface transition-colors ${!n.is_read ? 'border-l-2 border-l-amber' : ''}`}
                  >
                    {n.title && <div className="font-display text-xs font-semibold mb-0.5">{n.title}</div>}
                    <div className="text-xs text-text2">{n.message}</div>
                    <div className="font-mono text-xs text-muted mt-1">{new Date(n.created_at).toLocaleDateString()}</div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
