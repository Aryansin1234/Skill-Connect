import { param } from '../types';
import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import * as profileService from '../services/profile.service';
import supabase from '../db/supabase';

const router = Router();

router.post('/create', auth, async (req: Request, res: Response) => {
  try {
    const { username, full_name, bio, profession, location, company, experience, github_url, linkedin_url, website_url } = req.body;
    if (!full_name?.trim() || !username?.trim() || !profession?.trim() || !location?.trim() || !experience?.trim() || !github_url?.trim() || !linkedin_url?.trim() || !bio?.trim()) {
      res.status(400).json({ success: false, message: 'All required profile fields must be filled' });
      return;
    }
    if (bio && bio.length > 1000) { res.status(400).json({ success: false, message: 'Bio cannot exceed 1000 characters' }); return; }
    const existing = await profileService.getProfileByUserId(req.user!.id);
    if (existing) { res.status(400).json({ success: false, message: 'Profile already exists' }); return; }
    const { data: taken } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle();
    if (taken) { res.status(400).json({ success: false, message: 'Username already taken' }); return; }
    const profile = await profileService.createProfile(req.user!.id, { username, full_name, bio, profession, location, company, experience, github_url, linkedin_url, website_url });
    res.status(201).json({ success: true, profile });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to create profile' }); }
});

router.get('/me', auth, async (req: Request, res: Response) => {
  try {
    const profile = await profileService.getProfileByUserId(req.user!.id);
    if (!profile) { res.json({ success: true, profile: null }); return; }
    const strength = await profileService.getProfileStrength(profile, req.user!.id);
    res.json({ success: true, profile: { ...profile, profile_strength: strength } });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load profile' }); }
});

router.put('/update', auth, async (req: Request, res: Response) => {
  try {
    const { username, full_name, bio, profession, location, company, experience, github_url, linkedin_url, website_url } = req.body;
    if (!full_name?.trim()) { res.status(400).json({ success: false, message: 'Full name is required' }); return; }
    if (!profession?.trim() || !location?.trim() || !experience?.trim() || !github_url?.trim() || !linkedin_url?.trim() || !bio?.trim()) {
      res.status(400).json({ success: false, message: 'All required profile fields must be filled' }); return;
    }
    if (bio && bio.length > 1000) { res.status(400).json({ success: false, message: 'Bio cannot exceed 1000 characters' }); return; }
    if (username) {
      const { data: owner } = await supabase.from('profiles').select('user_id').eq('username', username).maybeSingle();
      if (owner && owner.user_id !== req.user!.id) { res.status(400).json({ success: false, message: 'Username already taken' }); return; }
    }
    const updateData: Record<string, unknown> = {};
    if (username?.trim()) updateData.username = username.trim();
    if (full_name?.trim()) updateData.full_name = full_name.trim();
    if (bio !== undefined) updateData.bio = bio;
    if (profession?.trim()) updateData.profession = profession.trim();
    if (location?.trim()) updateData.location = location.trim();
    if (company !== undefined) updateData.company = company;
    if (experience?.trim()) updateData.experience = experience.trim();
    if (github_url?.trim()) updateData.github_url = github_url.trim();
    if (linkedin_url?.trim()) updateData.linkedin_url = linkedin_url.trim();
    if (website_url?.trim()) updateData.website_url = website_url.trim();
    const profile = await profileService.updateProfile(req.user!.id, updateData as any);
    res.json({ success: true, profile });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to update profile' }); }
});

router.get('/people', async (_req: Request, res: Response) => {
  try {
    const profiles = await profileService.getAllProfiles();
    res.json({ success: true, profiles });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load people' }); }
});

router.get('/user/:id', async (req: Request, res: Response) => {
  try {
    const profile = await profileService.getProfileByUserId(param(req.params.id));
    if (!profile) { res.status(404).json({ success: false, message: 'Profile not found' }); return; }
    res.json({ success: true, profile });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load profile' }); }
});

export default router;
