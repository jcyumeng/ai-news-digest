export interface FeedSource {
  name: string;
  url: string;
}

export interface Article {
  title: string;
  link: string;
  publishedAt: Date;
  source: string;
}
