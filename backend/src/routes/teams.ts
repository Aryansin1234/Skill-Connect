import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import supabase from '../db/supabase';

const router = Router();

router.post('/', auth, async (req: Request, res: Response) => {
  try {
    const { name, description, max_members } = req.body;
    if (!name?.trim()) { res.status(400).json({ success: false, message: 'Team name is required' }); return; }
    if (!description?.trim()) { res.status(400).json({ success: false, message: 'Team description is required' }); return; }
    if (!max_members || isNaN(Number(max_members)) || Number(max_members) < 2) { res.status(400).json({ success: false, message: 'Max members must be at least 2' }); return; }
    const { data, error } = await supabase.from('teams').insert([{ created_by: req.user!.id, name: name.trim(), description: description.trim(), max_members: Number(max_members) }]).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, team: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to create team' }); }
});

router.get('/', async (_req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('teams').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, teams: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load teams' }); }
});

router.get('/my', auth, async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('teams').select('*').eq('created_by', req.user!.id).order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, teams: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load your teams' }); }
});

export default router;
