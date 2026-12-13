import type { ReactNode } from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { useUser } from '@/contexts/UserContext';

const APP_NAME = 'Registry';

export function Layout({
  children,
  title,
}: {
  children: ReactNode;
  title?: string;
}) {
  const { user } = useUser();

  return (
    <Shell>
      <Header>
        <Brand href="/">
          <Mark />
          <BrandText>
            <BrandName>{APP_NAME}</BrandName>
            <BrandSub>App Blocks</BrandSub>
          </BrandText>
        </Brand>
        <Nav>
          <NavLink href="/">Browse</NavLink>
          <NavLink href="/russell-industrial-center">Russell</NavLink>
          <NavLink href="/add">Add</NavLink>
          {user ? (
            <NavLink href="/dashboard">Mine</NavLink>
          ) : (
            <NavLink href="/login?redirect=/add">Sign in</NavLink>
          )}
        </Nav>
      </Header>
      <Main>
        {title && <PageTitle>{title}</PageTitle>}
        {children}
      </Main>
    </Shell>
  );
}

const Shell = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.background};
`;

const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 1.25rem;
  background: ${({ theme }) => theme.overlay};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  backdrop-filter: blur(12px);
`;

const Brand = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.7rem;
  text-decoration: none;
  color: inherit;

  &:hover {
    color: inherit;
  }
`;

const Mark = styled.span`
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: ${({ theme }) => theme.accent};
  box-shadow: ${({ theme }) => theme.glow};
`;

const BrandText = styled.span`
  display: flex;
  flex-direction: column;
  line-height: 1.1;
`;

const BrandName = styled.span`
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  font-size: 0.95rem;
  letter-spacing: -0.02em;
`;

const BrandSub = styled.span`
  font-size: 0.65rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textMuted};
`;

const Nav = styled.nav`
  display: flex;
  gap: 0.35rem;
`;

const NavLink = styled(Link)`
  font-family: 'Space Grotesk', sans-serif;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 0.45rem 0.7rem;
  border-radius: 6px;
  color: ${({ theme }) => theme.textSecondary};

  &:hover {
    color: ${({ theme }) => theme.text};
    background: ${({ theme }) => theme.surfaceHover};
  }
`;

const Main = styled.main`
  max-width: 880px;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
`;

const PageTitle = styled.h1`
  font-size: 1.75rem;
  margin: 0 0 1.5rem;
`;
