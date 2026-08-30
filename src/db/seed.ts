import { createBlock, getBlockByWebsiteUrl, updateBlock } from './registry';
import { SEED_LISTINGS } from './seed-data';

export async function seedRegistry(): Promise<number> {
  let created = 0;
  for (const listing of SEED_LISTINGS) {
    const existing = await getBlockByWebsiteUrl(listing.websiteUrl);
    if (existing) {
      if (!existing.emoji && listing.emoji) {
        await updateBlock(existing.slug, { emoji: listing.emoji });
      }
      continue;
    }
    await createBlock(listing);
    created += 1;
  }
  return created;
}

export async function ensureSeeded(): Promise<void> {
  await seedRegistry();
}
