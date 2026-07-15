import supabase from '../db/supabase';
import { Application } from '../types';

export async function getApplicationById(id: string) {
  const { data, error } = await supabase.from('applications').select('*').eq('id', id).single();
  if (error) throw error;
  return data as Application;
}

export async function getApplicationsByApplicant(applicantId: string) {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('applicant_id', applicantId)
    .order('applied_at', { ascending: false });
  if (error) throw error;
  return (data || []) as Application[];
}

export async function getApplicationsForGig(gigId: string) {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('gig_id', gigId);
  if (error) throw error;

  for (const app of data || []) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, username, profession, resume_url')
      .eq('user_id', app.applicant_id)
      .maybeSingle();
    app.profile = profile || null;
  }
  return (data || []) as Array<Application & { profile: Record<string, string> | null }>;
}

export async function createApplication(
  gigId: string,
  applicantId: string,
  proposal?: string,
  bidAmount?: number
) {
  const { data, error } = await supabase
    .from('applications')
    .insert([{ gig_id: gigId, applicant_id: applicantId, proposal, bid_amount: bidAmount }])
    .select()
    .single();
  if (error) throw error;
  return data as Application;
}

export async function updateApplicationStatus(id: string, status: 'accepted' | 'rejected') {
  const { error } = await supabase.from('applications').update({ status }).eq('id', id);
  if (error) throw error;
}
