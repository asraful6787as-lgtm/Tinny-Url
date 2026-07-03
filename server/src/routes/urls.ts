import { Router, Response } from 'express';
import { requireAuth, supabase, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/urls — get all URLs for authenticated user
router.get('/', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;

  const { data, error } = await supabase.rpc('get_user_urls', { user_id: userId });

  if (error) {
    res.status(500).json({ error: 'Failed to fetch URLs' });
    return;
  }

  res.json(data || []);
});

// DELETE /api/urls/:id — soft delete (set is_active = false)
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const { id } = req.params;

  const { error } = await supabase
    .from('urls')
    .update({ is_active: false })
    .eq('id', id)
    .eq('created_by', userId);

  if (error) {
    res.status(500).json({ error: 'Failed to delete URL' });
    return;
  }

  res.json({ success: true });
});

export default router;
