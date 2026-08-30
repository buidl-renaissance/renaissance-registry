import Link from 'next/link';
import styled from 'styled-components';
import { RegistryBlockView } from '@/types/registry';
import { hostnameFromUrl } from '@/lib/urls';
import { IntegrationBadge } from './IntegrationBadge';

export function BlockCard({ block }: { block: RegistryBlockView }) {
  const initial = block.name.slice(0, 1).toUpperCase();

  return (
    <Card href={`/b/${block.slug}`}>
      <IconWrap $color={block.accentColor || undefined}>
        {block.iconUrl ? (
          <Icon src={block.iconUrl} alt="" />
        ) : (
          <Initial>{block.emoji || initial}</Initial>
        )}
      </IconWrap>
      <Body>
        <TopRow>
          <Name>{block.name}</Name>
          <IntegrationBadge level={block.integrationLevel} />
        </TopRow>
        {block.description && <Description>{block.description}</Description>}
        <Host>{hostnameFromUrl(block.websiteUrl)}</Host>
      </Body>
    </Card>
  );
}

const Card = styled(Link)`
  display: flex;
  gap: 1rem;
  padding: 1.1rem 1.15rem;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  text-decoration: none;
  transition: border-color 0.15s ease, transform 0.15s ease, background 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    background: ${({ theme }) => theme.surfaceHover};
    transform: translateY(-2px);
    color: inherit;
  }
`;

const IconWrap = styled.div<{ $color?: string }>`
  width: 48px;
  height: 48px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $color, theme }) => $color || theme.backgroundAlt};
  border: 1px solid ${({ theme }) => theme.borderSubtle};
`;

const Icon = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const Initial = styled.span`
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  font-size: 1.2rem;
  color: ${({ theme }) => theme.signalWhite};
`;

const Body = styled.div`
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

const Name = styled.span`
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
  font-size: 1rem;
  color: ${({ theme }) => theme.text};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Description = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textMuted};
  margin: 0;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Host = styled.span`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textMuted};
  letter-spacing: 0.02em;
`;
