import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import supabase from '../db/supabase';
import * as notifService from '../services/notification.service';

const router = Router();

router.get('/my', auth, async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, profiles!reviews_reviewer_id_fkey(full_name, username)')
      .eq('reviewee_id', req.user!.id);
    if (error) throw error;
    const avg = data?.length
      ? Number((data.reduce((a: number, b: { rating: number }) => a + b.rating, 0) / data.length).toFixed(1))
      : 0;
    res.json({ success: true, average: avg, total: data?.length || 0, reviews: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load reviews' }); }
});

router.post('/add', auth, async (req: Request, res: Response) => {
  try {
    const { gig_id, rating, comment } = req.body;
    if (!rating || Number(rating) < 1 || Number(rating) > 5) { res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' }); return; }
    if (comment && comment.length > 500) { res.status(400).json({ success: false, message: 'Review comment cannot exceed 500 characters' }); return; }
    const { data: gig, error: gigError } = await supabase.from('gigs').select('*').eq('id', gig_id).single();
    if (gigError) throw gigError;
    if (gig.status !== 'completed') { res.status(400).json({ success: false, message: 'Reviews can only be submitted after gig completion' }); return; }
    if (!gig.assigned_to) { res.status(400).json({ success: false, message: 'No assigned user found' }); return; }
    if (gig.created_by !== req.user!.id) { res.status(403).json({ success: false, message: 'Only the gig owner can submit a review' }); return; }
    if (req.user!.id === gig.assigned_to) { res.status(400).json({ success: false, message: 'You cannot review yourself' }); return; }
    const { data: existing } = await supabase.from('reviews').select('id').eq('gig_id', gig_id).eq('reviewer_id', req.user!.id).maybeSingle();
    if (existing) { res.status(400).json({ success: false, message: 'Review already submitted' }); return; }
    const { data, error } = await supabase.from('reviews').insert([{ gig_id, reviewer_id: req.user!.id, reviewee_id: gig.assigned_to, rating: Number(rating), comment: comment?.trim() || '' }]).select();
    if (error) throw error;
    await notifService.createNotification(gig.assigned_to, 'New Review', 'You received a new review');
    res.json({ success: true, review: data[0] });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to submit review' }); }
});

export default router;
