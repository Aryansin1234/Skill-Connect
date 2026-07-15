import { Router, Request, Response } from 'express';
import supabase from '../db/supabase';

const router = Router();

router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
      return;
    }
    const { data, error } = await supabase.auth.admin.createUser({ email: email.trim(), password, email_confirm: true });
    if (error) throw error;
    res.status(201).json({ success: true, user: data.user });
  } catch (err) {
    console.error('Register Error:', err);
    res.status(500).json({ success: false, message: 'Registration failed' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    res.json({ success: true, session: data.session, user: data.user });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
});

export default router;
