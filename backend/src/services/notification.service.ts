import supabase from '../db/supabase';
import { Notification } from '../types';

export async function createNotification(userId: string, title: string, message: string) {
  const { error } = await supabase
    .from('notifications')
    .insert([{ user_id: userId, title, message }]);
  if (error) throw error;
}

export async function getNotifications(userId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data || []) as Notification[];
}

export async function markNotificationRead(id: string, userId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data as Notification | null;
}
