import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { Layout } from '@/components/Layout';
import { IntegrationBadge } from '@/components/IntegrationBadge';
import { useUser } from '@/contexts/UserContext';
import { RegistryBlockView } from '@/types/registry';
import { hostnameFromUrl } from '@/lib/urls';
import { INTEGRATION_LADDER, PROTOCOLS, Protocol } from '@/lib/protocols';

export default function BlockDetailPage() {
  const router = useRouter();
  const slug = typeof router.query.slug === 'string' ? router.query.slug : '';
  const { user } = useUser();
  const [block, setBlock] = useState<RegistryBlockView | null>(null);
  const [protocols, setProtocols] = useState<Protocol[]>(PROTOCOLS);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async (currentSlug: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/registry/${currentSlug}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Not found');
        setBlock(null);
        return;
      }
      setBlock(data.block);
      if (data.protocols) setProtocols(data.protocols);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug) load(slug);
  }, [slug]);

  const isOwner = !!(user && block && block.ownerUserId === user.id);

  const claim = async () => {
    setBusy('claim');
    setError(null);
    const res = await fetch(`/api/registry/${slug}/claim`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401) {
        router.push(`/login?redirect=/b/${slug}`);
        return;
      }
      setError(data.error || 'Could not claim');
    } else if (data.block) {
      setBlock(data.block);
    }
    setBusy(null);
  };

  const toggleProtocol = async (protocolId: string, connected: boolean) => {
    setBusy(protocolId);
    setError(null);
    const res = await fetch(`/api/registry/${slug}/protocols`, {
      method: connected ? 'DELETE' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ protocolId }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Could not update protocol');
    else if (data.block) setBlock(data.block);
    setBusy(null);
  };

  if (loading) {
    return (
      <Layout>
        <Head>
          <title>Loading | Registry</title>
        </Head>
        <Quiet>Loading…</Quiet>
      </Layout>
    );
  }

  if (!block) {
    return (
      <Layout>
        <Head>
          <title>Not found | Registry</title>
        </Head>
        <Quiet>{error || 'Listing not found.'}</Quiet>
      </Layout>
    );
  }

  const nextStep = INTEGRATION_LADDER.find(
    (step) =>
      (block.integrationLevel === 'website' && step.level === 'claimed') ||
      (block.integrationLevel === 'claimed' && step.level === 'connected')
  );

  return (
    <>
      <Head>
        <title>{`${block.name} | Registry`}</title>
        <meta name="description" content={block.description || block.name} />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <Layout>
        <Hero>
          <IconWrap $color={block.accentColor || undefined}>
            {block.iconUrl ? <Icon src={block.iconUrl} alt="" /> : block.name.slice(0, 1)}
          </IconWrap>
          <HeroText>
            <TitleRow>
              <h1>{block.name}</h1>
              <IntegrationBadge level={block.integrationLevel} />
            </TitleRow>
            <Host>{hostnameFromUrl(block.websiteUrl)}</Host>
            {block.description && <Lead>{block.description}</Lead>}
            <Actions>
              <Primary href={block.websiteUrl} target="_blank" rel="noreferrer">
                Open website
              </Primary>
              {!block.isClaimed && (
                <Secondary type="button" onClick={claim} disabled={busy === 'claim'}>
                  {busy === 'claim' ? 'Claiming…' : 'This is my site'}
                </Secondary>
              )}
              {isOwner && <OwnerTag>You own this listing</OwnerTag>}
            </Actions>
          </HeroText>
        </Hero>

        {error && <ErrorBox>{error}</ErrorBox>}

        <Section>
          <h2>Integration path</h2>
          <Path>
            {INTEGRATION_LADDER.map((step) => {
              const reached =
                step.level === 'website' ||
                (step.level === 'claimed' && block.isClaimed) ||
                (step.level === 'connected' && block.integrationLevel === 'connected');
              return (
                <PathStep key={step.level} $active={reached}>
                  <strong>{step.label}</strong>
                  <span>{step.blurb}</span>
                </PathStep>
              );
            })}
          </Path>
          {nextStep && (
            <Nudge>
              Next: {nextStep.level === 'claimed'
                ? 'claim this listing so you can update it and connect protocols.'
                : 'connect a protocol so this listing behaves like an App Block, not just a link.'}
            </Nudge>
          )}
        </Section>

        <Section>
          <h2>Protocols</h2>
          <ProtocolGrid>
            {protocols.map((protocol) => {
              const connected = block.connectedProtocols.includes(protocol.id);
              return (
                <ProtocolCard key={protocol.id} $connected={connected}>
                  <ProtocolHead>
                    <div>
                      <ProtocolName>{protocol.name}</ProtocolName>
                      <ProtocolTag>{protocol.tagline}</ProtocolTag>
                    </div>
                    {connected && <On>Connected</On>}
                  </ProtocolHead>
                  <p>{protocol.description}</p>
                  <Why>{protocol.why}</Why>
                  {isOwner && (
                    <>
                      <Steps>
                        {protocol.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </Steps>
                      <Secondary
                        type="button"
                        onClick={() => toggleProtocol(protocol.id, connected)}
                        disabled={busy === protocol.id}
                      >
                        {connected ? 'Mark disconnected' : 'Mark connected'}
                      </Secondary>
                    </>
                  )}
                </ProtocolCard>
              );
            })}
          </ProtocolGrid>
          {!isOwner && block.isClaimed && (
            <Quiet>
              Protocol setup is for the owner. Claim the listing if this is your site.
            </Quiet>
          )}
        </Section>
      </Layout>
    </>
  );
}

const Hero = styled.section`
  display: flex;
  gap: 1.25rem;
  margin-bottom: 2.25rem;

  @media (max-width: 600px) {
    flex-direction: column;
  }
`;

const IconWrap = styled.div<{ $color?: string }>`
  width: 72px;
  height: 72px;
  border-radius: 14px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  font-size: 1.6rem;
  background: ${({ $color, theme }) => $color || theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  overflow: hidden;
  color: ${({ theme }) => theme.signalWhite};
`;

const Icon = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const HeroText = styled.div`
  min-width: 0;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;

  h1 {
    margin: 0;
    font-size: 1.85rem;
  }
`;

const Host = styled.div`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textMuted};
  margin: 0.35rem 0 0.75rem;
`;

const Lead = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
  margin: 0 0 1.1rem;
  max-width: 40rem;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
`;

const Primary = styled.a`
  display: inline-flex;
  padding: 0.7rem 1.1rem;
  background: ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.signalWhite} !important;
  border-radius: 8px;
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
  font-size: 0.85rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

const Secondary = styled.button`
  padding: 0.7rem 1.1rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.text};
  font-size: 0.85rem;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const OwnerTag = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.accent};
`;

const Section = styled.section`
  margin-bottom: 2.5rem;

  h2 {
    font-size: 1.05rem;
    margin: 0 0 1rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
`;

const Path = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.7rem;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

const PathStep = styled.div<{ $active: boolean }>`
  padding: 1rem;
  border-radius: 10px;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.accent : theme.border)};
  background: ${({ theme, $active }) => ($active ? theme.accentMuted : theme.surface)};
  display: flex;
  flex-direction: column;
  gap: 0.35rem;

  strong {
    font-family: 'Space Grotesk', sans-serif;
  }

  span {
    font-size: 0.82rem;
    color: ${({ theme }) => theme.textMuted};
    line-height: 1.45;
  }
`;

const Nudge = styled.p`
  margin: 1rem 0 0;
  font-size: 0.92rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const ProtocolGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;

const ProtocolCard = styled.article<{ $connected: boolean }>`
  padding: 1.15rem;
  border-radius: 12px;
  border: 1px solid ${({ theme, $connected }) => ($connected ? theme.accent : theme.border)};
  background: ${({ theme }) => theme.surface};

  p {
    margin: 0.5rem 0;
    color: ${({ theme }) => theme.textSecondary};
    font-size: 0.92rem;
    line-height: 1.55;
  }
`;

const ProtocolHead = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
`;

const ProtocolName = styled.div`
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
`;

const ProtocolTag = styled.div`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textMuted};
`;

const On = styled.span`
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
`;

const Why = styled.p`
  font-size: 0.85rem !important;
  color: ${({ theme }) => theme.textMuted} !important;
`;

const Steps = styled.ol`
  margin: 0 0 1rem 1.1rem;
  padding: 0;
  color: ${({ theme }) => theme.textSecondary};
  font-size: 0.85rem;

  li {
    margin-bottom: 0.35rem;
    line-height: 1.45;
  }
`;

const Quiet = styled.p`
  color: ${({ theme }) => theme.textMuted};
`;

const ErrorBox = styled.div`
  margin-bottom: 1.25rem;
  padding: 0.75rem 0.9rem;
  border-radius: 8px;
  background: ${({ theme }) => theme.liveGlow};
  color: ${({ theme }) => theme.infraRed};
`;
