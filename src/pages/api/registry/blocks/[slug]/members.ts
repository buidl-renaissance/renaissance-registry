import type { NextApiRequest, NextApiResponse } from 'next';
import { registerAppOnBlock } from '@/db/blocks';
import { ensureSeeded } from '@/db/seed';
import { getCurrentUser } from '@/lib/session';
import { isValidHttpUrl } from '@/lib/urls';
import { REGISTRY_CATEGORIES, RegistryCategory } from '@/types/registry';

function setCors(res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

/**
 * POST /api/registry/blocks/{slug}/members
 * Register an app on a city block. Body: { name, websiteUrl, logoUrl }.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const slug = typeof req.query.slug === 'string' ? req.query.slug : '';
  if (!slug) return res.status(400).json({ error: 'Missing slug' });

  try {
    const user = await getCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Sign in to register an app on a block' });

    await ensureSeeded();

    const { name, websiteUrl, logoUrl, description, category, tags } = req.body as {
      name?: string;
      websiteUrl?: string;
      logoUrl?: string;
      description?: string;
      category?: string;
      tags?: string[];
    };

    const errors: Record<string, string> = {};
    if (!name || !name.trim()) errors.name = 'Name is required';
    else if (name.trim().length > 80) errors.name = 'Name must be 80 characters or less';
    if (!websiteUrl || !isValidHttpUrl(websiteUrl)) errors.websiteUrl = 'Enter a valid website URL (https://…)';
    if (!logoUrl || !isValidHttpUrl(logoUrl)) errors.logoUrl = 'Logo must be a valid image URL';
    if (description && description.length > 500) errors.description = 'Description must be 500 characters or less';
    if (category && !REGISTRY_CATEGORIES.includes(category as RegistryCategory)) errors.category = 'Invalid category';
    if (tags && (!Array.isArray(tags) || tags.some((tag) => typeof tag !== 'string' || tag.length > 40))) {
      errors.tags = 'Tags must be short strings';
    }
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    const block = await registerAppOnBlock({
      blockSlug: slug,
      name: name!.trim(),
      websiteUrl: websiteUrl!.trim(),
      logoUrl: logoUrl!.trim(),
      description,
      category: category as RegistryCategory | undefined,
      tags,
    });

    if (!block) return res.status(404).json({ error: 'Block not found' });
    return res.status(201).json({ block });
  } catch (error) {
    console.error('❌ [POST /api/registry/blocks/:slug/members]', error);
    return res.status(500).json({ error: 'Failed to register app on block' });
  }
}
