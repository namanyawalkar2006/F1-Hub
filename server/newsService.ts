export type NewsCategory = 'ALL' | 'RACE' | 'TEAMS' | 'DRIVERS' | 'TECH';

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  image_url: string | null;
  published_at: string | null;
  source: string;
  category: Exclude<NewsCategory, 'ALL'>;
}

interface NewsSource {
  name: string;
  url: string;
  official: boolean;
}

const NEWS_SOURCES: NewsSource[] = [
  { name: 'Formula 1', url: 'https://www.formula1.com/en/latest/all.xml', official: true },
  { name: 'Motorsport.com', url: 'https://www.motorsport.com/rss/f1/news', official: false },
  { name: 'Autosport', url: 'https://www.autosport.com/rss/f1/news/', official: false },
];

const CACHE_TTL_MS = 15 * 60 * 1000;
let newsCache: { expiresAt: number; articles: NewsArticle[] } | null = null;

const decodeEntities = (value: string) =>
  value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/gi, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ');

const stripHtml = (value: string) =>
  decodeEntities(value)
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\bKeep reading\b/gi, '')
    .trim();

const getTagValue = (xml: string, tag: string): string => {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = xml.match(new RegExp(`<${escapedTag}(?:\\s[^>]*)?>[\\s\\S]*?<\\/` + escapedTag + `>|<${escapedTag}(?:\\s[^>]*)?\\/>`, 'i'));
  if (!match) return '';
  const full = match[0];
  const inner = full.match(/^<[^>]+>([\s\S]*?)<\//)?.[1];
  return inner ?? '';
};

const getAttribute = (xml: string, tag: string, attribute: string): string => {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedAttribute = attribute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = xml.match(new RegExp(`<${escapedTag}[^>]*\\b${escapedAttribute}=["']([^"']+)["']`, 'i'));
  return match?.[1] ?? '';
};

const classifyArticle = (title: string, summary: string): Exclude<NewsCategory, 'ALL'> => {
  const text = `${title} ${summary}`.toLowerCase();
  if (/engine|power unit|technical|aero|upgrade|car|floor|wind tunnel|regulation|2026|2030|tyre|pirelli/.test(text)) return 'TECH';
  if (/team|ferrari|mercedes|red bull|mclaren|aston martin|alpine|haas|williams|racing bulls|sauber|cadillac/.test(text) && !/driver|racer|verstappen|norris|leclerc|hamilton|antonelli/.test(text)) return 'TEAMS';
  if (/driver|racer|verstappen|norris|leclerc|hamilton|antonelli|sainz|piastri|alonso|hulkenberg|gasly|ocon/.test(text)) return 'DRIVERS';
  return 'RACE';
};

const isSafeHttpsUrl = (value: string) => /^https:\/\/[^\s"<>]+$/i.test(value);

const parseRssItems = (xml: string) =>
  (xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [])
    .map((item) => ({
      title: stripHtml(getTagValue(item, 'title')),
      summary: stripHtml(getTagValue(item, 'description') || getTagValue(item, 'content:encoded')),
      url: stripHtml(getTagValue(item, 'link') || getTagValue(item, 'guid')),
      published: stripHtml(getTagValue(item, 'pubDate') || getTagValue(item, 'dc:date')),
      image:
        getAttribute(item, 'media:thumbnail', 'url') ||
        getAttribute(item, 'media:content', 'url') ||
        getAttribute(item, 'enclosure', 'url'),
    }));

const parsePublishedDate = (value: string): string | null => {
  if (!value) return null;
  const timestamp = Date.parse(decodeEntities(value));
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
};

export class NewsService {
  async getArticles(category: NewsCategory = 'ALL', search = ''): Promise<{
    articles: NewsArticle[];
    sources: string[];
    updated_at: string;
  }> {
    const now = Date.now();
    if (newsCache && newsCache.expiresAt > now) {
      return this.filterResponse(newsCache.articles, category, search);
    }

    const groups = await Promise.all(
      NEWS_SOURCES.map(async (source) => {
        try {
          const response = await fetch(source.url, {
            headers: {
              Accept: 'application/rss+xml, application/xml, text/xml',
              'User-Agent': 'F1-Hub/1.0',
            },
            signal: AbortSignal.timeout(10000),
          });
          if (!response.ok) {
            throw new Error(`RSS returned ${response.status}`);
          }
          const xml = await response.text();

          return parseRssItems(xml)
            .filter((item) => item.title && isSafeHttpsUrl(item.url))
            .slice(0, 30)
            .map((item): NewsArticle => ({
              id: `${source.name}:${item.url}`,
              title: item.title,
              summary: item.summary || `Read the latest Formula 1 report from ${source.name}.`,
              url: item.url,
              image_url: item.image && isSafeHttpsUrl(item.image) ? item.image : null,
              published_at: parsePublishedDate(item.published),
              source: source.name,
              category: classifyArticle(item.title, item.summary),
            }));
        } catch (error) {
          console.warn(`[News] Could not load ${source.name} RSS:`, error);
          return [];
        }
      }),
    );

    const seen = new Set<string>();
    const articles = groups
      .flat()
      .filter((article) => {
        const key = article.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => {
        if (a.published_at && b.published_at) return Date.parse(b.published_at) - Date.parse(a.published_at);
        if (a.published_at) return -1;
        if (b.published_at) return 1;
        return 0;
      });

    if (articles.length > 0) {
      newsCache = { expiresAt: now + CACHE_TTL_MS, articles };
    } else if (newsCache) {
      newsCache = { ...newsCache, expiresAt: now + CACHE_TTL_MS };
    }

    if (articles.length === 0 && newsCache) return this.filterResponse(newsCache.articles, category, search);
    if (articles.length === 0) throw new Error('No Formula 1 news feeds are currently reachable');

    return this.filterResponse(articles, category, search);
  }

  private filterResponse(articles: NewsArticle[], category: NewsCategory, search: string) {
    const normalizedSearch = search.trim().toLowerCase();
    const filtered = articles.filter((article) => {
      const categoryMatches = category === 'ALL' || article.category === category;
      const searchMatches =
        !normalizedSearch ||
        `${article.title} ${article.summary} ${article.source}`.toLowerCase().includes(normalizedSearch);
      return categoryMatches && searchMatches;
    });

    return {
      articles: filtered.slice(0, 60),
      sources: Array.from(new Set(filtered.map((article) => article.source))),
      updated_at: new Date().toISOString(),
    };
  }
}

export const newsService = new NewsService();
