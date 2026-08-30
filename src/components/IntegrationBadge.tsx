import styled from 'styled-components';
import { IntegrationLevel } from '@/types/registry';

const labels: Record<IntegrationLevel, string> = {
  website: 'Website',
  claimed: 'Claimed',
  connected: 'Connected',
};

export function IntegrationBadge({ level }: { level: IntegrationLevel }) {
  return <Badge $level={level}>{labels[level]}</Badge>;
}

const Badge = styled.span<{ $level: IntegrationLevel }>`
  display: inline-flex;
  align-items: center;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.28rem 0.55rem;
  border-radius: 999px;
  color: ${({ theme, $level }) =>
    $level === 'connected' ? theme.signalWhite : theme.textSecondary};
  background: ${({ theme, $level }) =>
    $level === 'connected'
      ? theme.accent
      : $level === 'claimed'
        ? theme.accentMuted
        : theme.backgroundAlt};
  border: 1px solid ${({ theme, $level }) =>
    $level === 'connected'
      ? 'transparent'
      : $level === 'claimed'
        ? theme.accent
        : theme.border};
`;
