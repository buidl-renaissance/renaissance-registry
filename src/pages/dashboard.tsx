import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import styled from 'styled-components';
import { useRouter } from 'next/router';
import { Layout } from '@/components/Layout';
import { BlockCard } from '@/components/BlockCard';
import { Loading } from '@/components/Loading';
import { useUser } from '@/contexts/UserContext';
import { RegistryBlockView } from '@/types/registry';

const APP_NAME = 'Registry';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: isUserLoading, signOut } = useUser();
  const [blocks, setBlocks] = useState<RegistryBlockView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login?redirect=/dashboard');
    }
  }, [isUserLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    fetch('/api/registry/mine')
      .then((res) => res.json())
      .then((data) => setBlocks(data.blocks || []))
      .finally(() => setLoading(false));
  }, [user]);

  if (isUserLoading && !user) {
    return <Loading text="Loading..." />;
  }

  if (!user) return null;

  const owned = blocks.filter((b) => b.ownerUserId === user.id);
  const submitted = blocks.filter((b) => b.submittedByUserId === user.id && b.ownerUserId !== user.id);
  const isRenaissanceUser = !!user.renaissanceId;

  return (
    <>
      <Head>
        <title>{`Your listings | ${APP_NAME}`}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <Layout title="Your listings">
        <Toolbar>
          <Muted>
            Signed in as {user.username || user.displayName || 'you'}
          </Muted>
          <ToolbarRight>
            <AddLink href="/add">Add a website</AddLink>
            {!isRenaissanceUser && (
              <SignOut
                type="button"
                onClick={() => {
                  signOut();
                  router.push('/');
                }}
              >
                Sign out
              </SignOut>
            )}
          </ToolbarRight>
        </Toolbar>

        {loading && <Muted>Loading…</Muted>}

        {!loading && owned.length === 0 && submitted.length === 0 && (
          <Empty>
            You haven&apos;t listed anything yet. Start with a website — protocols can wait.
            <AddLink href="/add">Add a website</AddLink>
          </Empty>
        )}

        {owned.length > 0 && (
          <Section>
            <h2>Owned</h2>
            <List>
              {owned.map((block) => (
                <BlockCard key={block.id} block={block} />
              ))}
            </List>
          </Section>
        )}

        {submitted.length > 0 && (
          <Section>
            <h2>Submitted, not claimed</h2>
            <List>
              {submitted.map((block) => (
                <BlockCard key={block.id} block={block} />
              ))}
            </List>
          </Section>
        )}
      </Layout>
    </>
  );
}

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  margin: -0.5rem 0 1.5rem;
  flex-wrap: wrap;
`;

const ToolbarRight = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
`;

const Muted = styled.p`
  color: ${({ theme }) => theme.textMuted};
  margin: 0;
  font-size: 0.9rem;
`;

const AddLink = styled(Link)`
  display: inline-flex;
  padding: 0.55rem 0.9rem;
  background: ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.signalWhite} !important;
  border-radius: 8px;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

const SignOut = styled.button`
  padding: 0.55rem 0.9rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textMuted};
`;

const Empty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  padding: 2rem 0;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
`;

const Section = styled.section`
  margin-bottom: 2rem;

  h2 {
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin: 0 0 0.85rem;
    color: ${({ theme }) => theme.textMuted};
  }
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;
