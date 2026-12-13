import { seedCityBlocks } from './blocks';
import { createBlock, getBlockByWebsiteUrl, updateBlock } from './registry';
import { SEED_LISTINGS } from './seed-data';

export async function seedRegistry(): Promise<number> {
  let created = 0;
  for (const listing of SEED_LISTINGS) {
    const existing = await getBlockByWebsiteUrl(listing.websiteUrl);
    if (existing) {
      const patch: { emoji?: string; iconUrl?: string } = {};
      if (!existing.emoji && listing.emoji) patch.emoji = listing.emoji;
      if (listing.iconUrl && existing.iconUrl !== listing.iconUrl) patch.iconUrl = listing.iconUrl;
      if (Object.keys(patch).length > 0) {
        await updateBlock(existing.slug, patch);
      }
      continue;
    }

    let moved = false;
    for (const previousUrl of listing.previousWebsiteUrls ?? []) {
      const previous = await getBlockByWebsiteUrl(previousUrl);
      if (previous) {
        await updateBlock(previous.slug, {
          websiteUrl: listing.websiteUrl,
          ...(listing.iconUrl ? { iconUrl: listing.iconUrl } : {}),
          ...(listing.description ? { description: listing.description } : {}),
        });
        moved = true;
        break;
      }
    }
    if (moved) continue;

    await createBlock(listing);
    created += 1;
  }
  return created;
}

export async function ensureSeeded(): Promise<void> {
  await seedRegistry();
  await seedCityBlocks();
}
