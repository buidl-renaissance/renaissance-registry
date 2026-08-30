import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { Layout } from '@/components/Layout';
import { useUser } from '@/contexts/UserContext';
import { REGISTRY_CATEGORIES } from '@/types/registry';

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

export default function AddPage() {
  const router = useRouter();
  const { user, isLoading } = useUser();
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [emoji, setEmoji] = useState('');
  const [category, setCategory] = useState('other');
  const [claimAsOwner, setClaimAsOwner] = useState(true);
  const [previewing, setPreviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login?redirect=/add');
    }
  }, [isLoading, user, router]);

  const loadPreview = async () => {
    if (!websiteUrl.trim()) return;
    setPreviewing(true);
    setError(null);
    try {
      const res = await fetch('/api/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: websiteUrl.trim() }),
      });
      const data = await res.json();
      const preview = data.preview;
      if (preview?.title && !name) setName(preview.title);
      if (preview?.description && !description) setDescription(preview.description);
      if (preview?.iconUrl && !iconUrl) setIconUrl(preview.iconUrl);
      if (preview?.url) setWebsiteUrl(preview.url);
    } catch {
      setError('Could not read that site. You can still fill in the details.');
    } finally {
      setPreviewing(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const res = await fetch('/api/registry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteUrl: websiteUrl.trim(),
          name: name.trim(),
          description: description.trim(),
          iconUrl: iconUrl.trim() || undefined,
          emoji: emoji.trim() || undefined,
          category,
          claimAsOwner,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409 && data.slug) {
          router.push(`/b/${data.slug}`);
          return;
        }
        setFieldErrors(data.errors || {});
        setError(data.error || 'Could not add this listing');
        return;
      }
      router.push(`/b/${data.block.slug}`);
    } catch {
      setError('Could not add this listing');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <Head>
        <title>Add a website | Registry</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <Layout title="Add a website">
        <Lead>
          Paste a URL. We&apos;ll list it as an App Block immediately. You (or the
          owner) can claim it and connect protocols later.
        </Lead>

        <Form onSubmit={onSubmit}>
          <Field>
            <Label htmlFor="url">Website URL</Label>
            <UrlRow>
              <Input
                id="url"
                type="url"
                required
                placeholder="https://example.com"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                onBlur={loadPreview}
                $hasError={!!fieldErrors.websiteUrl}
              />
              <Ghost type="button" onClick={loadPreview} disabled={previewing}>
                {previewing ? 'Reading…' : 'Read site'}
              </Ghost>
            </UrlRow>
            {fieldErrors.websiteUrl && <Hint $error>{fieldErrors.websiteUrl}</Hint>}
          </Field>

          <Field>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              $hasError={!!fieldErrors.name}
            />
            {fieldErrors.name && <Hint $error>{fieldErrors.name}</Hint>}
          </Field>

          <Field>
            <Label htmlFor="description">
              Description <Optional>optional</Optional>
            </Label>
            <TextArea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>

          <TwoCol>
            <Field>
              <Label htmlFor="category">Category</Label>
              <Select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {REGISTRY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field>
              <Label htmlFor="icon">
                Icon URL <Optional>optional</Optional>
              </Label>
              <Input
                id="icon"
                type="url"
                value={iconUrl}
                onChange={(e) => setIconUrl(e.target.value)}
              />
            </Field>
          </TwoCol>

          <Field>
            <Label htmlFor="emoji">
              Emoji <Optional>shown in the city app when there is no icon image</Optional>
            </Label>
            <Input
              id="emoji"
              value={emoji}
              maxLength={8}
              placeholder="🎨"
              onChange={(e) => setEmoji(e.target.value)}
            />
          </Field>

          <CheckRow>
            <input
              id="claim"
              type="checkbox"
              checked={claimAsOwner}
              onChange={(e) => setClaimAsOwner(e.target.checked)}
            />
            <label htmlFor="claim">I own or operate this site — claim it for me</label>
          </CheckRow>

          {error && <ErrorBox>{error}</ErrorBox>}

          <Submit type="submit" disabled={submitting}>
            {submitting ? 'Adding…' : 'Add to registry'}
          </Submit>
        </Form>
      </Layout>
    </>
  );
}

const Lead = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  margin: -0.5rem 0 1.75rem;
  max-width: 40rem;
  line-height: 1.6;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
  max-width: 560px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const Label = styled.label`
  font-size: 0.88rem;
  font-weight: 500;
`;

const Optional = styled.span`
  color: ${({ theme }) => theme.textMuted};
  font-weight: 400;
  font-size: 0.78rem;
`;

const Input = styled.input<{ $hasError?: boolean }>`
  padding: 0.8rem 0.95rem;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme, $hasError }) => ($hasError ? theme.danger : theme.border)};
  border-radius: 8px;
  color: ${({ theme }) => theme.text};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.accent};
  }
`;

const TextArea = styled.textarea`
  padding: 0.8rem 0.95rem;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.text};
  resize: vertical;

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

const UrlRow = styled.div`
  display: flex;
  gap: 0.5rem;

  ${Input} {
    flex: 1;
  }
`;

const TwoCol = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const Ghost = styled.button`
  padding: 0 1rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.text};
  }
`;

const CheckRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const Submit = styled.button`
  padding: 0.95rem 1.25rem;
  background: ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.signalWhite};
  border-radius: 8px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;

  &:disabled {
    opacity: 0.6;
  }

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.accentHover};
  }
`;

const Hint = styled.span<{ $error?: boolean }>`
  font-size: 0.8rem;
  color: ${({ theme, $error }) => ($error ? theme.danger : theme.textMuted)};
`;

const ErrorBox = styled.div`
  padding: 0.75rem 0.9rem;
  border-radius: 8px;
  background: ${({ theme }) => theme.liveGlow};
  color: ${({ theme }) => theme.infraRed};
  font-size: 0.9rem;
`;
