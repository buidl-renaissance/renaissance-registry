import { sqliteTable, text, integer, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import {
  REGISTRY_CATEGORIES,
  INTEGRATION_LEVELS,
  BLOCK_STATUSES,
  RegistryCategory,
  IntegrationLevel,
  BlockStatus,
} from '../types/registry';

export { REGISTRY_CATEGORIES, INTEGRATION_LEVELS, BLOCK_STATUSES };
export type { RegistryCategory, IntegrationLevel, BlockStatus };

// User roles
export type UserRole = 'user' | 'organizer' | 'admin';

// User status enum values
export const USER_STATUSES = ['active', 'inactive', 'banned'] as const;
export type UserStatus = typeof USER_STATUSES[number];

// Users table
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  renaissanceId: text('renaissanceId').unique(),
  phone: text('phone').unique(),
  email: text('email'),
  username: text('username'),
  name: text('name'),
  pfpUrl: text('pfpUrl'),
  displayName: text('displayName'),
  profilePicture: text('profilePicture'),
  accountAddress: text('accountAddress'),
  pinHash: text('pinHash'),
  failedPinAttempts: integer('failedPinAttempts').default(0),
  lockedAt: integer('lockedAt', { mode: 'timestamp' }),
  status: text('status').$type<UserStatus>().default('active'),
  role: text('role').$type<UserRole>().default('user').notNull(),
  createdAt: integer('createdAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

// ============================================
// Registry
// ============================================

/**
 * Registered app blocks. Most start as a website URL.
 * Owners then claim the listing and connect protocols over time.
 */
export const registeredBlocks = sqliteTable('registered_blocks', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  websiteUrl: text('website_url').notNull(),
  iconUrl: text('icon_url'),
  emoji: text('emoji'),
  category: text('category').$type<RegistryCategory>().notNull().default('other'),
  tags: text('tags'),
  accentColor: text('accent_color'),
  integrationLevel: text('integration_level').$type<IntegrationLevel>().notNull().default('website'),
  connectedProtocols: text('connected_protocols').notNull().default('[]'),
  submittedByUserId: text('submitted_by_user_id').references(() => users.id),
  ownerUserId: text('owner_user_id').references(() => users.id),
  ownerEmail: text('owner_email'),
  ownerName: text('owner_name'),
  claimToken: text('claim_token'),
  claimedAt: integer('claimed_at', { mode: 'timestamp' }),
  status: text('status').$type<BlockStatus>().notNull().default('published'),
  featuredAt: integer('featured_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

export type RegisteredBlock = typeof registeredBlocks.$inferSelect;
export type NewRegisteredBlock = typeof registeredBlocks.$inferInsert;

/**
 * A city block (a place, such as the Russell Industrial Center) that apps can join.
 * Distinct from `registered_blocks`, which are the apps themselves.
 */
export const cityBlocks = sqliteTable('city_blocks', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

export const cityBlockMembers = sqliteTable(
  'city_block_members',
  {
    id: text('id').primaryKey(),
    blockId: text('block_id')
      .notNull()
      .references(() => cityBlocks.id),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    websiteUrl: text('website_url').notNull(),
    logoUrl: text('logo_url').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    appId: text('app_id').references(() => registeredBlocks.id),
    createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
  },
  (table) => [uniqueIndex('city_block_members_block_slug').on(table.blockId, table.slug)]
);

export type CityBlock = typeof cityBlocks.$inferSelect;
export type CityBlockMember = typeof cityBlockMembers.$inferSelect;
