export type GigStatus = 'open' | 'in_progress' | 'completed';
export type AppStatus = 'pending' | 'accepted' | 'rejected';
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface Profile {
  id: string;
  user_id: string;
  username: string;
  full_name: string;
  bio?: string;
  profession?: string;
  location?: string;
  company?: string;
  experience?: string;
  github_url?: string;
  linkedin_url?: string;
  website_url?: string;
  resume_url?: string;
  role?: string;
  college?: string;
  branch?: string;
  profile_strength?: number;
  created_at: string;
}

export interface Skill {
  id: number;
  name: string;
  category?: string;
}

export interface UserSkill {
  id: string;
  level: SkillLevel;
  skills: Skill;
}

export interface Gig {
  id: string;
  title: string;
  description?: string;
  budget: number;
  location_type?: string;
  deadline?: string;
  skill_id: number;
  skill_name?: string;
  created_by: string;
  assigned_to?: string;
  status: GigStatus;
  created_at: string;
}

export interface Application {
  id: string;
  gig_id: string;
  applicant_id: string;
  proposal?: string;
  bid_amount?: number;
  status: AppStatus;
  applied_at: string;
  profile?: { full_name?: string; username?: string; profession?: string; resume_url?: string } | null;
  gig_title?: string;
  applicant_name?: string;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title?: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  gig_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment?: string;
  created_at: string;
  profiles?: { full_name?: string; username?: string };
}

export interface Team {
  id: string;
  name: string;
  description: string;
  max_members: number;
  created_by: string;
  created_at: string;
}

export interface Internship {
  id: string;
  company_name: string;
  title: string;
  description?: string;
  stipend?: number;
  duration?: string;
  location?: string;
  apply_link?: string;
  posted_by: string;
  created_at: string;
}

export interface Conversation {
  partner_id: string;
  partner_name: string;
  partner_role: string;
  last_message: string;
  last_at: string;
  unread_count: number;
}

export interface DashboardStats {
  totalSkills: number;
  totalPostedGigs: number;
  totalApplications: number;
  completedGigs: number;
  averageRating: number;
}

export interface AdminStats {
  totalUsers: number;
  totalGigs: number;
  totalApplications: number;
  totalTeams: number;
  totalInternships: number;
  completedGigs: number;
  pendingApplications: number;
  totalPayout: number;
  avgBudget: number;
  topSkill: string;
}

export interface SavedGig {
  id: string;
  user_id: string;
  gig_id: string;
  gigs: Gig;
}
