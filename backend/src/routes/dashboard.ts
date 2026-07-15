import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import supabase from '../db/supabase';

const router = Router();

router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const [profileResult, skillsResult, gigsResult, applicationsResult, reviewsResult] = await Promise.all([
      supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('user_skills').select('*').eq('user_id', userId),
      supabase.from('gigs').select('*').eq('created_by', userId),
      supabase.from('applications').select('*').eq('applicant_id', userId),
      supabase.from('reviews').select('*').eq('reviewee_id', userId),
    ]);
    const reviews = reviewsResult.data || [];
    const averageRating = reviews.length
      ? Number((reviews.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : 0;
    res.json({
      success: true,
      dashboard: {
        profile: profileResult.data || null,
        skills: skillsResult.data || [],
        postedGigs: gigsResult.data || [],
        applications: applicationsResult.data || [],
        stats: {
          totalSkills: skillsResult.data?.length || 0,
          totalPostedGigs: gigsResult.data?.length || 0,
          totalApplications: applicationsResult.data?.length || 0,
          completedGigs: gigsResult.data?.filter((g: { status: string }) => g.status === 'completed').length || 0,
          averageRating,
        },
      },
    });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load dashboard' }); }
});

export default router;
