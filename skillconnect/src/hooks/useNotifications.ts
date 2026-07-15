'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { type Notification } from '@/types';

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api<{ success: boolean; notifications: Notification[] }>('/notifications');
      setNotifications(data.notifications || []);
    } catch { /* ignore */ }
  }, []);

  const markRead = useCallback(async (id: string) => {
    try {
      await api(`/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [load]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return { notifications, unreadCount, open, setOpen, load, markRead };
}
