import type { NextApiRequest, NextApiResponse } from 'next';
import { listCityBlocks } from '@/db/blocks';
import { ensureSeeded } from '@/db/seed';

function setCors(res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

/**
 * GET /api/registry/blocks
 * City blocks (places) that apps can join. Distinct from app listings.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    await ensureSeeded();
    const blocks = await listCityBlocks();
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({ blocks });
  } catch (error) {
    console.error('❌ [GET /api/registry/blocks]', error);
    return res.status(500).json({ error: 'Failed to load blocks' });
  }
}
