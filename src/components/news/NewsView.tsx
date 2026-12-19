import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Newspaper, RefreshCw, Search } from 'lucide-react';
import { NewsArticle, NewsCategory } from '../../types';

interface NewsPayload {
  articles: NewsArticle[];
  sources: string[];
  updated_at: string;
}

const categories: Array<{ id: NewsCategory; label: string }> = [
  { id: 'ALL', label: 'All News' },
  { id: 'RACE', label: 'Race' },
  { id: 'TEAMS', label: 'Teams' },
  { id: 'DRIVERS', label: 'Drivers' },
  { id: 'TECH', label: 'Technical' },
];

const formatArticleDate = (value: string | null) => {
  if (!value) return 'Recent';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const NewsView: React.FC = () => {
  const [payload, setPayload] = useState<NewsPayload | null>(null);
  const [category, setCategory] = useState<NewsCategory>('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setIsLoading(true);
      setError('');
      const params = new URLSearchParams({ category });
      if (search.trim()) params.set('search', search.trim());

      fetch(`/api/news?${params.toString()}`, { signal: controller.signal })
        .then(async (response) => {
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || 'News feed unavailable');
          return data as NewsPayload;
        })
        .then((data) => {
          if (!cancelled) setPayload(data);
        })
        .catch((fetchError) => {
          if (!cancelled && fetchError.name !== 'AbortError') {
            setError(fetchError instanceof Error ? fetchError.message : 'News feed unavailable');
          }
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    }, search ? 350 : 0);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [category, search, refreshKey]);

  const articles = payload?.articles ?? [];
  const featuredArticle = articles[0] ?? null;
  const remainingArticles = useMemo(() => articles.slice(featuredArticle ? 1 : 0), [articles, featuredArticle]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-col gap-5 border-b border-neutral-800 pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-red-500">
            <Newspaper className="h-4 w-4" />
            Formula 1 News
          </div>
          <h1 className="font-racing text-2xl font-black uppercase tracking-tight text-white md:text-3xl">
            Latest from the paddock
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Verified stories from Formula 1 and leading motorsport publishers
          </p>
        </div>

        <div className="flex w-full gap-2 md:w-auto">
          <label className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <span className="sr-only">Search Formula 1 news</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search news"
              className="h-11 w-full rounded-lg border border-neutral-800 bg-neutral-950 pl-9 pr-3 text-sm text-white outline-none placeholder:text-neutral-600 focus:border-neutral-600"
            />
          </label>
          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            aria-label="Refresh news"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-neutral-800 bg-neutral-950 text-neutral-400"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1" aria-label="News categories">
        {categories.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => setCategory(item.id)}
            className={`shrink-0 rounded-full border px-4 py-2 font-racing text-[10px] font-bold uppercase tracking-[0.12em] ${
              category === item.id
                ? 'border-red-500 bg-red-600/15 text-red-400'
                : 'border-neutral-800 bg-neutral-950 text-neutral-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isLoading && articles.length === 0 ? (
        <div className="rounded-2xl border border-neutral-800 bg-[#0c0c10] p-12 text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-red-500 border-t-transparent" />
          <p className="text-sm text-neutral-400">Loading Formula 1 news...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-900/60 bg-red-950/15 p-8 text-center">
          <p className="font-semibold text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            className="mt-4 rounded-lg border border-neutral-700 px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-300"
          >
            Try again
          </button>
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-neutral-800 bg-[#0c0c10] p-12 text-center">
          <p className="text-sm text-neutral-400">No matching Formula 1 stories found.</p>
        </div>
      ) : (
        <>
          {featuredArticle && (
            <motion.article
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 overflow-hidden rounded-2xl border border-neutral-800 bg-[#0c0c10] md:grid md:grid-cols-[1.15fr_0.85fr]"
            >
              <a
                href={featuredArticle.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block min-h-56 overflow-hidden bg-neutral-950 md:min-h-80"
                aria-label={`Read ${featuredArticle.title}`}
              >
                {featuredArticle.image_url ? (
                  <img
                    src={featuredArticle.image_url}
                    alt=""
                    loading="eager"
                    className="h-full min-h-56 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] md:min-h-80"
                  />
                ) : (
                  <div className="flex h-full min-h-56 items-center justify-center bg-[radial-gradient(circle_at_70%_30%,rgba(212,21,20,0.22),transparent_35%),linear-gradient(135deg,#17171a,#09090a)] md:min-h-80">
                    <Newspaper className="h-14 w-14 text-neutral-700" />
                  </div>
                )}
              </a>
              <div className="flex flex-col justify-center p-5 sm:p-7">
                <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500">
                  <span className="text-red-500">{featuredArticle.source}</span>
                  <span>•</span>
                  <span>{formatArticleDate(featuredArticle.published_at)}</span>
                </div>
                <h2 className="text-xl font-bold leading-tight text-white sm:text-2xl">
                  {featuredArticle.title}
                </h2>
                <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-neutral-400">
                  {featuredArticle.summary}
                </p>
                <a
                  href={featuredArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-fit items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-red-400"
                >
                  Read full story <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.article>
          )}

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {remainingArticles.map((article, index) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.025, 0.25) }}
                className="overflow-hidden rounded-xl border border-neutral-800 bg-[#0c0c10]"
              >
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block aspect-[16/8] overflow-hidden bg-neutral-950"
                  aria-label={`Read ${article.title}`}
                >
                  {article.image_url ? (
                    <img
                      src={article.image_url}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#17171a,#09090a)]">
                      <Newspaper className="h-8 w-8 text-neutral-700" />
                    </div>
                  )}
                </a>
                <div className="p-4">
                  <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">
                    <span className="text-red-500">{article.source}</span>
                    <span>•</span>
                    <span>{formatArticleDate(article.published_at)}</span>
                  </div>
                  <h3 className="line-clamp-3 text-base font-bold leading-snug text-neutral-100">
                    {article.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-neutral-500">
                    {article.summary}
                  </p>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.12em] text-neutral-300"
                  >
                    Read story <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
