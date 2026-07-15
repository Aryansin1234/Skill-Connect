import supabase from '../db/supabase';
import { Message, Conversation } from '../types';

export async function sendMessage(senderId: string, receiverId: string, message: string) {
  const { data, error } = await supabase
    .from('messages')
    .insert([{ sender_id: senderId, receiver_id: receiverId, message, is_read: false }])
    .select()
    .single();
  if (error) throw error;
  return data as Message;
}

export async function getMessagesBetween(userId: string, otherId: string) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`and(sender_id.eq.${userId},receiver_id.eq.${otherId}),and(sender_id.eq.${otherId},receiver_id.eq.${userId})`)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []) as Message[];
}

export async function getConversations(userId: string): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order('created_at', { ascending: false });
  if (error) throw error;

  const convMap: Record<string, { last_message: string; last_at: string; unread_count: number }> = {};
  for (const m of data || []) {
    const partnerId = m.sender_id === userId ? m.receiver_id : m.sender_id;
    if (!convMap[partnerId]) {
      convMap[partnerId] = { last_message: m.message, last_at: m.created_at, unread_count: 0 };
    }
    if (m.receiver_id === userId && !m.is_read) convMap[partnerId].unread_count++;
  }

  const partnerIds = Object.keys(convMap);
  if (!partnerIds.length) return [];

  const { data: profiles } = await supabase
    .from('profiles')
    .select('user_id, full_name, branch')
    .in('user_id', partnerIds);

  const profileMap: Record<string, { full_name?: string; branch?: string }> = {};
  (profiles || []).forEach((p: { user_id: string; full_name?: string; branch?: string }) => {
    profileMap[p.user_id] = p;
  });

  return partnerIds
    .map(id => ({
      partner_id: id,
      partner_name: profileMap[id]?.full_name || 'Unknown User',
      partner_role: profileMap[id]?.branch || 'Member',
      last_message: convMap[id].last_message,
      last_at: convMap[id].last_at,
      unread_count: convMap[id].unread_count,
    }))
    .sort((a, b) => new Date(b.last_at).getTime() - new Date(a.last_at).getTime());
}

export async function markMessagesRead(senderId: string, receiverId: string) {
  const { error } = await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('sender_id', senderId)
    .eq('receiver_id', receiverId)
    .eq('is_read', false);
  if (error) throw error;
}
