import RssParser from 'rss-parser';
import type { Article, FeedSource } from './types.js';

const parser = new RssParser();

async function fetchFeed(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSource(source: FeedSource): Promise<Article[]> {
  const xml = await fetchFeed(source.url);
  const feed = await parser.parseString(xml);
  return feed.items
    .map((item) => {
      const publishedAt = new Date(item.isoDate ?? item.pubDate ?? '');
      if (isNaN(publishedAt.getTime())) return null;
      return {
        title: item.title?.trim() ?? '(no title)',
        link: item.link ?? item.guid ?? '',
        publishedAt,
        source: source.name,
      } satisfies Article;
    })
    .filter((a): a is Article => a !== null && a.link !== '');
}

export async function fetchAllFeeds(sources: FeedSource[]): Promise<Article[]> {
  const results = await Promise.allSettled(sources.map((s) => fetchSource(s)));
  const articles: Article[] = [];
  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    if (result.status === 'fulfilled') {
      articles.push(...result.value);
    } else {
      console.warn(`⚠️  Failed to fetch "${sources[i].name}": ${result.reason}`);
    }
  }
  return articles;
}
