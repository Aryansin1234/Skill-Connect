import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import supabase from '../db/supabase';

const router = Router();

router.post('/', auth, async (req: Request, res: Response) => {
  try {
    const { company_name, title, description, stipend, duration, location, apply_link } = req.body;
    if (!company_name?.trim() || !title?.trim()) { res.status(400).json({ success: false, message: 'Company name and title are required' }); return; }
    if (stipend && Number(stipend) < 0) { res.status(400).json({ success: false, message: 'Stipend cannot be negative' }); return; }
    const { data, error } = await supabase.from('internships').insert([{ company_name: company_name.trim(), title: title.trim(), description: description?.trim() || '', stipend, duration: duration?.trim() || '', location: location?.trim() || '', apply_link: apply_link?.trim() || '', posted_by: req.user!.id }]).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, internship: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to create internship' }); }
});

router.get('/', async (_req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('internships').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, internships: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load internships' }); }
});

router.post('/apply', auth, async (req: Request, res: Response) => {
  try {
    const { internship_id, cover_letter } = req.body;
    if (!internship_id) { res.status(400).json({ success: false, message: 'internship_id is required' }); return; }
    const { data: internship } = await supabase.from('internships').select('*').eq('id', internship_id).maybeSingle();
    if (!internship) { res.status(404).json({ success: false, message: 'Internship not found' }); return; }
    if (internship.posted_by === req.user!.id) { res.status(400).json({ success: false, message: 'Cannot apply to your own internship' }); return; }
    const { data: dup } = await supabase.from('internship_applications').select('id').eq('internship_id', internship_id).eq('applicant_id', req.user!.id).maybeSingle();
    if (dup) { res.status(400).json({ success: false, message: 'Already applied' }); return; }
    const { data, error } = await supabase.from('internship_applications').insert([{ internship_id, applicant_id: req.user!.id, cover_letter: cover_letter?.trim() || '' }]).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, application: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to apply' }); }
});

export default router;
