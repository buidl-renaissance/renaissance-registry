import type { NextApiRequest, NextApiResponse } from 'next';
import { isValidHttpUrl } from '@/lib/urls';
import { fetchSitePreview } from '@/lib/preview';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { url } = req.body as { url?: string };
  if (!url || !isValidHttpUrl(url)) {
    return res.status(400).json({ error: 'Enter a valid website URL' });
  }

  try {
    const preview = await fetchSitePreview(url);
    return res.status(200).json({ preview });
  } catch (error) {
    console.error('❌ [POST /api/preview]', error);
    return res.status(200).json({
      preview: {
        url,
        title: null,
        description: null,
        iconUrl: null,
      },
    });
  }
}
