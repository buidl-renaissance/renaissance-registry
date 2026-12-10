import { RegistryCategory } from '@/types/registry';
import { ProtocolId } from '@/lib/protocols';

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
  },
  {
    name: 'Parking',
    websiteUrl: 'https://buymyspot.com/detroit',
    description: 'Find and reserve parking spots in Detroit.',
    category: 'tools',
    accentColor: '#10B981',
    emoji: '🅿️',
  },
];
