export const REGISTRY_CATEGORIES = [
  'events',
  'community',
  'arts',
  'music',
  'games',
  'food',
  'fitness',
  'tools',
  'other',
] as const;
export type RegistryCategory = (typeof REGISTRY_CATEGORIES)[number];

export const INTEGRATION_LEVELS = ['website', 'claimed', 'connected'] as const;
export type IntegrationLevel = (typeof INTEGRATION_LEVELS)[number];

export const BLOCK_STATUSES = ['pending', 'published', 'archived'] as const;
export type BlockStatus = (typeof BLOCK_STATUSES)[number];

export interface RegistryBlockView {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  websiteUrl: string;
  iconUrl: string | null;
  emoji: string | null;
  category: RegistryCategory;
  tags: string[];
  accentColor: string | null;
  integrationLevel: IntegrationLevel;
  connectedProtocols: string[];
  ownerUserId: string | null;
  ownerName: string | null;
  submittedByUserId: string | null;
  status: BlockStatus;
  featuredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  isClaimed: boolean;
}

export const CATEGORY_SECTION_LABELS: Record<RegistryCategory, string> = {
  events: 'Events',
  community: 'Community & Tech',
  arts: 'Arts & Culture',
  music: 'Music',
  games: 'Gaming & Entertainment',
  food: 'Food',
  fitness: 'Fitness & Wellness',
  tools: 'Tools',
  other: 'More',
};

export const CATEGORY_DEFAULT_EMOJI: Record<RegistryCategory, string> = {
  events: '📅',
  community: '🤝',
  arts: '🎨',
  music: '🎵',
  games: '🎮',
  food: '🍽️',
  fitness: '💪',
  tools: '🛠️',
  other: '📦',
};

export const CATEGORY_DEFAULT_COLOR: Record<RegistryCategory, string> = {
  events: '#6366F1',
  community: '#7C3AED',
  arts: '#EC4899',
  music: '#0D0D12',
  games: '#059669',
  food: '#F59E0B',
  fitness: '#DC2626',
  tools: '#8B5CF6',
  other: '#6B7280',
};

export const CATALOG_SECTION_ORDER: Array<'featured' | RegistryCategory> = [
  'featured',
  'community',
  'arts',
  'music',
  'games',
  'fitness',
  'food',
  'events',
  'tools',
  'other',
];

export interface CatalogApp {
  id: string;
  slug: string;
  name: string;
  description: string;
  url: string;
  icon: string;
  iconUrl: string | null;
  color: string;
  category: RegistryCategory;
  integrationLevel: IntegrationLevel;
  featured: boolean;
}

export interface CatalogSection {
  id: string;
  title: string;
  data: CatalogApp[];
}
