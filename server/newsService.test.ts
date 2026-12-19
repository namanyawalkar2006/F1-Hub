import test from 'node:test';
import assert from 'node:assert/strict';
import { newsService } from './newsService';

test('news service loads and returns real Formula 1 RSS stories', async () => {
  const payload = await newsService.getArticles('ALL');

  assert.ok(payload.articles.length > 0);
  assert.ok(payload.sources.length > 0);
  assert.ok(payload.articles.every((article) =>
    /^https:\/\//.test(article.url) &&
    article.title.length > 0 &&
    article.source.length > 0
  ));
});

test('news service filters stories by search and category', async () => {
  const payload = await newsService.getArticles('ALL', 'zzzz-no-such-f1-story');
  assert.equal(payload.articles.length, 0);

  const categoryPayload = await newsService.getArticles('TECH');
  assert.ok(categoryPayload.articles.every((article) => article.category === 'TECH'));
});
