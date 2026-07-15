import supabase from '../db/supabase';
import { Profile } from '../types';

export async function getProfileByUserId(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function createProfile(userId: string, fields: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .insert([{ user_id: userId, ...fields }])
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function updateProfile(userId: string, fields: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(fields)
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function getAllProfiles(limit = 100) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('full_name')
    .limit(limit);
  if (error) throw error;
  return (data || []) as Profile[];
}

export async function getProfileStrength(profile: Profile, userId: string): Promise<number> {
  let score = 0;
  if (profile.full_name) score += 10;
  if (profile.username) score += 10;
  if (profile.profession) score += 10;
  if (profile.location) score += 10;
  if (profile.experience) score += 10;
  if (profile.github_url) score += 10;
  if (profile.linkedin_url) score += 10;
  if (profile.bio) score += 10;
  if (profile.resume_url) score += 10;
  if (profile.website_url) score += 5;
  if (profile.company) score += 5;
  const { data: skills } = await supabase.from('user_skills').select('id').eq('user_id', userId);
  if (skills && skills.length > 0) score += 20;
  return score;
}
