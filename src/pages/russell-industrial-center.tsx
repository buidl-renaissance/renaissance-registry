import Head from 'next/head';
import type { GetServerSideProps } from 'next';
import styled from 'styled-components';
import { Layout } from '@/components/Layout';
import { ensureSeeded } from '@/db/seed';
import { getCityBlock, type CityBlockView } from '@/db/blocks';

const BLOCK_SLUG = 'russell-industrial-center';

export default function RussellIndustrialCenterPage({ block }: { block: CityBlockView | null }) {
  const name = block?.name ?? 'Russell Industrial Center';

  return (
    <>
      <Head>
        <title>{`${name} — Block Members`}</title>
        <meta
          name="description"
          content={`${name} block members: apps registered on this block, with their sites and logos.`}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <Layout>
        <Block>
          <Title>{name}</Title>
          <Kicker>Block Members</Kicker>
          <Row aria-label="Block Members">
            {(block?.members ?? []).map((member) => (
              <Tile key={member.slug} href={member.websiteUrl}>
                <Icon aria-hidden="true">
                  <img src={member.logoUrl} alt="" width={66} height={66} />
                </Icon>
                <Name>{member.name}</Name>
              </Tile>
            ))}
          </Row>
        </Block>
      </Layout>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<{ block: CityBlockView | null }> = async () => {
  await ensureSeeded();
  const block = await getCityBlock(BLOCK_SLUG);
  return { props: { block } };
};

const Block = styled.section`
  padding-top: 12px;
  text-align: center;
`;

const Title = styled.h1`
  margin: 0;
  font-weight: 500;
  font-size: clamp(1.55rem, 3vw, 2.05rem);
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.text};
`;

const Kicker = styled.span`
  display: block;
  margin-top: 10px;
  color: ${({ theme }) => theme.accent};
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.72rem;
  font-weight: 650;
`;

const Row = styled.nav`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 22px 28px;
  margin-top: 18px;
`;

const Tile = styled.a`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 104px;
  text-decoration: none;
  color: ${({ theme }) => theme.text};

  &:hover span:first-of-type {
    transform: translateY(-2px);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: 4px;
    border-radius: 16px;
  }
`;

const Icon = styled.span`
  display: block;
  width: 66px;
  height: 66px;
  margin-bottom: 6px;
  border-radius: 14px;
  border: 1px solid #8b5cf6;
  overflow: hidden;
  transition: transform 0.15s ease;

  img {
    display: block;
    width: 66px;
    height: 66px;
    object-fit: cover;
  }
`;

const Name = styled.span`
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  color: ${({ theme }) => theme.text};
`;
