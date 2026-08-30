import type { NextApiRequest, NextApiResponse } from 'next';
import { getBlockBySlug, toBlockView, updateBlock } from '@/db/registry';
import { REGISTRY_CATEGORIES, RegistryCategory } from '@/types/registry';
import { getCurrentUser } from '@/lib/session';
import { isValidHttpUrl } from '@/lib/urls';
import { PROTOCOLS } from '@/lib/protocols';

function setCors(res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const slug = typeof req.query.slug === 'string' ? req.query.slug : '';
  if (!slug) return res.status(400).json({ error: 'Missing slug' });

  const row = await getBlockBySlug(slug);
  if (!row || row.status === 'archived') {
    return res.status(404).json({ error: 'Listing not found' });
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      block: toBlockView(row),
      protocols: PROTOCOLS,
    });
  }

  if (req.method === 'PATCH') {
    const user = await getCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const isOwner = row.ownerUserId === user.id;
    const isAdmin = user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Only the owner can update this listing' });
    }

    const { name, description, iconUrl, emoji, category, tags, ownerEmail, ownerName } = req.body as {
      name?: string;
      description?: string | null;
      iconUrl?: string | null;
      emoji?: string | null;
      category?: string;
      tags?: string[];
      ownerEmail?: string | null;
      ownerName?: string | null;
    };

    if (iconUrl && !isValidHttpUrl(iconUrl)) {
      return res.status(400).json({ error: 'Icon must be a valid URL' });
    }
    if (category && !REGISTRY_CATEGORIES.includes(category as RegistryCategory)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    const updated = await updateBlock(slug, {
      name,
      description,
      iconUrl,
      emoji: typeof emoji === 'string' ? emoji.trim().slice(0, 8) : emoji,
      category: category as RegistryCategory | undefined,
      tags,
      ownerEmail,
      ownerName,
    });

    return res.status(200).json({ block: updated ? toBlockView(updated) : null });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
