import type { NextApiRequest, NextApiResponse } from 'next';
import { connectProtocol, disconnectProtocol, getBlockBySlug, toBlockView } from '@/db/registry';
import { getCurrentUser } from '@/lib/session';
import { getProtocol, ProtocolId } from '@/lib/protocols';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await getCurrentUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const slug = typeof req.query.slug === 'string' ? req.query.slug : '';
  const existing = await getBlockBySlug(slug);
  if (!existing) {
    return res.status(404).json({ error: 'Listing not found' });
  }

  const isOwner = existing.ownerUserId === user.id;
  const isAdmin = user.role === 'admin';
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: 'Claim this listing before connecting protocols' });
  }

  const { protocolId } = req.body as { protocolId?: string };
  if (!protocolId || !getProtocol(protocolId)) {
    return res.status(400).json({ error: 'Unknown protocol' });
  }

  const updated =
    req.method === 'DELETE'
      ? await disconnectProtocol(slug, protocolId as ProtocolId)
      : await connectProtocol(slug, protocolId as ProtocolId);

  return res.status(200).json({ block: updated ? toBlockView(updated) : null });
}
