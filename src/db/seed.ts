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

    let moved = false;
    for (const previousUrl of listing.previousWebsiteUrls ?? []) {
      const previous = await getBlockByWebsiteUrl(previousUrl);
      if (previous) {
        await updateBlock(previous.slug, { websiteUrl: listing.websiteUrl });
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
}
