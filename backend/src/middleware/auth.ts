import { Request, Response, NextFunction } from 'express';
import supabase from '../db/supabase';

const auth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'Authorization header missing' });
      return;
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
      res.status(401).json({ success: false, message: 'No token provided' });
      return;
    }

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user) {
      res.status(401).json({ success: false, message: 'Invalid or expired token' });
      return;
    }

    req.user = { id: data.user.id, email: data.user.email! };
    next();
  } catch (err) {
    console.error('Auth Middleware Error:', err);
    res.status(500).json({ success: false, message: 'Authentication failed' });
  }
};

export default auth;
