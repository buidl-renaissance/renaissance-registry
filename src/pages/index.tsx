import React, { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import styled from 'styled-components';
import { Layout } from '@/components/Layout';
import { BlockCard } from '@/components/BlockCard';
import { RegistryBlockView, REGISTRY_CATEGORIES, INTEGRATION_LEVELS } from '@/types/registry';
import { INTEGRATION_LADDER } from '@/lib/protocols';

const APP_NAME = 'Registry';
const APP_TAGLINE = 'Website first. App Block next.';

const CATEGORY_LABELS: Record<string, string> = {
  events: 'Events',
  community: 'Community',
  arts: 'Arts',
  music: 'Music',
  games: 'Games',
  food: 'Food',
  fitness: 'Fitness',
  tools: 'Tools',
  other: 'Other',
};

export default function HomePage() {
  const [blocks, setBlocks] = useState<RegistryBlockView[]>([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category) params.set('category', category);
    if (level) params.set('integrationLevel', level);
    const query = params.toString();

    setLoading(true);
    fetch(`/api/registry${query ? `?${query}` : ''}`)
      .then((res) => res.json())
      .then((data) => setBlocks(data.blocks || []))
      .catch(() => setBlocks([]))
      .finally(() => setLoading(false));
  }, [q, category, level]);

  const counts = useMemo(() => {
    const byLevel = { website: 0, claimed: 0, connected: 0 };
    for (const block of blocks) byLevel[block.integrationLevel] += 1;
    return byLevel;
  }, [blocks]);

  return (
    <>
      <Head>
        <title>{`${APP_NAME} — App Blocks`}</title>
        <meta
          name="description"
          content="Add websites to the Renaissance City registry. Grow them into App Blocks over time."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <Layout>
        <Hero>
          <Eyebrow>{APP_TAGLINE}</Eyebrow>
          <Headline>A registry for App Blocks</Headline>
          <Lead>
            Most listings start as regular websites. Owners can claim them, then
            connect Renaissance protocols — auth, events, people, collab — when
            they&apos;re ready.
          </Lead>
        </Hero>

        <Ladder>
          {INTEGRATION_LADDER.map((step, i) => (
            <LadderStep key={step.level}>
              <LadderIndex>{i + 1}</LadderIndex>
              <div>
                <LadderLabel>{step.label}</LadderLabel>
                <LadderBlurb>{step.blurb}</LadderBlurb>
              </div>
            </LadderStep>
          ))}
        </Ladder>

        <Filters>
          <Search
            type="search"
            placeholder="Search name, description, or URL"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {REGISTRY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </Select>
          <Select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">All stages</option>
            {INTEGRATION_LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
        </Filters>

        <MetaRow>
          {loading ? 'Loading…' : `${blocks.length} listing${blocks.length === 1 ? '' : 's'}`}
          {!loading && (
            <Quiet>
              {counts.website} websites · {counts.claimed} claimed · {counts.connected} connected
            </Quiet>
          )}
        </MetaRow>

        <Grid>
          {blocks.map((block) => (
            <BlockCard key={block.id} block={block} />
          ))}
        </Grid>

        {!loading && blocks.length === 0 && (
          <Empty>Nothing matches. Add a website to get the registry started.</Empty>
        )}
      </Layout>
    </>
  );
}

const Hero = styled.section`
  margin-bottom: 2rem;
`;

const Eyebrow = styled.p`
  font-family: 'Space Grotesk', sans-serif;
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin: 0 0 0.6rem;
`;

const Headline = styled.h1`
  font-size: clamp(1.8rem, 4vw, 2.4rem);
  margin: 0 0 0.75rem;
`;

const Lead = styled.p`
  font-size: 1.02rem;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 42rem;
  line-height: 1.65;
  margin: 0;
`;

const Ladder = styled.ol`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  margin: 0 0 2rem;
  padding: 0;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

const LadderStep = styled.li`
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
`;

const LadderIndex = styled.span`
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  color: ${({ theme }) => theme.accent};
  width: 1.25rem;
`;

const LadderLabel = styled.div`
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
  margin-bottom: 0.2rem;
`;

const LadderBlurb = styled.div`
  font-size: 0.82rem;
  color: ${({ theme }) => theme.textMuted};
  line-height: 1.45;
`;

const Filters = styled.div`
  display: grid;
  grid-template-columns: 1fr 160px 140px;
  gap: 0.6rem;
  margin-bottom: 1rem;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

const Search = styled.input`
  padding: 0.8rem 0.95rem;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.text};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.accent};
  }
`;

const Select = styled.select`
  padding: 0.8rem 0.75rem;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.text};
`;

const MetaRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textMuted};
  margin-bottom: 1rem;
`;

const Quiet = styled.span`
  text-align: right;
`;

const Grid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const Empty = styled.p`
  color: ${({ theme }) => theme.textMuted};
  text-align: center;
  padding: 3rem 1rem;
`;
