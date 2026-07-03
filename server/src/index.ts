import express, { Request, Response } from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

import shortenRouter from './routes/shorten';
import urlsRouter from './routes/urls';
import analyticsRouter from './routes/analytics';

const app = express();
const PORT = process.env.PORT || 3001;

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Rate limiter for shorten endpoint
const shortenLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { error: 'Too many requests. Please try again in a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// API Routes
app.use('/api/shorten', shortenLimiter, shortenRouter);
app.use('/api/urls', urlsRouter);
app.use('/api/analytics', analyticsRouter);

// Public stats endpoint
app.get('/api/stats', async (_req: Request, res: Response) => {
  const { data, error } = await supabase.rpc('get_public_stats');
  if (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
    return;
  }
  res.json(data);
});

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── SHORT CODE REDIRECT ───────────────────────────────────────────────
// MUST be last — handles /:shortCode at root level
app.get('/:shortCode', async (req: Request, res: Response): Promise<void> => {
  const { shortCode } = req.params;

  // Skip if it looks like a static file or API path
  if (shortCode.includes('.') || shortCode === 'favicon') {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  const { data: url, error } = await supabase
    .from('urls')
    .select('*')
    .or(`short_code.eq.${shortCode},custom_alias.eq.${shortCode}`)
    .single();

  if (error || !url) {
    res.status(404).json({ error: 'Link not found' });
    return;
  }

  if (!url.is_active) {
    res.status(410).json({ error: 'This link has been deactivated' });
    return;
  }

  if (url.expires_at && new Date(url.expires_at) < new Date()) {
    res.status(410).json({ error: 'This link has expired' });
    return;
  }

  // Log click asynchronously
  supabase.from('clicks').insert({
    url_id: url.id,
    referrer: req.headers.referer || null,
    user_agent: req.headers['user-agent'] || null,
  }).then();

  res.redirect(301, url.original_url);
});

app.listen(PORT, () => {
  console.log(`🚀 TinnyURL server running on port ${PORT}`);
});
