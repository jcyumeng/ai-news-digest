import { fetchAllFeeds } from './fetcher.js';
import { filterAndSort } from './filter.js';
import { renderDigest } from './renderer.js';
import type { FeedSource } from './types.js';

const FEED_SOURCES: FeedSource[] = [
  {
    name: 'TechCrunch AI',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
  },
  {
    name: 'The Verge AI',
    url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml',
  },
  {
    name: 'Hacker News',
    url: 'https://hnrss.org/newest?q=AI&count=30',
  },
];

async function main() {
  console.log('Fetching feeds...');
  const raw = await fetchAllFeeds(FEED_SOURCES);
  console.log(`  Fetched ${raw.length} total items`);

  const articles = filterAndSort(raw);
  console.log(`  ${articles.length} articles after 24h filter & dedup`);

  if (articles.length === 0) {
    console.log('No articles found in the last 24 hours.');
    return;
  }

  const filePath = await renderDigest(articles);
  console.log(`\nDigest written to: ${filePath}`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
