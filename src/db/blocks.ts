import { v4 as uuidv4 } from 'uuid';
import { and, asc, eq } from 'drizzle-orm';
import { db, getTursoClient } from './drizzle';
import { cityBlockMembers, cityBlocks } from './schema';
import { createBlock, getBlockBySlug, getBlockByWebsiteUrl, updateBlock } from './registry';
import { blockLogoUrl, CITY_BLOCKS, BlockMemberSeed } from './block-seed-data';
import { RegistryCategory } from '@/types/registry';
import { slugify } from '@/lib/urls';

const DDL = [
  `CREATE TABLE IF NOT EXISTS city_blocks (
    id text PRIMARY KEY NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    created_at integer DEFAULT (strftime('%s', 'now')) NOT NULL,
    updated_at integer DEFAULT (strftime('%s', 'now')) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS city_blocks_slug_unique ON city_blocks (slug)`,
  `CREATE TABLE IF NOT EXISTS city_block_members (
    id text PRIMARY KEY NOT NULL,
    block_id text NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    website_url text NOT NULL,
    logo_url text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    app_id text,
    created_at integer DEFAULT (strftime('%s', 'now')) NOT NULL,
    updated_at integer DEFAULT (strftime('%s', 'now')) NOT NULL,
    FOREIGN KEY (block_id) REFERENCES city_blocks(id) ON UPDATE no action ON DELETE no action,
    FOREIGN KEY (app_id) REFERENCES registered_blocks(id) ON UPDATE no action ON DELETE no action
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS city_block_members_block_slug ON city_block_members (block_id, slug)`,
];

let tablesReady: Promise<void> | null = null;

/** Create the city-block tables on the live database. Deploy does not run drizzle migrate. */
export async function ensureCityBlockTables(): Promise<void> {
  if (!tablesReady) {
    tablesReady = (async () => {
      const client = getTursoClient();
      for (const statement of DDL) {
        await client.execute(statement);
      }
    })().catch((error) => {
      tablesReady = null;
      throw error;
    });
  }
  await tablesReady;
}

export interface BlockMemberView {
  slug: string;
  name: string;
  websiteUrl: string;
  logoUrl: string;
}

export interface CityBlockView {
  slug: string;
  name: string;
  members: BlockMemberView[];
}

async function getCityBlockRow(slug: string) {
  const rows = await db.select().from(cityBlocks).where(eq(cityBlocks.slug, slug)).limit(1);
  return rows[0] ?? null;
}

async function ensureCityBlock(slug: string, name: string) {
  const existing = await getCityBlockRow(slug);
  if (existing) {
    if (existing.name !== name) {
      await db
        .update(cityBlocks)
        .set({ name, updatedAt: new Date() })
        .where(eq(cityBlocks.id, existing.id));
    }
    return (await getCityBlockRow(slug))!;
  }
  const now = new Date();
  await db.insert(cityBlocks).values({
    id: uuidv4(),
    slug,
    name,
    createdAt: now,
    updatedAt: now,
  });
  return (await getCityBlockRow(slug))!;
}

export async function getCityBlock(slug: string): Promise<CityBlockView | null> {
  await ensureCityBlockTables();
  const block = await getCityBlockRow(slug);
  if (!block) return null;

  const members = await db
    .select()
    .from(cityBlockMembers)
    .where(eq(cityBlockMembers.blockId, block.id))
    .orderBy(asc(cityBlockMembers.sortOrder), asc(cityBlockMembers.name));

  return {
    slug: block.slug,
    name: block.name,
    members: members.map((member) => ({
      slug: member.slug,
      name: member.name,
      websiteUrl: member.websiteUrl,
      logoUrl: member.logoUrl,
    })),
  };
}

export async function listCityBlocks(): Promise<Array<{ slug: string; name: string; memberCount: number }>> {
  await ensureCityBlockTables();
  const blocks = await db.select().from(cityBlocks).orderBy(asc(cityBlocks.name));
  const listed = [];
  for (const block of blocks) {
    const members = await db
      .select({ id: cityBlockMembers.id })
      .from(cityBlockMembers)
      .where(eq(cityBlockMembers.blockId, block.id));
    listed.push({ slug: block.slug, name: block.name, memberCount: members.length });
  }
  return listed;
}

export interface RegisterOnBlockInput {
  blockSlug: string;
  name: string;
  websiteUrl: string;
  logoUrl: string;
  slug?: string;
  description?: string;
  category?: RegistryCategory;
  tags?: string[];
  accentColor?: string;
  sortOrder?: number;
}

/**
 * Register an app on a city block. Creates the catalog listing when the website
 * is not already in the registry, and stores the member's name, site, and logo.
 */
export async function registerAppOnBlock(input: RegisterOnBlockInput): Promise<CityBlockView | null> {
  await ensureCityBlockTables();
  const block = await getCityBlockRow(input.blockSlug);
  if (!block) return null;

  const name = input.name.trim();
  const websiteUrl = input.websiteUrl.trim();
  const logoUrl = input.logoUrl.trim();
  const slug = (input.slug || slugify(name)).trim();
  const now = new Date();

  const existingMember = (
    await db
      .select()
      .from(cityBlockMembers)
      .where(and(eq(cityBlockMembers.blockId, block.id), eq(cityBlockMembers.slug, slug)))
      .limit(1)
  )[0];

  if (existingMember && existingMember.websiteUrl.replace(/\/$/, '') !== websiteUrl.replace(/\/$/, '')) {
    const previous = await getBlockByWebsiteUrl(existingMember.websiteUrl);
    if (previous) {
      await updateBlock(previous.slug, { websiteUrl, iconUrl: logoUrl, name });
    }
  }

  let app = await getBlockByWebsiteUrl(websiteUrl);
  if (!app) {
    const created = await createBlock({
      name,
      websiteUrl,
      description: input.description,
      iconUrl: logoUrl,
      category: input.category ?? 'other',
      tags: input.tags,
      accentColor: input.accentColor,
    });
    app = await getBlockBySlug(created.slug);
  } else if (app.iconUrl !== logoUrl) {
    await updateBlock(app.slug, { iconUrl: logoUrl });
    app = await getBlockBySlug(app.slug);
  }

  if (existingMember) {
    await db
      .update(cityBlockMembers)
      .set({
        name,
        websiteUrl,
        logoUrl,
        sortOrder: input.sortOrder ?? existingMember.sortOrder,
        appId: app?.id ?? existingMember.appId,
        updatedAt: now,
      })
      .where(eq(cityBlockMembers.id, existingMember.id));
  } else {
    await db.insert(cityBlockMembers).values({
      id: uuidv4(),
      blockId: block.id,
      slug,
      name,
      websiteUrl,
      logoUrl,
      sortOrder: input.sortOrder ?? 0,
      appId: app?.id ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }

  return getCityBlock(input.blockSlug);
}

async function upsertSeedMember(blockSlug: string, member: BlockMemberSeed, sortOrder: number) {
  await registerAppOnBlock({
    blockSlug,
    slug: member.slug,
    name: member.name,
    websiteUrl: member.websiteUrl,
    logoUrl: blockLogoUrl(member.logoFile),
    description: member.description,
    category: member.category,
    tags: member.tags,
    accentColor: member.accentColor,
    sortOrder,
  });
}

export async function seedCityBlocks(): Promise<void> {
  await ensureCityBlockTables();
  for (const block of CITY_BLOCKS) {
    await ensureCityBlock(block.slug, block.name);
    for (let index = 0; index < block.members.length; index += 1) {
      await upsertSeedMember(block.slug, block.members[index], index);
    }
  }
}
