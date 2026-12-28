/** The site's address, as search engines should see every page. */
export const SITE_ORIGIN = 'https://divinevisioninfra.com';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/hero/hero-loop-still.jpg`;
const STRUCTURED_DATA_ID = 'page-structured-data';

export interface PageMeta {
  title: string;
  description: string;
  /** The page's path, e.g. /blogs/<slug>; '/' for a page that is noindex. */
  path: string;
  noindex: boolean;
  /** og:type: 'article' for a blog post, 'website' for everything else. */
  type?: 'website' | 'article';
  /** A path on this site or a full URL. */
  image?: string;
  /** JSON-LD for this page only; removed again by the next page. */
  structuredData?: Record<string, unknown> | null;
}

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export function absoluteUrl(pathOrUrl: string) {
  return /^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : `${SITE_ORIGIN}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

/** Sets the tab title, description, robots, canonical, Open Graph and Twitter
 * tags (and this page's JSON-LD) for the page being shown. */
export function applyPageMeta(meta: PageMeta) {
  const url = `${SITE_ORIGIN}${meta.noindex ? '/' : meta.path}`;
  const image = absoluteUrl(meta.image ?? DEFAULT_IMAGE);
  document.title = meta.title;
  setMeta('name', 'description', meta.description);
  setMeta('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');
  setMeta('property', 'og:type', meta.type ?? 'website');
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:image', image);
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', meta.title);
  setMeta('name', 'twitter:description', meta.description);
  setMeta('name', 'twitter:image', image);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;

  document.getElementById(STRUCTURED_DATA_ID)?.remove();
  if (meta.structuredData) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = STRUCTURED_DATA_ID;
    // JSON.stringify can't end the script element early: '<' is escaped.
    script.textContent = JSON.stringify(meta.structuredData).replace(/</g, '\\u003c');
    document.head.appendChild(script);
  }
}
