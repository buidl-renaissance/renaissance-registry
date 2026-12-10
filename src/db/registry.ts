import { v4 as uuidv4 } from 'uuid';
import { and, desc, eq, like, or, sql } from 'drizzle-orm';
import { db } from './drizzle';
import {
  registeredBlocks,
  RegistryCategory,
  IntegrationLevel,
  BlockStatus,
  RegisteredBlock,
} from './schema';
import { parseJsonArray, slugify } from '@/lib/urls';
import { ProtocolId } from '@/lib/protocols';
import { RegistryBlockView } from '@/types/registry';

export type { RegistryBlockView };

export function toBlockView(row: RegisteredBlock): RegistryBlockView {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    websiteUrl: row.websiteUrl,
    iconUrl: row.iconUrl,
    emoji: row.emoji,
    category: row.category,
    tags: parseJsonArray(row.tags),
    accentColor: row.accentColor,
    integrationLevel: row.integrationLevel,
    connectedProtocols: parseJsonArray(row.connectedProtocols),
    ownerUserId: row.ownerUserId,
    ownerName: row.ownerName,
    submittedByUserId: row.submittedByUserId,
    status: row.status,
    featuredAt: row.featuredAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    isClaimed: !!row.ownerUserId,
  };
}

async function uniqueSlug(base: string): Promise<string> {
  const root = slugify(base) || 'app';
  let candidate = root;
  let n = 2;
  while (true) {
    const existing = await db
      .select({ id: registeredBlocks.id })
      .from(registeredBlocks)
      .where(eq(registeredBlocks.slug, candidate))
      .limit(1);
    if (existing.length === 0) return candidate;
    candidate = `${root}-${n}`;
    n += 1;
  }
}

export async function countPublishedBlocks(): Promise<number> {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(registeredBlocks)
    .where(eq(registeredBlocks.status, 'published'));
  return Number(result[0]?.count ?? 0);
}

export interface BrowseOptions {
  q?: string;
  category?: RegistryCategory;
  integrationLevel?: IntegrationLevel;
  includePending?: boolean;
}

export async function browseBlocks(options: BrowseOptions = {}): Promise<RegistryBlockView[]> {
  const conditions = [];

  if (!options.includePending) {
    conditions.push(eq(registeredBlocks.status, 'published'));
  }

  if (options.category) {
    conditions.push(eq(registeredBlocks.category, options.category));
  }

  if (options.integrationLevel) {
    conditions.push(eq(registeredBlocks.integrationLevel, options.integrationLevel));
  }

  if (options.q) {
    const term = `%${options.q.toLowerCase()}%`;
    conditions.push(
      or(
        like(sql`lower(${registeredBlocks.name})`, term),
        like(sql`lower(${registeredBlocks.description})`, term),
        like(sql`lower(${registeredBlocks.websiteUrl})`, term)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select()
    .from(registeredBlocks)
    .where(where)
    .orderBy(desc(registeredBlocks.featuredAt), desc(registeredBlocks.createdAt));

  return rows.map(toBlockView);
}

export async function getBlockBySlug(slug: string): Promise<RegisteredBlock | null> {
  const rows = await db
    .select()
    .from(registeredBlocks)
    .where(eq(registeredBlocks.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}

export async function getBlockByWebsiteUrl(websiteUrl: string): Promise<RegisteredBlock | null> {
  const normalized = websiteUrl.replace(/\/$/, '').toLowerCase();
  const rows = await db.select().from(registeredBlocks);
  return (
    rows.find((row) => row.websiteUrl.replace(/\/$/, '').toLowerCase() === normalized) ?? null
  );
}

export async function getBlocksForUser(userId: string): Promise<RegistryBlockView[]> {
  const rows = await db
    .select()
    .from(registeredBlocks)
    .where(
      or(eq(registeredBlocks.ownerUserId, userId), eq(registeredBlocks.submittedByUserId, userId))
    )
    .orderBy(desc(registeredBlocks.updatedAt));
  return rows.map(toBlockView);
}

export interface CreateBlockInput {
  name: string;
  websiteUrl: string;
  description?: string;
  iconUrl?: string;
  emoji?: string;
  category?: RegistryCategory;
  tags?: string[];
  accentColor?: string;
  ownerEmail?: string;
  ownerName?: string;
  submittedByUserId?: string;
  claimAsOwner?: boolean;
  featured?: boolean;
  integrationLevel?: IntegrationLevel;
  connectedProtocols?: ProtocolId[];
  slug?: string;
}

export async function createBlock(input: CreateBlockInput): Promise<RegistryBlockView> {
  const now = new Date();
  const id = uuidv4();
  const slug = input.slug || (await uniqueSlug(input.name));
  const claimAsOwner = !!input.claimAsOwner && !!input.submittedByUserId;
  const protocols = input.connectedProtocols ?? [];
  const integrationLevel: IntegrationLevel =
    input.integrationLevel ??
    (protocols.length > 0 ? 'connected' : claimAsOwner ? 'claimed' : 'website');

  const row = {
    id,
    slug,
    name: input.name.trim(),
    description: input.description?.trim() || null,
    websiteUrl: input.websiteUrl.trim(),
    iconUrl: input.iconUrl?.trim() || null,
    emoji: input.emoji?.trim() || null,
    category: input.category ?? 'other',
    tags: JSON.stringify(input.tags ?? []),
    accentColor: input.accentColor || null,
    integrationLevel,
    connectedProtocols: JSON.stringify(protocols),
    submittedByUserId: input.submittedByUserId || null,
    ownerUserId: claimAsOwner ? input.submittedByUserId! : null,
    ownerEmail: input.ownerEmail?.trim() || null,
    ownerName: input.ownerName?.trim() || null,
    claimToken: claimAsOwner ? null : uuidv4(),
    claimedAt: claimAsOwner ? now : null,
    status: 'published' as BlockStatus,
    featuredAt: input.featured ? now : null,
    createdAt: now,
    updatedAt: now,
  };

  await db.insert(registeredBlocks).values(row);
  return toBlockView(row as RegisteredBlock);
}

export async function claimBlock(slug: string, userId: string, ownerName?: string): Promise<RegisteredBlock | null> {
  const existing = await getBlockBySlug(slug);
  if (!existing) return null;
  if (existing.ownerUserId && existing.ownerUserId !== userId) return null;

  const now = new Date();
  const nextLevel: IntegrationLevel =
    existing.integrationLevel === 'connected' ? 'connected' : 'claimed';

  await db
    .update(registeredBlocks)
    .set({
      ownerUserId: userId,
      ownerName: ownerName || existing.ownerName,
      claimedAt: existing.claimedAt ?? now,
      claimToken: null,
      integrationLevel: nextLevel,
      updatedAt: now,
    })
    .where(eq(registeredBlocks.id, existing.id));

  return getBlockBySlug(slug);
}

export async function updateBlock(
  slug: string,
  patch: Partial<{
    name: string;
    websiteUrl: string;
    description: string | null;
    iconUrl: string | null;
    emoji: string | null;
    category: RegistryCategory;
    tags: string[];
    ownerEmail: string | null;
    ownerName: string | null;
    status: BlockStatus;
  }>
): Promise<RegisteredBlock | null> {
  const existing = await getBlockBySlug(slug);
  if (!existing) return null;

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (patch.name !== undefined) updateData.name = patch.name;
  if (patch.websiteUrl !== undefined) updateData.websiteUrl = patch.websiteUrl.trim();
  if (patch.description !== undefined) updateData.description = patch.description;
  if (patch.iconUrl !== undefined) updateData.iconUrl = patch.iconUrl;
  if (patch.emoji !== undefined) updateData.emoji = patch.emoji;
  if (patch.category !== undefined) updateData.category = patch.category;
  if (patch.tags !== undefined) updateData.tags = JSON.stringify(patch.tags);
  if (patch.ownerEmail !== undefined) updateData.ownerEmail = patch.ownerEmail;
  if (patch.ownerName !== undefined) updateData.ownerName = patch.ownerName;
  if (patch.status !== undefined) updateData.status = patch.status;

  await db.update(registeredBlocks).set(updateData).where(eq(registeredBlocks.id, existing.id));
  return getBlockBySlug(slug);
}

export async function connectProtocol(slug: string, protocolId: ProtocolId): Promise<RegisteredBlock | null> {
  const existing = await getBlockBySlug(slug);
  if (!existing) return null;

  const current = parseJsonArray(existing.connectedProtocols);
  if (!current.includes(protocolId)) current.push(protocolId);

  await db
    .update(registeredBlocks)
    .set({
      connectedProtocols: JSON.stringify(current),
      integrationLevel: 'connected',
      updatedAt: new Date(),
    })
    .where(eq(registeredBlocks.id, existing.id));

  return getBlockBySlug(slug);
}

export async function disconnectProtocol(slug: string, protocolId: ProtocolId): Promise<RegisteredBlock | null> {
  const existing = await getBlockBySlug(slug);
  if (!existing) return null;

  const current = parseJsonArray(existing.connectedProtocols).filter((id) => id !== protocolId);
  const nextLevel: IntegrationLevel = current.length > 0
    ? 'connected'
    : existing.ownerUserId
      ? 'claimed'
      : 'website';

  await db
    .update(registeredBlocks)
    .set({
      connectedProtocols: JSON.stringify(current),
      integrationLevel: nextLevel,
      updatedAt: new Date(),
    })
    .where(eq(registeredBlocks.id, existing.id));

  return getBlockBySlug(slug);
}
