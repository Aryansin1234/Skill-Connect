import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import supabase from '../db/supabase';

const router = Router();

router.get('/users', async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;
    if (!query?.trim()) { res.status(400).json({ success: false, message: 'Search query required' }); return; }
    const { data, error } = await supabase.from('profiles').select('user_id, username, full_name, profession, college, branch').or(`full_name.ilike.%${query}%,username.ilike.%${query}%`).limit(20);
    if (error) throw error;
    res.json({ success: true, users: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to search users' }); }
});

router.get('/gigs', async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;
    if (!query?.trim()) { res.status(400).json({ success: false, message: 'Search query required' }); return; }
    const { data, error } = await supabase.from('gigs').select('*').ilike('title', `%${query}%`).limit(20);
    if (error) throw error;
    res.json({ success: true, gigs: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Search failed' }); }
});

router.get('/teams', async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;
    if (!query?.trim()) { res.status(400).json({ success: false, message: 'Search query required' }); return; }
    const { data, error } = await supabase.from('teams').select('*').ilike('name', `%${query}%`).limit(20);
    if (error) throw error;
    res.json({ success: true, teams: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Search failed' }); }
});

router.get('/internships', async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;
    if (!query?.trim()) { res.status(400).json({ success: false, message: 'Search query required' }); return; }
    const { data, error } = await supabase.from('internships').select('*').ilike('title', `%${query}%`).limit(20);
    if (error) throw error;
    res.json({ success: true, internships: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Search failed' }); }
});

export default router;
