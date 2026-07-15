'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { type Gig } from '@/types';

export function useGigs() {
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await api<{ success: boolean; gigs: Gig[] }>('/gigs');
      setGigs(data.gigs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load gigs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return { gigs, loading, error, reload: load };
}

export function useMyGigs() {
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const data = await api<{ success: boolean; gigs: Gig[] }>('/gigs/my/list');
      setGigs(data.gigs || []);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return { gigs, loading, reload: load };
}
