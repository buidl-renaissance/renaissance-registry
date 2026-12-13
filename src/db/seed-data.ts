import { RegistryCategory } from '@/types/registry';
import { ProtocolId } from '@/lib/protocols';
import { blockLogoUrl, MICHIGAN_GLASS_WEBSITE } from './block-seed-data';

export interface SeedListing {
  name: string;
  websiteUrl: string;
  /** Earlier URLs for this listing; an existing row at one of these is moved to `websiteUrl` instead of duplicated. */
  previousWebsiteUrls?: string[];
  description: string;
  category: RegistryCategory;
  tags?: string[];
  accentColor?: string;
  emoji?: string;
  iconUrl?: string;
  featured?: boolean;
  integrationLevel?: 'website' | 'claimed' | 'connected';
  connectedProtocols?: ProtocolId[];
}

export const SEED_LISTINGS: SeedListing[] = [
  {
    name: 'Events',
    websiteUrl: 'https://events.builddetroit.xyz/',
    description: 'Discover what’s happening in Detroit. Browse upcoming events, concerts, and community gatherings.',
    category: 'events',
    tags: ['detroit', 'calendar'],
    accentColor: '#6366F1',
    emoji: '📅',
    featured: true,
    integrationLevel: 'connected',
    connectedProtocols: ['auth', 'events'],
  },
  {
    name: 'DJQ',
    websiteUrl: 'https://djq.builddetroit.xyz/dashboard',
    description: 'Your city’s dopest open decks experience — tap in for a 20-minute set, link up for back-to-backs.',
    category: 'music',
    tags: ['dj', 'music'],
    accentColor: '#0D0D12',
    emoji: '🎧',
    featured: true,
    integrationLevel: 'connected',
    connectedProtocols: ['auth'],
  },
  {
    name: 'Co.Lab',
    websiteUrl: 'https://co.lab.builddetroit.xyz/',
    description: 'Turn conversations into collaborations with voice-first project planning for creative teams.',
    category: 'tools',
    tags: ['collab'],
    accentColor: '#8B5CF6',
    emoji: '🤝',
    featured: true,
    integrationLevel: 'connected',
    connectedProtocols: ['auth', 'collab'],
  },
  {
    name: 'Linked',
    websiteUrl: 'https://linked.builddetroit.xyz/',
    description: 'Connect with Detroit’s professional network and build meaningful relationships.',
    category: 'community',
    tags: ['network'],
    accentColor: '#0A66C2',
    emoji: '🔗',
    featured: true,
    integrationLevel: 'connected',
    connectedProtocols: ['auth', 'people'],
  },
  {
    name: 'People',
    websiteUrl: 'https://people.builddetroit.xyz/',
    description: 'Find and connect with people in Detroit.',
    category: 'community',
    accentColor: '#6366F1',
    emoji: '👤',
    featured: true,
    integrationLevel: 'connected',
    connectedProtocols: ['auth', 'people'],
  },
  {
    name: 'Gloabi',
    websiteUrl: 'https://gloabi-chat.vercel.app/',
    description: 'Connect and chat with the community. Join conversations and stay connected.',
    category: 'community',
    tags: ['chat'],
    accentColor: '#6366F1',
    emoji: '💬',
    featured: true,
  },
  {
    name: 'Art Night Detroit',
    websiteUrl: 'https://artnightdetroit.com',
    description: 'A celebration of galleries, studios, and creative spaces across Detroit.',
    category: 'arts',
    accentColor: '#4338CA',
    emoji: '🌙',
    featured: true,
  },
  {
    name: 'Art Detroit Now',
    websiteUrl: 'https://www.artdetroitnow.com/',
    description: 'Discover contemporary art events and exhibitions happening across Detroit.',
    category: 'arts',
    accentColor: '#EC4899',
    emoji: '🖼️',
  },
  {
    name: 'ArtClvb',
    websiteUrl: 'https://www.artclvb.xyz/',
    description: 'A creative community platform connecting artists and art lovers in Detroit.',
    category: 'arts',
    accentColor: '#10B981',
    emoji: '🎨',
  },
  {
    name: 'Heidelberg Project',
    websiteUrl: 'https://www.heidelberg.org/',
    description: 'An outdoor art environment on Detroit’s east side, transforming a neighborhood through art.',
    category: 'arts',
    accentColor: '#10B981',
    emoji: '🏠',
  },
  {
    name: 'Detroit Institute of Arts',
    websiteUrl: 'https://dia.org/',
    description: 'One of the largest and most significant art collections in the United States.',
    category: 'arts',
    accentColor: '#3B82F6',
    emoji: '🏛️',
  },
  {
    name: 'Beacon HQ',
    websiteUrl: 'https://www.thebeaconhq.com/',
    description: 'Detroit’s premier gaming and esports venue.',
    category: 'games',
    accentColor: '#059669',
    emoji: '🎮',
  },
  {
    name: 'Collector Quest',
    websiteUrl: 'https://collectorquest.ai',
    description: 'An AI-powered collectibles discovery and trading experience.',
    category: 'games',
    accentColor: '#3B82F6',
    emoji: '🏆',
  },
  {
    name: 'Game Night',
    websiteUrl: 'https://games.builddetroit.xyz/play',
    description: 'Play games with the Detroit community.',
    category: 'games',
    accentColor: '#6366F1',
    emoji: '🎲',
  },
  {
    name: 'Citizen Yoga',
    websiteUrl: 'https://citizenyogastudio.com',
    description: 'Alignment-based yoga classes including Vinyasa, Slow Burn, and Restore.',
    category: 'fitness',
    accentColor: '#7C3AED',
    emoji: '🧘',
  },
  {
    name: 'Dyno Detroit',
    websiteUrl: 'https://dynodetroit.com',
    description: 'Detroit’s premier rock climbing gym for all skill levels.',
    category: 'fitness',
    accentColor: '#DC2626',
    emoji: '🧗',
  },
  {
    name: 'Zenith Studio Wellness',
    websiteUrl: 'https://zenith-studio-wellness.vercel.app/',
    previousWebsiteUrls: ['https://zenithstudiowellness.com/events-%26-private-bookings'],
    description: 'Immersive sound baths and rest therapy at the Russell Industrial Center (1600 Clay St, Building 1, Suite 144). Book events and private sessions.',
    category: 'fitness',
    tags: ['sound-bath', 'wellness', 'russell-industrial-center'],
    accentColor: '#FF3DE2',
    emoji: '🔔',
    iconUrl: 'https://registry.builddetroit.xyz/block-logos/zenith-studio-wellness.jpg',
  },
  {
    name: 'Parking',
    websiteUrl: 'https://buymyspot.com/detroit',
    description: 'Find and reserve parking spots in Detroit.',
    category: 'tools',
    accentColor: '#10B981',
    emoji: '🅿️',
  },
  {
    name: 'Detroit Media Vault',
    websiteUrl: 'https://detroit-media-vault.vercel.app/',
    description:
      'Located in Detroit’s historic Russell Industrial Center, Detroit Media Vault is a book and physical media store with a continually refreshed stock of over 25,000 items. Books for $1 or less.',
    category: 'other',
    tags: ['books', 'media', 'russell-industrial-center'],
    accentColor: '#FC7854',
    iconUrl: blockLogoUrl('detroit-media-vault.jpg'),
  },
  {
    name: 'Easy Day Boxing Gym',
    websiteUrl: 'https://easy-day-boxing-gym.vercel.app/',
    description:
      'Strength meets strategy, and movement fuels mindset. Russell Industrial Complex, 1600 Clay St, Building 1, Unit 136, Detroit, MI 48211.',
    category: 'fitness',
    tags: ['boxing', 'russell-industrial-center'],
    accentColor: '#F5C518',
    iconUrl: blockLogoUrl('easy-day-boxing-gym.jpg'),
  },
  {
    name: 'Michigan Glass Project',
    websiteUrl: MICHIGAN_GLASS_WEBSITE,
    description:
      'A live art, glassblowing, and music festival in Detroit. Founded in 2012 as a community of artists creating art that gives back. The 2024 festival schedule lists June 21–23 at the Russell Industrial Center.',
    category: 'arts',
    tags: ['glass', 'music', 'russell-industrial-center'],
    accentColor: '#1AA6A6',
    iconUrl: blockLogoUrl('michigan-glass-project.png'),
  },
  {
    name: 'Black Heart Gallery',
    websiteUrl: 'https://black-heart-gallery.vercel.app/',
    previousWebsiteUrls: ['https://theblackheartgallery.com/'],
    description:
      'Black Heart Gallery is an industrial contemporary fine art gallery and creative health and wellness space in Detroit. 1600 Clay St., #101. Hours: by appointment only.',
    category: 'arts',
    tags: ['gallery', 'russell-industrial-center'],
    accentColor: '#111111',
    iconUrl: blockLogoUrl('black-heart-gallery.jpg'),
  },
  {
    name: 'Detroit Urban Artifacts',
    websiteUrl: 'https://detroit-urban-artifacts.vercel.app/',
    previousWebsiteUrls: ['https://www.detroiturbanartifacts.com/'],
    description:
      'Antiques, vintage, and architectural salvage inside the Russell Industrial Center. 1600 Clay Street, #119, Detroit. Friday through Sunday, 10–6.',
    category: 'other',
    tags: ['antiques', 'salvage', 'russell-industrial-center'],
    iconUrl: blockLogoUrl('detroit-urban-artifacts.jpg'),
  },
  {
    name: 'What Up Doe Certified',
    websiteUrl: 'https://what-up-doe-certified.vercel.app/',
    description:
      'Clothing shop at the Russell Industrial Center, Building 1, unit 1-115, 1600 Clay, Detroit.',
    category: 'other',
    tags: ['clothing', 'russell-industrial-center'],
    iconUrl: blockLogoUrl('what-up-doe-certified.png'),
  },
  {
    name: 'BJ Stern',
    websiteUrl: 'https://bj-stern.vercel.app/',
    description:
      'Detroit mixed-media artist. Russell Industrial Center, Building 2, unit 2-323, 1600 Clay Street.',
    category: 'arts',
    tags: ['art', 'russell-industrial-center'],
    iconUrl: blockLogoUrl('bj-stern.jpg'),
  },
  {
    name: 'Detroit Pot Shop',
    websiteUrl: 'https://pot-shop-dusky.vercel.app/',
    description:
      'Sydni Oliver’s ceramic studio. Russell Industrial Center, Building 2, unit 2-211A, 1600 Clay Street, Detroit.',
    category: 'arts',
    tags: ['ceramics', 'russell-industrial-center'],
    iconUrl: blockLogoUrl('pot-shop.png'),
  },
  {
    name: "Ape's Clubhouse",
    websiteUrl: 'https://apes-clubhouse.vercel.app/',
    description:
      'Jungle themed fitness classes. Russell Industrial Center, Building 2, unit 204, 1600 Clay Street, Detroit.',
    category: 'fitness',
    tags: ['fitness', 'russell-industrial-center'],
    iconUrl: blockLogoUrl('apes-clubhouse.png'),
  },
  {
    name: 'Go Take Media',
    websiteUrl: 'https://go-take-media.vercel.app/',
    previousWebsiteUrls: ['https://www.gotakemedia.com/'],
    description:
      'Detroit creative agency and production studio. Russell Industrial Center, Building 1, unit 1-404.',
    category: 'other',
    tags: ['production', 'russell-industrial-center'],
    iconUrl: blockLogoUrl('go-take-media.webp'),
  },
];
