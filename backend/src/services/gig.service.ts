import supabase from '../db/supabase';
import { Gig } from '../types';

export async function getAllGigs() {
  const { data: gigs, error } = await supabase
    .from('gigs')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;

  const { data: skills, error: skillsError } = await supabase.from('skills').select('*');
  if (skillsError) throw skillsError;

  const skillMap: Record<number, string> = {};
  (skills || []).forEach((s: { id: number; name: string }) => { skillMap[s.id] = s.name; });
  return (gigs || []).map((g: Gig) => ({ ...g, skill_name: skillMap[g.skill_id] || '' }));
}

export async function getGigById(id: string) {
  const { data, error } = await supabase.from('gigs').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as Gig | null;
}

export async function getGigsByUser(userId: string) {
  const { data, error } = await supabase
    .from('gigs')
    .select('*')
    .eq('created_by', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as Gig[];
}

export async function createGig(userId: string, fields: Partial<Gig>) {
  const { data, error } = await supabase
    .from('gigs')
    .insert([{ ...fields, created_by: userId }])
    .select()
    .single();
  if (error) throw error;
  return data as Gig;
}

export async function updateGig(id: string, fields: Partial<Gig>) {
  const { data, error } = await supabase
    .from('gigs')
    .update(fields)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Gig;
}

export async function deleteGig(id: string) {
  const { error } = await supabase.from('gigs').delete().eq('id', id);
  if (error) throw error;
}
