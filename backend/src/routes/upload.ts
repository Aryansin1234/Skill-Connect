import { Router, Request, Response } from 'express';
import multer from 'multer';
import auth from '../middleware/auth';
import supabase from '../db/supabase';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/resume', auth, upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) { res.status(400).json({ success: false, message: 'No file uploaded' }); return; }
    if (req.file.mimetype !== 'application/pdf') { res.status(400).json({ success: false, message: 'Only PDF files are allowed' }); return; }
    if (req.file.size > 5 * 1024 * 1024) { res.status(400).json({ success: false, message: 'File size must be under 5MB' }); return; }
    const { data: profile } = await supabase.from('profiles').select('id').eq('user_id', req.user!.id).maybeSingle();
    if (!profile) { res.status(400).json({ success: false, message: 'Create profile first' }); return; }
    const fileName = `${req.user!.id}.pdf`;
    const { error: uploadError } = await supabase.storage.from('resumes').upload(fileName, req.file.buffer, { contentType: 'application/pdf', upsert: true });
    if (uploadError) throw uploadError;
    const { data: publicData } = supabase.storage.from('resumes').getPublicUrl(fileName);
    const resumeUrl = publicData.publicUrl;
    await supabase.from('profiles').update({ resume_url: resumeUrl }).eq('user_id', req.user!.id);
    res.json({ success: true, resume_url: resumeUrl });
  } catch (err) { console.error('Resume Upload Error:', err); res.status(500).json({ success: false, message: 'Failed to upload resume' }); }
});

export default router;
