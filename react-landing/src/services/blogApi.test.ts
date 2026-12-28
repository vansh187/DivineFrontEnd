import { afterEach, describe, expect, it, vi } from 'vitest';
import { blogByDate, readMinutes, type BlogPost } from '../data/blogPosts';
import {
  fetchGeneratedPost,
  fetchGeneratedPosts,
  isBlogSlug,
  loadGeneratedPosts,
  mergePosts,
  resetBlogCache,
  toBlocks,
  toPost,
} from './blogApi';

const API_POST = {
  slug: 'plot-prices-on-nh-44',
  title: 'Plot Prices on NH-44',
  excerpt: 'What buyers should know.',
  category: 'Market News',
  date: '2026-12-31',
  published_at: '2026-12-31T00:40:00Z',
  image: '/townships/divine-city-centre.jpg',
  image_alt: 'Divine City Centre township',
  read_minutes: 6,
  body: [
    { type: 'p', text: ' Opening. ' },
    { type: 'h2', text: 'Section' },
    { type: 'list', items: ['One', '', 7, 'Two'] },
    { type: 'script', text: 'alert(1)' },
    { type: 'figure', src: 'https://evil.example/x.jpg' },
    { type: 'quote', text: '' },
    null,
  ],
  sources: [
    { title: 'News story', url: 'https://news.example/a', publisher: 'Mint' },
    { title: 'Bad link', url: 'javascript:alert(1)' },
    { title: '', url: 'https://news.example/b' },
  ],
};

function respond(status: number, body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
}

afterEach(() => resetBlogCache());

describe('toPost', () => {
  it('maps an API post and keeps only what the page can safely show', () => {
    const post = toPost(API_POST)!;
    expect(post).toMatchObject({
      slug: 'plot-prices-on-nh-44',
      date: '2026-12-31',
      imageAlt: 'Divine City Centre township',
      minutes: 6,
      generated: true,
    });
    expect(post.body).toEqual([
      { type: 'p', text: 'Opening.' },
      { type: 'h2', text: 'Section' },
      { type: 'list', items: ['One', 'Two'] },
    ]);
    expect(post.sources).toEqual([{ title: 'News story', url: 'https://news.example/a', publisher: 'Mint' }]);
  });

  it('never uses an image from another site', () => {
    for (const image of ['https://evil.example/x.jpg', '//evil.example/x.jpg', 'javascript:alert(1)', '']) {
      expect(toPost({ ...API_POST, image })!.image).toBe('/townships/divine-city-centre.jpg');
    }
  });

  it('rejects a post without a valid slug, title or date', () => {
    expect(toPost(null)).toBeNull();
    expect(toPost({ ...API_POST, slug: '../admin' })).toBeNull();
    expect(toPost({ ...API_POST, slug: 'Has Spaces' })).toBeNull();
    expect(toPost({ ...API_POST, title: '  ' })).toBeNull();
    expect(toPost({ ...API_POST, date: '31/12/2026' })).toBeNull();
  });

  it('gives a list entry (no body) its reading time from the API', () => {
    const entry = toPost({ ...API_POST, body: undefined })!;
    expect(entry.body).toEqual([]);
    expect(readMinutes(entry)).toBe(6);
  });
});

describe('toBlocks and isBlogSlug', () => {
  it('drops anything that is not a list of blocks', () => {
    expect(toBlocks('nope')).toEqual([]);
    expect(toBlocks([{ type: 'h3', text: 'Q?' }])).toEqual([{ type: 'h3', text: 'Q?' }]);
  });

  it('accepts only the slugs the backend makes', () => {
    expect(isBlogSlug('plot-prices-2026')).toBe(true);
    expect(isBlogSlug('a'.repeat(91))).toBe(false);
    expect(isBlogSlug('-leading')).toBe(false);
    expect(isBlogSlug(undefined)).toBe(false);
  });
});

describe('fetchGeneratedPosts', () => {
  it('follows the cursor and skips unusable entries', async () => {
    const fetchImpl = vi
      .fn()
      .mockImplementationOnce(() => respond(200, { items: [API_POST, { slug: 'bad slug' }], next_cursor: 'abc' }))
      .mockImplementationOnce(() => respond(200, { items: [{ ...API_POST, slug: 'second-post' }], next_cursor: null }));
    const posts = await fetchGeneratedPosts(fetchImpl as unknown as typeof fetch);
    expect(posts.map((post) => post.slug)).toEqual(['plot-prices-on-nh-44', 'second-post']);
    expect(String(fetchImpl.mock.calls[1][0])).toContain('cursor=abc');
  });

  it('throws when the API fails', async () => {
    const fetchImpl = vi.fn(() => respond(500, { detail: 'internal_error' }));
    await expect(fetchGeneratedPosts(fetchImpl as unknown as typeof fetch)).rejects.toThrow('blog_list_failed_500');
  });
});

describe('fetchGeneratedPost', () => {
  it('returns the post, null when it does not exist, and throws when the API fails', async () => {
    const found = vi.fn(() => respond(200, API_POST));
    expect((await fetchGeneratedPost('plot-prices-on-nh-44', found as unknown as typeof fetch))!.title).toBe(
      'Plot Prices on NH-44',
    );
    const missing = vi.fn(() => respond(404, { detail: 'blog_post_not_found' }));
    expect(await fetchGeneratedPost('nothing-here', missing as unknown as typeof fetch)).toBeNull();
    const broken = vi.fn(() => respond(503, {}));
    await expect(fetchGeneratedPost('plot-prices-on-nh-44', broken as unknown as typeof fetch)).rejects.toThrow();
  });

  it('never asks the API about a slug it could not have made', async () => {
    const fetchImpl = vi.fn();
    expect(await fetchGeneratedPost('../../admin', fetchImpl as unknown as typeof fetch)).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('mergePosts and loadGeneratedPosts', () => {
  it('lists hand-written and scheduled posts newest first; a hand-written post wins a slug', () => {
    const generated = [toPost(API_POST)!, toPost({ ...API_POST, slug: blogByDate[0].slug, title: 'Clash' })!];
    const merged = mergePosts(blogByDate, generated);
    expect(merged[0].slug).toBe('plot-prices-on-nh-44');
    expect(merged.filter((post) => post.slug === blogByDate[0].slug)).toEqual([blogByDate[0]]);
    const dates = merged.map((post: BlogPost) => post.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('fetches once, and resolves to no posts (then retries) when the API is down', async () => {
    const down = vi.fn(() => Promise.reject(new TypeError('offline')));
    expect(await loadGeneratedPosts(down as unknown as typeof fetch)).toEqual([]);
    const up = vi.fn(() => respond(200, { items: [API_POST], next_cursor: null }));
    expect(await loadGeneratedPosts(up as unknown as typeof fetch)).toHaveLength(1);
    expect(await loadGeneratedPosts(up as unknown as typeof fetch)).toHaveLength(1);
    expect(up).toHaveBeenCalledTimes(1);
  });
});
