import {
  CatalogApp,
  CatalogSection,
  CATALOG_SECTION_ORDER,
  CATEGORY_DEFAULT_COLOR,
  CATEGORY_DEFAULT_EMOJI,
  CATEGORY_SECTION_LABELS,
  RegistryBlockView,
} from '@/types/registry';

export function toCatalogApp(block: RegistryBlockView): CatalogApp {
  return {
    id: block.slug,
    slug: block.slug,
    name: block.name,
    description: block.description || '',
    url: block.websiteUrl,
    icon: block.emoji || CATEGORY_DEFAULT_EMOJI[block.category],
    iconUrl: block.iconUrl,
    color: block.accentColor || CATEGORY_DEFAULT_COLOR[block.category],
    category: block.category,
    integrationLevel: block.integrationLevel,
    featured: !!block.featuredAt,
  };
}

export function buildCatalog(blocks: RegistryBlockView[]): CatalogSection[] {
  const featured = blocks.filter((block) => block.featuredAt);
  const featuredIds = new Set(featured.map((block) => block.id));
  const byCategory = new Map<string, CatalogApp[]>();

  for (const block of blocks) {
    if (featuredIds.has(block.id)) continue;
    const list = byCategory.get(block.category) ?? [];
    list.push(toCatalogApp(block));
    byCategory.set(block.category, list);
  }

  const sections: CatalogSection[] = [];

  for (const id of CATALOG_SECTION_ORDER) {
    if (id === 'featured') {
      if (featured.length > 0) {
        sections.push({
          id: 'featured',
          title: 'Featured',
          data: featured.map(toCatalogApp),
        });
      }
      continue;
    }

    const data = byCategory.get(id);
    if (data && data.length > 0) {
      sections.push({
        id,
        title: CATEGORY_SECTION_LABELS[id],
        data,
      });
    }
  }

  return sections;
}
