import type { NextApiRequest, NextApiResponse } from 'next';
import { browseBlocks, createBlock, getBlockByWebsiteUrl } from '@/db/registry';
import { ensureSeeded } from '@/db/seed';
import { REGISTRY_CATEGORIES, RegistryCategory, INTEGRATION_LEVELS, IntegrationLevel } from '@/types/registry';
import { getCurrentUser } from '@/lib/session';
import { isValidHttpUrl } from '@/lib/urls';

function setCors(res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

/**
 * GET  /api/registry — public catalog
 * POST /api/registry — submit a website as an app block
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  setCors(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    try {
      await ensureSeeded();

      const q = typeof req.query.q === 'string' ? req.query.q.trim() : undefined;
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const integrationLevel =
        typeof req.query.integrationLevel === 'string' ? req.query.integrationLevel : undefined;

      if (category && !REGISTRY_CATEGORIES.includes(category as RegistryCategory)) {
        return res.status(400).json({ error: 'Invalid category' });
      }
      if (integrationLevel && !INTEGRATION_LEVELS.includes(integrationLevel as IntegrationLevel)) {
        return res.status(400).json({ error: 'Invalid integration level' });
      }

      const blocks = await browseBlocks({
        q,
        category: category as RegistryCategory | undefined,
        integrationLevel: integrationLevel as IntegrationLevel | undefined,
      });

      return res.status(200).json({ blocks });
    } catch (error) {
      console.error('❌ [GET /api/registry]', error);
      return res.status(500).json({ error: 'Failed to load registry' });
    }
  }

  if (req.method === 'POST') {
    try {
      const user = await getCurrentUser(req);
      if (!user) {
        return res.status(401).json({ error: 'Sign in to add an app block' });
      }

      const {
        name,
        websiteUrl,
        description,
        iconUrl,
        category,
        tags,
        ownerEmail,
        ownerName,
        claimAsOwner,
        emoji,
      } = req.body as {
        name?: string;
        websiteUrl?: string;
        description?: string;
        iconUrl?: string;
        category?: string;
        tags?: string[];
        ownerEmail?: string;
        ownerName?: string;
        claimAsOwner?: boolean;
        emoji?: string;
      };

      const errors: Record<string, string> = {};

      if (!name || !name.trim()) errors.name = 'Name is required';
      else if (name.trim().length > 80) errors.name = 'Name must be 80 characters or less';

      if (!websiteUrl || !isValidHttpUrl(websiteUrl)) {
        errors.websiteUrl = 'Enter a valid website URL (https://…)';
      }

      if (description && description.length > 500) {
        errors.description = 'Description must be 500 characters or less';
      }

      if (iconUrl && !isValidHttpUrl(iconUrl)) {
        errors.iconUrl = 'Icon must be a valid URL';
      }

      if (category && !REGISTRY_CATEGORIES.includes(category as RegistryCategory)) {
        errors.category = 'Invalid category';
      }

      if (tags && (!Array.isArray(tags) || tags.some((t) => typeof t !== 'string' || t.length > 30))) {
        errors.tags = 'Tags must be short strings';
      }

      if (Object.keys(errors).length > 0) {
        return res.status(400).json({ errors });
      }

      const duplicate = await getBlockByWebsiteUrl(websiteUrl!.trim());
      if (duplicate) {
        return res.status(409).json({
          error: 'This website is already in the registry',
          slug: duplicate.slug,
        });
      }

      const block = await createBlock({
        name: name!.trim(),
        websiteUrl: websiteUrl!.trim(),
        description,
        iconUrl,
        category: (category as RegistryCategory) || 'other',
        tags: tags?.map((t) => t.trim().toLowerCase()).filter(Boolean),
        emoji: typeof emoji === 'string' ? emoji.trim().slice(0, 8) : undefined,
        ownerEmail,
        ownerName: ownerName || user.displayName || user.username || undefined,
        submittedByUserId: user.id,
        claimAsOwner: !!claimAsOwner,
      });

      return res.status(201).json({ block });
    } catch (error) {
      console.error('❌ [POST /api/registry]', error);
      return res.status(500).json({ error: 'Failed to add listing' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
