export type ProtocolId = 'auth' | 'events' | 'people' | 'collab';

export interface Protocol {
  id: ProtocolId;
  name: string;
  tagline: string;
  description: string;
  why: string;
  steps: string[];
}

/**
 * Protocols a website owner can grow into.
 * Listings start as websites; these are the next layers of integration.
 */
export const PROTOCOLS: Protocol[] = [
  {
    id: 'auth',
    name: 'Renaissance Auth',
    tagline: 'Open as an App Block with the user already signed in',
    description:
      'Receive the signed-in Renaissance City user in your site so it can run as a mini-app instead of an anonymous website.',
    why: 'This is usually the first protocol. Once auth lands, the listing can live inside Renaissance City instead of bouncing out to a raw URL.',
    steps: [
      'Listen for window.RenaissanceContext or the farcaster:context:ready event.',
      'POST the renaissanceUserId to your backend (or to /api/auth/context if you use the app-block template).',
      'Treat that user as signed in — skip your own login when context is present.',
      'Mark this protocol connected on your registry listing.',
    ],
  },
  {
    id: 'events',
    name: 'Events',
    tagline: 'Publish and read city-wide events',
    description:
      'Share your calendar with the city, or pull upcoming gatherings into your own experience.',
    why: 'Venues, organizers, and community sites stop maintaining a private calendar that nobody else can see.',
    steps: [
      'Expose a public events feed (JSON) from your site, or consume the city Events API.',
      'Map your event fields to the shared Events protocol (title, startsAt, venue, url).',
      'Register your feed URL on this listing.',
    ],
  },
  {
    id: 'people',
    name: 'People',
    tagline: 'Bring connections and profiles into your app',
    description:
      'Use the Renaissance social graph so users do not rebuild their network in every app.',
    why: 'A website that knows who you already know in the city feels like an app, not a brochure.',
    steps: [
      'Request people.connections.read after auth is connected.',
      'Show a user’s existing connections instead of a blank “find friends” screen.',
      'Optionally write new connections back to People.',
    ],
  },
  {
    id: 'collab',
    name: 'Collab',
    tagline: 'Shared tasks and projects across app blocks',
    description:
      'Turn conversations and listings into work that other app blocks can pick up.',
    why: 'Projects should travel with the people, not die in a single site’s inbox.',
    steps: [
      'Connect auth so Collab knows who is acting.',
      'Create or subscribe to projects via the Collab API.',
      'Surface those tasks inside your own UI.',
    ],
  },
];

export function getProtocol(id: string): Protocol | undefined {
  return PROTOCOLS.find((p) => p.id === id);
}

export const INTEGRATION_LADDER: {
  level: 'website' | 'claimed' | 'connected';
  label: string;
  blurb: string;
}[] = [
  {
    level: 'website',
    label: 'Website',
    blurb: 'Listed as a URL. Anyone can open it. No Renaissance protocols yet.',
  },
  {
    level: 'claimed',
    label: 'Claimed',
    blurb: 'An owner has claimed this listing and can update it.',
  },
  {
    level: 'connected',
    label: 'Connected',
    blurb: 'At least one protocol is live — this is becoming a real App Block.',
  },
];
