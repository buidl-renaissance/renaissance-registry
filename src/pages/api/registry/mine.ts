import type { NextApiRequest, NextApiResponse } from 'next';
import { getBlocksForUser } from '@/db/registry';
import { getCurrentUser } from '@/lib/session';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await getCurrentUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const blocks = await getBlocksForUser(user.id);
  return res.status(200).json({ blocks });
}
