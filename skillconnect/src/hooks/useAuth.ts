'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

export function useAuth() {
  const router = useRouter();

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
  const userEmail = typeof window !== 'undefined' ? localStorage.getItem('userEmail') : null;

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    router.push('/');
  }, [router]);

  return { token, userId, userEmail, isLoggedIn: !!token, logout };
}
