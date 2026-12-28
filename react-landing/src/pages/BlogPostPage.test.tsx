import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { blogByDate } from '../data/blogPosts';
import { resetBlogCache } from '../services/blogApi';
import { BlogPostPage } from './BlogPostPage';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const POST = {
  slug: 'plot-prices-on-nh-44',
  title: 'Plot Prices on NH-44',
  excerpt: 'What buyers should know this quarter.',
  category: 'Market News',
  date: '2026-12-31',
  image: '/townships/divine-city-centre.jpg',
  image_alt: 'Divine City Centre township',
  read_minutes: 5,
  word_count: 1000,
  keywords: [],
  body: [
    { type: 'p', text: 'Plot prices along NH-44 have risen.' },
    { type: 'h2', text: 'What it means' },
  ],
  sources: [{ title: 'News story', url: 'https://news.example/a', publisher: 'Mint' }],
};

let root: Root;
let container: HTMLDivElement;

function json(status: number, body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
}

/** The API: /blogs lists POST; /blogs/<slug> answers from `posts`, or with `status`. */
function mockApi(posts: Record<string, unknown>, status = 404) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      const path = new URL(url).pathname;
      if (path === '/blogs') return json(200, { items: [POST], next_cursor: null });
      const slug = path.replace('/blogs/', '');
      return posts[slug] ? json(200, posts[slug]) : json(status, { detail: 'x' });
    }),
  );
}

async function render(path: string) {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/blogs/:slug" element={<BlogPostPage />} />
        </Routes>
      </MemoryRouter>,
    );
  });
  // Let the fetches settle.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

const meta = (selector: string) => document.head.querySelector(selector)?.getAttribute('content');

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  resetBlogCache();
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  document.head.innerHTML = '';
});

describe('BlogPostPage with a scheduled post', () => {
  it('shows the post, its sources, and makes it indexable with its own canonical and structured data', async () => {
    mockApi({ [POST.slug]: POST });
    await render(`/blogs/${POST.slug}`);

    expect(container.querySelector('h1')?.textContent).toBe('Plot Prices on NH-44');
    expect(container.textContent).toContain('Plot prices along NH-44 have risen.');
    const source = container.querySelector<HTMLAnchorElement>('.au-post-sources a');
    expect(source?.href).toBe('https://news.example/a');
    expect(source?.rel).toContain('nofollow');

    expect(document.title).toBe('Plot Prices on NH-44 | Divine Vision Infratech');
    expect(meta('meta[name="robots"]')).toBe('index, follow');
    expect(meta('meta[property="og:type"]')).toBe('article');
    expect(document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe(
      'https://divinevisioninfra.com/blogs/plot-prices-on-nh-44',
    );
    const data = JSON.parse(document.getElementById('page-structured-data')!.textContent!);
    expect(data).toMatchObject({ '@type': 'BlogPosting', headline: 'Plot Prices on NH-44', datePublished: '2026-12-31' });
  });

  it('marks a post that does not exist as noindex', async () => {
    mockApi({});
    await render('/blogs/nothing-here');
    expect(container.querySelector('h1')?.textContent).toBe('This article could not be found.');
    expect(meta('meta[name="robots"]')).toBe('noindex, nofollow');
  });

  it('does not noindex a real post just because the API is briefly down', async () => {
    mockApi({}, 503);
    await render(`/blogs/${POST.slug}`);
    expect(container.querySelector('h1')?.textContent).toMatch(/could not be loaded right now/);
    expect(meta('meta[name="robots"]')).toBe('index, follow');
  });

  it('never fetches a hand-written post', async () => {
    mockApi({});
    const handWritten = blogByDate[0];
    await render(`/blogs/${handWritten.slug}`);
    expect(container.querySelector('h1')?.textContent).toBe(handWritten.title);
    const calls = (fetch as unknown as { mock: { calls: string[][] } }).mock.calls.map(([url]) => url);
    expect(calls.some((url) => url.endsWith(`/blogs/${handWritten.slug}`))).toBe(false);
  });
});
