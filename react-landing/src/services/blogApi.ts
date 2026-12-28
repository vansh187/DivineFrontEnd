import { API_BASE_URL } from './authApi';
import type { BlogBlock, BlogPost, BlogSource } from '../data/blogPosts';

/**
 * The posts the backend's scheduler writes every Monday and Thursday, read from
 * its public API (GET /blogs, GET /blogs/<slug>). The hand-written posts in
 * data/blogPosts.ts stay as they are; the pages show both, and still show the
 * hand-written ones when the API can't be reached.
 *
 * Everything from the API is checked before it is shown: unknown block types
 * are dropped, a source link must be http(s), and an image must be a path on
 * this site.
 */

const PAGE_SIZE = 50;
/** Pages of the list to follow: 200 posts, about two years of twice a week. */
const MAX_PAGES = 4;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const FALLBACK_IMAGE = '/townships/divine-city-centre.jpg';

type Fetch = typeof fetch;

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function isBlogSlug(slug: string | undefined): slug is string {
  return typeof slug === 'string' && slug.length <= 90 && SLUG.test(slug);
}

/** The API's body blocks the page knows how to show; anything else is dropped. */
export function toBlocks(raw: unknown): BlogBlock[] {
  if (!Array.isArray(raw)) return [];
  const blocks: BlogBlock[] = [];
  for (const block of raw) {
    if (!block || typeof block !== 'object') continue;
    const { type } = block as { type?: unknown };
    if (type === 'list') {
      const items = Array.isArray((block as { items?: unknown }).items)
        ? ((block as { items: unknown[] }).items.map(text).filter(Boolean))
        : [];
      if (items.length) blocks.push({ type: 'list', items });
    } else if (type === 'p' || type === 'h2' || type === 'h3' || type === 'quote') {
      const value = text((block as { text?: unknown }).text);
      if (value) blocks.push({ type, text: value });
    }
  }
  return blocks;
}

function toSources(raw: unknown): BlogSource[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((source) => {
    if (!source || typeof source !== 'object') return [];
    const title = text((source as { title?: unknown }).title);
    const url = text((source as { url?: unknown }).url);
    if (!title || !/^https?:\/\//i.test(url)) return [];
    const publisher = text((source as { publisher?: unknown }).publisher);
    return [{ title, url, ...(publisher ? { publisher } : {}) }];
  });
}

/** An API post (list entry or full post) as a BlogPost; null when it isn't usable. */
export function toPost(raw: unknown): BlogPost | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  const slug = text(data.slug);
  const title = text(data.title);
  const date = text(data.date);
  if (!isBlogSlug(slug) || !title || !ISO_DATE.test(date)) return null;
  const image = text(data.image);
  const minutes = typeof data.read_minutes === 'number' && data.read_minutes > 0 ? Math.round(data.read_minutes) : 1;
  const sources = toSources(data.sources);
  return {
    slug,
    title,
    date,
    category: text(data.category) || 'Market News',
    excerpt: text(data.excerpt),
    image: image.startsWith('/') && !image.startsWith('//') ? image : FALLBACK_IMAGE,
    imageAlt: text(data.image_alt) || title,
    body: toBlocks(data.body),
    minutes,
    ...(sources.length ? { sources } : {}),
    generated: true,
  };
}

/** Every scheduled post, newest first, without their bodies. Throws when the API fails. */
export async function fetchGeneratedPosts(fetchImpl: Fetch = fetch): Promise<BlogPost[]> {
  const posts: BlogPost[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const query = new URLSearchParams({ limit: String(PAGE_SIZE) });
    if (cursor) query.set('cursor', cursor);
    const response = await fetchImpl(`${API_BASE_URL}/blogs?${query}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`blog_list_failed_${response.status}`);
    const data = (await response.json()) as { items?: unknown; next_cursor?: unknown };
    for (const item of Array.isArray(data.items) ? data.items : []) {
      const post = toPost(item);
      if (post) posts.push(post);
    }
    cursor = typeof data.next_cursor === 'string' && data.next_cursor ? data.next_cursor : null;
    if (!cursor) break;
  }
  return posts;
}

/** One scheduled post with its body; null when there is no such post. Throws when the API fails. */
export async function fetchGeneratedPost(slug: string, fetchImpl: Fetch = fetch): Promise<BlogPost | null> {
  if (!isBlogSlug(slug)) return null;
  const response = await fetchImpl(`${API_BASE_URL}/blogs/${encodeURIComponent(slug)}`, {
    headers: { Accept: 'application/json' },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`blog_post_failed_${response.status}`);
  const post = toPost(await response.json());
  return post && post.body.length > 0 ? post : null;
}

/** Hand-written and scheduled posts in one list, newest first. A hand-written
 * post wins over a scheduled one with the same slug. */
export function mergePosts(handWritten: BlogPost[], generated: BlogPost[]): BlogPost[] {
  const taken = new Set(handWritten.map((post) => post.slug));
  const merged = [...handWritten, ...generated.filter((post) => !taken.has(post.slug))];
  return merged.sort((a, b) => b.date.localeCompare(a.date));
}

let cachedList: Promise<BlogPost[]> | null = null;

/** The scheduled posts, fetched once per visit. Resolves to [] when the API
 * can't be reached (the hand-written posts still show), and tries again on
 * the next page that asks. */
export function loadGeneratedPosts(fetchImpl: Fetch = fetch): Promise<BlogPost[]> {
  if (!cachedList) {
    cachedList = fetchGeneratedPosts(fetchImpl).catch(() => {
      cachedList = null;
      return [];
    });
  }
  return cachedList;
}

/** Test hook: forget the cached list. */
export function resetBlogCache() {
  cachedList = null;
}
