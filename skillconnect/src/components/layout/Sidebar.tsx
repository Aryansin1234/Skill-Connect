'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '⬡' },
  { href: '/gigs',      label: 'Gig Board',  icon: '◈' },
  { href: '/gigs/post', label: 'Post a Gig', icon: '＋' },
  { href: '/gigs/manage', label: 'My Gigs',  icon: '⚙' },
  { href: '/people',    label: 'People',     icon: '◉' },
  { href: '/profile',   label: 'My Profile', icon: '◎' },
  { href: '/messages',  label: 'Messages',   icon: '💬' },
  { href: '/saved',     label: 'Saved Gigs', icon: '❤️' },
  { href: '/admin',     label: 'Admin',      icon: '⬙' },
];

interface SidebarProps {
  userName?: string;
  userRole?: string;
}

export function Sidebar({ userName, userRole }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-surface border-r border-border flex flex-col z-40">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-border">
        <div className="font-display font-extrabold text-xl text-text">
          Skill<span className="text-amber">Connect</span>
        </div>
        <div className="font-mono text-xs text-muted mt-0.5">Campus Gig Platform</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="font-mono text-xs text-muted uppercase tracking-widest px-2 mb-2">Platform</div>
        {navItems.slice(0, 5).map(item => (
          <NavItem key={item.href} {...item} active={pathname === item.href} />
        ))}
        <div className="font-mono text-xs text-muted uppercase tracking-widest px-2 mt-4 mb-2">Network</div>
        {navItems.slice(5).map(item => (
          <NavItem key={item.href} {...item} active={pathname === item.href} />
        ))}
      </nav>

      {/* User block */}
      <div className="p-4 border-t border-border flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber to-amber2 flex items-center justify-center font-display font-bold text-black text-sm flex-shrink-0">
          {(userName || 'U')[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-display text-sm font-semibold truncate">{userName || 'Loading…'}</div>
          <div className="font-mono text-xs text-muted truncate">{userRole || '—'}</div>
        </div>
        <button
          onClick={logout}
          className="text-muted hover:text-red transition-colors text-xs font-mono"
          title="Log out"
        >
          ⏻
        </button>
      </div>
    </aside>
  );
}

function NavItem({ href, label, icon, active }: { href: string; label: string; icon: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm transition-all duration-150 mb-0.5
        ${active
          ? 'bg-amber/10 text-amber border-l-2 border-amber font-semibold'
          : 'text-text2 hover:text-text hover:bg-card border-l-2 border-transparent'
        }`}
    >
      <span className="text-base w-5 text-center flex-shrink-0">{icon}</span>
      <span className="font-body">{label}</span>
    </Link>
  );
}
