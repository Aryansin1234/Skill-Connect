'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { type Profile, type UserSkill, type Review } from '@/types';

export function useProfile() {
  const [profile, setProfile] = useState<(Profile & { profile_strength?: number }) | null>(null);
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const [profData, skillsData, reviewsData] = await Promise.all([
        api<{ success: boolean; profile: Profile & { profile_strength?: number } }>('/profile/me'),
        api<{ success: boolean; skills: UserSkill[] }>('/skills/me'),
        api<{ success: boolean; average: number; reviews: Review[] }>('/reviews/my'),
      ]);
      setProfile(profData.profile);
      setSkills(skillsData.skills || []);
      setReviews(reviewsData.reviews || []);
      setAvgRating(reviewsData.average || 0);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return { profile, skills, reviews, avgRating, loading, reload: load };
}
