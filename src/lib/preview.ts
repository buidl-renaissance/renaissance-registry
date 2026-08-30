export interface SitePreview {
  title: string | null;
  description: string | null;
  iconUrl: string | null;
  url: string;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function metaContent(html: string, keys: string[]): string | null {
  for (const key of keys) {
    const property = new RegExp(
      `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
      'i'
    );
    const reversed = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
      'i'
    );
    const match = html.match(property) || html.match(reversed);
    if (match?.[1]) return decodeEntities(match[1]);
  }
  return null;
}

function absolutize(maybeUrl: string, baseUrl: string): string | null {
  try {
    return new URL(maybeUrl, baseUrl).toString();
  } catch {
    return null;
  }
}

export async function fetchSitePreview(url: string): Promise<SitePreview> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'RenaissanceRegistry/1.0 (+https://builddetroit.xyz)',
        Accept: 'text/html',
      },
      redirect: 'follow',
    });

    const html = await response.text();
    const titleTag = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
    const title = metaContent(html, ['og:title', 'twitter:title']) || (titleTag ? decodeEntities(titleTag) : null);
    const description =
      metaContent(html, ['og:description', 'twitter:description', 'description']);
    const image = metaContent(html, ['og:image', 'twitter:image']);
    const iconMatch =
      html.match(/<link[^>]+rel=["'](?:shortcut icon|icon|apple-touch-icon)["'][^>]+href=["']([^"']+)["']/i) ||
      html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["'](?:shortcut icon|icon|apple-touch-icon)["']/i);

    return {
      url: response.url || url,
      title,
      description,
      iconUrl: (image && absolutize(image, response.url || url)) ||
        (iconMatch?.[1] ? absolutize(iconMatch[1], response.url || url) : null),
    };
  } finally {
    clearTimeout(timeout);
  }
}
