'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { Toast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { type Profile } from '@/types';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.replace('/'); return; }

    api<{ success: boolean; profile: Profile }>('/profile/me')
      .then(d => setProfile(d.profile))
      .catch(() => {/* profile may not exist yet */})
      .finally(() => setChecked(true));
  }, [router]);

  if (!checked) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-amber border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar
        userName={profile?.full_name || profile?.username}
        userRole={profile?.profession || profile?.branch}
      />
      <div className="flex-1 ml-60 flex flex-col min-h-screen">
        <Topbar />
        <main className="flex-1 p-6 page-in">{children}</main>
      </div>
      <Toast />
    </div>
  );
}
