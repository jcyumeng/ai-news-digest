import type { Article } from './types.js';

const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

function normalizeUrl(url: string): string {
  try {
    const u = new URL(url);
    // Remove utm_* and fbclid tracking params
    for (const key of [...u.searchParams.keys()]) {
      if (key.startsWith('utm_') || key === 'fbclid') {
        u.searchParams.delete(key);
      }
    }
    return u.toString().replace(/\/$/, '');
  } catch {
    return url.replace(/\/$/, '');
  }
}

export function filterAndSort(articles: Article[]): Article[] {
  const cutoff = new Date(Date.now() - TWENTY_FOUR_HOURS);

  // Filter to last 24h
  const recent = articles.filter((a) => a.publishedAt >= cutoff);

  // Deduplicate by normalized URL (keep earliest-seen = first source wins)
  const seen = new Map<string, Article>();
  for (const article of recent) {
    const key = normalizeUrl(article.link);
    if (!seen.has(key)) seen.set(key, article);
  }

  // Sort descending by publishedAt
  return [...seen.values()].sort(
    (a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()
  );
}
