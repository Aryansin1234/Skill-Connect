import { param } from '../types';
import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import supabase from '../db/supabase';

const router = Router();

router.post('/gigs', auth, async (req: Request, res: Response) => {
  try {
    const { gig_id } = req.body;
    if (!gig_id) { res.status(400).json({ success: false, message: 'gig_id is required' }); return; }
    const { data: gig } = await supabase.from('gigs').select('id').eq('id', gig_id).maybeSingle();
    if (!gig) { res.status(404).json({ success: false, message: 'Gig not found' }); return; }
    const { data: dup } = await supabase.from('saved_gigs').select('id').eq('user_id', req.user!.id).eq('gig_id', gig_id).maybeSingle();
    if (dup) { res.status(400).json({ success: false, message: 'Gig already saved' }); return; }
    const { data, error } = await supabase.from('saved_gigs').insert([{ user_id: req.user!.id, gig_id }]).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, saved: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to save gig' }); }
});

router.get('/gigs', auth, async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('saved_gigs').select('*, gigs(*)').eq('user_id', req.user!.id);
    if (error) throw error;
    res.json({ success: true, savedGigs: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load saved gigs' }); }
});

router.delete('/gigs/:id', auth, async (req: Request, res: Response) => {
  try {
    const { error } = await supabase.from('saved_gigs').delete().eq('id', param(req.params.id)).eq('user_id', req.user!.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to remove saved gig' }); }
});

router.post('/teams', auth, async (req: Request, res: Response) => {
  try {
    const { team_id } = req.body;
    if (!team_id) { res.status(400).json({ success: false, message: 'team_id is required' }); return; }
    const { data, error } = await supabase.from('saved_teams').insert([{ user_id: req.user!.id, team_id }]).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, saved: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to save team' }); }
});

router.post('/internships', auth, async (req: Request, res: Response) => {
  try {
    const { internship_id } = req.body;
    if (!internship_id) { res.status(400).json({ success: false, message: 'internship_id is required' }); return; }
    const { data, error } = await supabase.from('saved_internships').insert([{ user_id: req.user!.id, internship_id }]).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, saved: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to save internship' }); }
});

export default router;
