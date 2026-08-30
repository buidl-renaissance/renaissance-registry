import type { NextApiRequest, NextApiResponse } from 'next';
import { claimBlock, getBlockBySlug, toBlockView } from '@/db/registry';
import { getCurrentUser } from '@/lib/session';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await getCurrentUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Sign in to claim this listing' });
  }

  const slug = typeof req.query.slug === 'string' ? req.query.slug : '';
  const existing = await getBlockBySlug(slug);
  if (!existing) {
    return res.status(404).json({ error: 'Listing not found' });
  }

  if (existing.ownerUserId && existing.ownerUserId !== user.id) {
    return res.status(409).json({ error: 'This listing already has an owner' });
  }

  const claimed = await claimBlock(
    slug,
    user.id,
    user.displayName || user.username || user.name || undefined
  );

  return res.status(200).json({ block: claimed ? toBlockView(claimed) : null });
}
