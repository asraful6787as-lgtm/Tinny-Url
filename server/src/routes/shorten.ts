import { Router, Request, Response } from 'express';
import { supabase, AuthRequest } from '../middleware/auth';
import { createClient } from '@supabase/supabase-js';

const router = Router();

const API_BASE = process.env.API_BASE_URL || 'https://tinnyurl-api.onrender.com';

function generateShortCode(length = 6): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const { originalUrl, customAlias, expiresAt } = req.body;

  // Validate URL
  if (!originalUrl || !isValidUrl(originalUrl)) {
    res.status(400).json({ error: 'Please provide a valid URL starting with http:// or https://' });
    return;
  }

  // Get user from optional auth header
  let userId: string | null = null;
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const { data } = await supabase.auth.getUser(token);
    if (data.user) userId = data.user.id;
  }

  // Custom alias requires auth
  if (customAlias && !userId) {
    res.status(401).json({ error: 'Sign in to use custom aliases' });
    return;
  }

  // Check custom alias uniqueness
  if (customAlias) {
    const { data: existing } = await supabase
      .from('urls')
      .select('id')
      .eq('custom_alias', customAlias)
      .single();
    if (existing) {
      res.status(409).json({ error: 'This alias is already taken' });
      return;
    }
  }

  // Generate unique short code
  let shortCode = '';
  let attempts = 0;
  while (attempts < 5) {
    const candidate = generateShortCode(6);
    const { data: existing } = await supabase
      .from('urls')
      .select('id')
      .eq('short_code', candidate)
      .single();
    if (!existing) {
      shortCode = candidate;
      break;
    }
    attempts++;
  }

  if (!shortCode) {
    res.status(500).json({ error: 'Could not generate a unique code, please try again' });
    return;
  }

  // Insert into DB
  const insertData: Record<string, unknown> = {
    original_url: originalUrl,
    short_code: shortCode,
    created_by: userId,
  };
  if (customAlias) insertData.custom_alias = customAlias;
  if (expiresAt) insertData.expires_at = expiresAt;

  const { data: url, error } = await supabase
    .from('urls')
    .insert(insertData)
    .select()
    .single();

  if (error || !url) {
    res.status(500).json({ error: 'Failed to create short URL' });
    return;
  }

  const code = customAlias || shortCode;
  res.status(201).json({
    id: url.id,
    shortUrl: `${API_BASE}/${code}`,
    shortCode: code,
    originalUrl,
  });
});

export default router;
