import { Router, Response } from 'express';
import { requireAuth, supabase, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/analytics/:id — get click analytics for a URL
router.get('/:id', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const { id } = req.params;

  // Verify URL belongs to user
  const { data: url, error: urlError } = await supabase
    .from('urls')
    .select('id, short_code, custom_alias, original_url, created_at')
    .eq('id', id)
    .eq('created_by', userId)
    .single();

  if (urlError || !url) {
    res.status(404).json({ error: 'URL not found' });
    return;
  }

  // Get click analytics
  const { data: analytics, error: analyticsError } = await supabase.rpc(
    'get_click_analytics',
    { p_url_id: id, p_user_id: userId }
  );

  if (analyticsError) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
    return;
  }

  // Get total click count
  const { count } = await supabase
    .from('clicks')
    .select('*', { count: 'exact', head: true })
    .eq('url_id', id);

  res.json({
    url,
    totalClicks: count || 0,
    dailyClicks: analytics || [],
  });
});

export default router;
