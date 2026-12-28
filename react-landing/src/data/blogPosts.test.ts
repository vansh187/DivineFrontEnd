import { describe, expect, it } from 'vitest';
import seoPages from './seo-pages.json';
import { blogByDate, blogHref, blogPosts, findBlogPost, readMinutes } from './blogPosts';

describe('blog posts', () => {
  it('have unique slugs', () => {
    const slugs = blogPosts.map((post) => post.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('each have a page title and description in seo-pages.json', () => {
    const paths = new Set(seoPages.map((page) => page.path));
    expect(paths.has('/blogs')).toBe(true);
    for (const post of blogPosts) expect(paths.has(blogHref(post))).toBe(true);
  });

  it('are listed newest first', () => {
    const dates = blogByDate.map((post) => post.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('are found by slug, and an unknown slug finds nothing', () => {
    const [first] = blogPosts;
    expect(findBlogPost(first.slug)).toBe(first);
    expect(findBlogPost('no-such-article')).toBeUndefined();
  });

  it('give every photo a site path, and every photo in the text its size', () => {
    for (const post of blogPosts) {
      expect(post.image.startsWith('/')).toBe(true);
      for (const block of post.body) {
        if (block.type !== 'figure') continue;
        expect(block.src.startsWith('/')).toBe(true);
        expect(block.alt.length).toBeGreaterThan(0);
        expect(block.width).toBeGreaterThan(0);
        expect(block.height).toBeGreaterThan(0);
      }
    }
  });

  it('have article text and a reading time of at least a minute', () => {
    for (const post of blogPosts) {
      expect(post.body.length).toBeGreaterThan(0);
      expect(readMinutes(post)).toBeGreaterThanOrEqual(1);
    }
  });
});
