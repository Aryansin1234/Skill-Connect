import supabase from '../db/supabase';
import { AdminStats } from '../types';

export async function isAdmin(userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();
  return data?.role === 'admin';
}

export async function getAdminStats(): Promise<AdminStats> {
  const [profiles, gigs, applications, teams, internships, completedGigs, pendingApps, acceptedApps, allGigs] =
    await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('gigs').select('*', { count: 'exact', head: true }),
      supabase.from('applications').select('*', { count: 'exact', head: true }),
      supabase.from('teams').select('*', { count: 'exact', head: true }),
      supabase.from('internships').select('*', { count: 'exact', head: true }),
      supabase.from('gigs').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('applications').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('applications').select('bid_amount').eq('status', 'accepted'),
      supabase.from('gigs').select('budget'),
    ]);

  const totalPayout = (acceptedApps.data || []).reduce(
    (sum: number, a: { bid_amount?: number }) => sum + (Number(a.bid_amount) || 0), 0
  );
  const avgBudget = allGigs.data?.length
    ? Math.round(allGigs.data.reduce((s: number, g: { budget?: number }) => s + (Number(g.budget) || 0), 0) / allGigs.data.length)
    : 0;

  return {
    totalUsers: profiles.count || 0,
    totalGigs: gigs.count || 0,
    totalApplications: applications.count || 0,
    totalTeams: teams.count || 0,
    totalInternships: internships.count || 0,
    completedGigs: completedGigs.count || 0,
    pendingApplications: pendingApps.count || 0,
    totalPayout,
    avgBudget,
    topSkill: '—',
  };
}

export async function getAdminApplications() {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .order('applied_at', { ascending: false });
  if (error) throw error;

  for (const app of data || []) {
    const { data: gig } = await supabase.from('gigs').select('title, budget').eq('id', app.gig_id).maybeSingle();
    const { data: profile } = await supabase.from('profiles').select('full_name, username').eq('user_id', app.applicant_id).maybeSingle();
    app.gig_title = gig?.title || '—';
    app.gig_budget = gig?.budget || 0;
    app.applicant_name = profile?.full_name || profile?.username || app.applicant_id;
  }
  return data || [];
}

export async function getAdminAssignments() {
  const { data, error } = await supabase
    .from('gigs')
    .select('*')
    .in('status', ['in_progress', 'completed'])
    .order('created_at', { ascending: false });
  if (error) throw error;

  for (const gig of data || []) {
    if (gig.assigned_to) {
      const { data: profile } = await supabase.from('profiles').select('full_name, username').eq('user_id', gig.assigned_to).maybeSingle();
      gig.assignee_name = profile?.full_name || profile?.username || gig.assigned_to;
    } else {
      gig.assignee_name = '—';
    }
    const { data: owner } = await supabase.from('profiles').select('full_name, username').eq('user_id', gig.created_by).maybeSingle();
    gig.owner_name = owner?.full_name || owner?.username || gig.created_by;
  }
  return data || [];
}

export async function getAdminPayments() {
  const { data: completedGigs, error } = await supabase
    .from('gigs').select('*').eq('status', 'completed').order('created_at', { ascending: false });
  if (error) throw error;

  const result = [];
  for (const gig of completedGigs || []) {
    const { data: app } = await supabase
      .from('applications').select('bid_amount, applicant_id').eq('gig_id', gig.id).eq('status', 'accepted').maybeSingle();
    let workerName = '—';
    if (app?.applicant_id) {
      const { data: profile } = await supabase.from('profiles').select('full_name, username').eq('user_id', app.applicant_id).maybeSingle();
      workerName = profile?.full_name || profile?.username || app.applicant_id;
    }
    result.push({ gig_id: gig.id, gig_title: gig.title, worker_name: workerName, amount: app?.bid_amount || gig.budget, status: 'paid' });
  }
  return result;
}
