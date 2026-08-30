import type { NextApiRequest, NextApiResponse } from 'next';
import { browseBlocks } from '@/db/registry';
import { ensureSeeded } from '@/db/seed';
import { buildCatalog } from '@/lib/catalog';

function setCors(res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

/**
 * GET /api/registry/catalog
 * Grouped catalog for the Renaissance City app.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    await ensureSeeded();
    const blocks = await browseBlocks();
    const sections = buildCatalog(blocks);
    return res.status(200).json({ sections });
  } catch (error) {
    console.error('❌ [GET /api/registry/catalog]', error);
    return res.status(500).json({ error: 'Failed to load catalog' });
  }
}
