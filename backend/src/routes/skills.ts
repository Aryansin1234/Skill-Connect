import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import supabase from '../db/supabase';
import { SkillLevel , param } from '../types';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('skills').select('*').order('name');
    if (error) throw error;
    res.json({ success: true, skills: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load skills' }); }
});

router.post('/add', auth, async (req: Request, res: Response) => {
  try {
    const { skill_id, custom_skill, level } = req.body;
    if (!skill_id && !custom_skill) { res.status(400).json({ success: false, message: 'skill_id or custom_skill is required' }); return; }
    const validLevels: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
    if (level && !validLevels.includes(level)) { res.status(400).json({ success: false, message: 'Invalid skill level' }); return; }

    let finalSkillId = skill_id;
    if (custom_skill) {
      const skillName = custom_skill.trim();
      if (!skillName) { res.status(400).json({ success: false, message: 'Skill name cannot be empty' }); return; }
      if (skillName.length > 50) { res.status(400).json({ success: false, message: 'Skill name cannot exceed 50 characters' }); return; }
      const { data: existing } = await supabase.from('skills').select('*').ilike('name', skillName).maybeSingle();
      if (existing) { finalSkillId = existing.id; }
      else {
        const { data: newSkill, error } = await supabase.from('skills').insert([{ name: skillName, category: 'Other' }]).select().single();
        if (error) throw error;
        finalSkillId = newSkill.id;
      }
    }

    const { data: dup } = await supabase.from('user_skills').select('id').eq('user_id', req.user!.id).eq('skill_id', finalSkillId).maybeSingle();
    if (dup) { res.status(400).json({ success: false, message: 'Skill already added' }); return; }

    const { data, error } = await supabase.from('user_skills').insert([{ user_id: req.user!.id, skill_id: finalSkillId, level: level || 'Beginner' }]).select();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to add skill' }); }
});

router.get('/me', auth, async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('user_skills').select('id, level, skills(id, name, category)').eq('user_id', req.user!.id);
    if (error) throw error;
    res.json({ success: true, skills: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load skills' }); }
});

router.delete('/:id', auth, async (req: Request, res: Response) => {
  try {
    const { error } = await supabase.from('user_skills').delete().eq('id', param(req.params.id)).eq('user_id', req.user!.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to delete skill' }); }
});

router.get('/user/:id', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('user_skills').select('id, level, skills(id, name, category)').eq('user_id', param(req.params.id));
    if (error) throw error;
    res.json({ success: true, skills: data });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load user skills' }); }
});

export default router;
