import type { NextApiRequest, NextApiResponse } from 'next';
import { getCityBlock } from '@/db/blocks';
import { ensureSeeded } from '@/db/seed';

function setCors(res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

/**
 * GET /api/registry/blocks/russell-industrial-center
 * Members of one city block: name, websiteUrl, and logoUrl.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const slug = typeof req.query.slug === 'string' ? req.query.slug : '';
  if (!slug) return res.status(400).json({ error: 'Missing slug' });

  try {
    await ensureSeeded();
    const block = await getCityBlock(slug);
    if (!block) return res.status(404).json({ error: 'Block not found' });
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({ block });
  } catch (error) {
    console.error('❌ [GET /api/registry/blocks/:slug]', error);
    return res.status(500).json({ error: 'Failed to load block' });
  }
}
