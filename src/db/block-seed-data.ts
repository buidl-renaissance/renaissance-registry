import { RegistryCategory } from '@/types/registry';

/** Public origin that serves /block-logos. Member sites load these images. */
export const REGISTRY_PUBLIC_ORIGIN = 'https://registry.builddetroit.xyz';

export function blockLogoUrl(filename: string): string {
  return `${REGISTRY_PUBLIC_ORIGIN}/block-logos/${filename}`;
}

/**
 * Set after the Michigan Glass Project site is deployed.
 * Sites exclude themselves by member slug, so a host mismatch does not list them twice.
 */
export const MICHIGAN_GLASS_WEBSITE = 'https://michigan-glass-project.vercel.app/';

export interface BlockMemberSeed {
  slug: string;
  name: string;
  websiteUrl: string;
  /** File in public/block-logos, served from the registry. */
  logoFile: string;
  description: string;
  category: RegistryCategory;
  tags?: string[];
  accentColor?: string;
}

export interface CityBlockSeed {
  slug: string;
  name: string;
  members: BlockMemberSeed[];
}

export const CITY_BLOCKS: CityBlockSeed[] = [
  {
    slug: 'russell-industrial-center',
    name: 'Russell Industrial Center',
    members: [
      {
        slug: 'zenith-studio-wellness',
        name: 'Zenith Studio Wellness',
        websiteUrl: 'https://zenith-studio-wellness.vercel.app/',
        logoFile: 'zenith-studio-wellness.jpg',
        description:
          'Immersive sound baths and rest therapy at the Russell Industrial Center (1600 Clay St, Building 1, Suite 144). Book events and private sessions.',
        category: 'fitness',
        tags: ['sound-bath', 'wellness', 'russell-industrial-center'],
        accentColor: '#FF3DE2',
      },
      {
        slug: 'detroit-media-vault',
        name: 'Detroit Media Vault',
        websiteUrl: 'https://detroit-media-vault.vercel.app/',
        logoFile: 'detroit-media-vault.jpg',
        description:
          'Located in Detroit’s historic Russell Industrial Center, Detroit Media Vault is a book and physical media store with a continually refreshed stock of over 25,000 items. Books for $1 or less.',
        category: 'other',
        tags: ['books', 'media', 'russell-industrial-center'],
        accentColor: '#FC7854',
      },
      {
        slug: 'easy-day-boxing-gym',
        name: 'Easy Day Boxing Gym',
        websiteUrl: 'https://easy-day-boxing-gym.vercel.app/',
        logoFile: 'easy-day-boxing-gym.jpg',
        description:
          'Strength meets strategy, and movement fuels mindset. Russell Industrial Complex, 1600 Clay St, Building 1, Unit 136, Detroit, MI 48211.',
        category: 'fitness',
        tags: ['boxing', 'russell-industrial-center'],
        accentColor: '#F5C518',
      },
      {
        slug: 'michigan-glass-project',
        name: 'Michigan Glass Project',
        websiteUrl: MICHIGAN_GLASS_WEBSITE,
        logoFile: 'michigan-glass-project.png',
        description:
          'A live art, glassblowing, and music festival in Detroit. Founded in 2012 as a community of artists creating art that gives back. The 2024 festival schedule lists June 21–23 at the Russell Industrial Center.',
        category: 'arts',
        tags: ['glass', 'music', 'russell-industrial-center'],
        accentColor: '#1AA6A6',
      },
    ],
  },
];
