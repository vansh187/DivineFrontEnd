import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { findBlogPost, readMinutes, type BlogBlock, type BlogPost } from '../data/blogPosts';
import { fetchGeneratedPost, isBlogSlug } from '../services/blogApi';
import { useBlogPosts } from '../hooks/useBlogPosts';
import { absoluteUrl, applyPageMeta, SITE_ORIGIN } from '../utils/pageMeta';
import { formatPressDate } from '../data/pressReleases';
import { contact } from '../data/contact';
import { BlogCard } from '../components/blog/BlogCard';
import { PageBackArrow } from '../components/PageBackArrow';
import { KeepTogether } from '../components/blog/KeepTogether';
import { ArrowRight } from '../components/home/AuReveal';
import '../styles/press.css';
import '../styles/listing.css';
import '../styles/blog.css';

/** How many other articles to suggest under an article. */
const MORE_ARTICLES = 3;
const SITE_NAME = 'Divine Vision Infratech';

type Loaded = { slug: string; status: 'loading' | 'found' | 'missing' | 'error'; post?: BlogPost };

/** A post the backend's scheduler wrote, fetched by its slug. Not used (and
 * nothing fetched) for a hand-written post. */
function useGeneratedPost(slug: string | undefined, handWritten: boolean): Loaded {
  const [loaded, setLoaded] = useState<Loaded>({ slug: '', status: 'loading' });
  const wanted = !handWritten && isBlogSlug(slug);
  useEffect(() => {
    if (!wanted || !slug) return;
    let live = true;
    fetchGeneratedPost(slug)
      .then((post) => {
        if (live) setLoaded(post ? { slug, status: 'found', post } : { slug, status: 'missing' });
      })
      .catch(() => {
        if (live) setLoaded({ slug, status: 'error' });
      });
    return () => {
      live = false;
    };
  }, [slug, wanted]);
  if (!wanted) return { slug: slug ?? '', status: 'missing' };
  // Still showing the last post's result while this one loads: it is loading.
  return loaded.slug === slug ? loaded : { slug: slug ?? '', status: 'loading' };
}

/** schema.org BlogPosting, so search engines read the post as an article. */
function blogPostingData(post: BlogPost) {
  const url = `${SITE_ORIGIN}/blogs/${post.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    image: [absoluteUrl(post.image)],
    articleSection: post.category,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    author: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN },
  };
}

/** Page tags for a scheduled post: its own once loaded; noindex only when it
 * certainly doesn't exist (a brief API outage must not drop a real post). */
function useGeneratedPostMeta(loaded: Loaded, handWritten: boolean) {
  useEffect(() => {
    if (handWritten) return; // RouteMetadata sets a hand-written post's tags from seo-pages.json
    const { status, post, slug } = loaded;
    if (status === 'found' && post) {
      applyPageMeta({
        title: `${post.title} | ${SITE_NAME}`,
        description: post.excerpt,
        path: `/blogs/${post.slug}`,
        noindex: false,
        type: 'article',
        image: post.image,
        structuredData: blogPostingData(post),
      });
    } else {
      applyPageMeta({
        title: status === 'missing' ? `Article not found | ${SITE_NAME}` : `Blog | ${SITE_NAME}`,
        description: '',
        path: `/blogs/${slug}`,
        noindex: status === 'missing',
      });
    }
  }, [loaded, handWritten]);
}

function Block({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case 'h2':
      return <h2>{block.text}</h2>;
    case 'h3':
      return <h3>{block.text}</h3>;
    case 'list':
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'quote':
      return (
        <blockquote className="au-post-quote">
          <p>{block.text}</p>
          {block.cite && <cite>{block.cite}</cite>}
        </blockquote>
      );
    case 'figure': {
      // Square and upright photos stay narrower, so they never fill the screen.
      const upright = block.height >= block.width * 0.8;
      return (
        <figure className={upright ? 'au-post-figure is-upright' : 'au-post-figure'}>
          <img
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            loading="lazy"
            decoding="async"
          />
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );
    }
    default:
      return <p>{block.text}</p>;
  }
}

function Breadcrumbs() {
  return (
    <div className="au-ph-top au-article-top">
      <PageBackArrow fallback="/blogs" />
      <nav className="au-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/blogs">Blog</Link>
      </nav>
    </div>
  );
}

/**
 * /blogs/<slug>: one article, laid out like a magazine feature. A centred
 * heading (category, title, standfirst, date and reading time), a wide cover
 * photo, then the text in a reading column that opens with a drop cap and
 * carries its own photos and pull-quotes. A thin gold bar along the top of the
 * screen shows how far you have read. Then a short contact strip and more
 * articles.
 */
export function BlogPostPage() {
  const { slug } = useParams();
  const handWrittenPost = findBlogPost(slug);
  const loaded = useGeneratedPost(slug, Boolean(handWrittenPost));
  useGeneratedPostMeta(loaded, Boolean(handWrittenPost));
  const allPosts = useBlogPosts();
  const post = handWrittenPost ?? loaded.post;

  if (!post) {
    const message =
      loaded.status === 'loading'
        ? 'Loading the article…'
        : loaded.status === 'error'
          ? 'This article could not be loaded right now. Please try again in a moment.'
          : 'This article could not be found.';
    return (
      <main className="au-page au-listing au-article" aria-busy={loaded.status === 'loading'}>
        <div className="au-wrap">
          <div className="au-article-col">
            <Breadcrumbs />
            <h1 className="au-article-h1">{message}</h1>
            {loaded.status !== 'loading' && (
              <Link className="au-text-link" to="/blogs">
                See all articles <ArrowRight />
              </Link>
            )}
          </div>
        </div>
      </main>
    );
  }

  const more = allPosts.filter((other) => other.slug !== post.slug).slice(0, MORE_ARTICLES);

  return (
    <main className="au-page au-listing au-article au-post">
      <div className="au-post-progress" aria-hidden="true" />
      <div className="au-wrap">
        <article>
          <div className="au-post-crumbs">
            <Breadcrumbs />
          </div>

          <header className="au-post-head">
            <p className="au-article-cat">{post.category}</p>
            <h1 className="au-article-h1 au-post-title">
              <KeepTogether text={post.title} />
            </h1>
            <p className="au-post-standfirst">{post.excerpt}</p>
            <p className="au-bl-meta au-post-meta">
              <time dateTime={post.date}>{formatPressDate(post.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{readMinutes(post)} min read</span>
              <span className="au-post-by">
                <span aria-hidden="true">·</span> Divine Vision Editorial
              </span>
            </p>
          </header>

          <figure className="au-post-cover">
            <img src={post.image} alt={post.imageAlt} decoding="async" fetchPriority="high" />
          </figure>

          <div className="au-article-col">
            <div className="au-prose au-post-prose">
              {post.body.map((block, index) => (
                <Block key={index} block={block} />
              ))}
            </div>

            {post.sources && post.sources.length > 0 && (
              <section className="au-post-sources" aria-labelledby="post-sources">
                <h2 id="post-sources">Sources</h2>
                <ul>
                  {post.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer nofollow">
                        {source.title}
                      </a>
                      {source.publisher && <span className="au-post-source-by"> · {source.publisher}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <aside className="au-press-contact au-article-cta">
              <p>
                <strong>Have a question about buying a plot?</strong>
                <span>Our team can walk you through approvals, pricing and site visits.</span>
              </p>
              <a className="au-btn au-btn-line" href={contact.phoneHref}>
                Call {contact.phone}
              </a>
            </aside>
          </div>
        </article>

        {more.length > 0 && (
          <section className="au-article-more" aria-labelledby="more-articles">
            <div className="au-article-more-head">
              <h2 id="more-articles">More from the blog.</h2>
              <Link className="au-text-link" to="/blogs">
                All articles <ArrowRight />
              </Link>
            </div>
            <ol className="au-bl-grid">
              {more.map((other) => (
                <BlogCard key={other.slug} post={other} />
              ))}
            </ol>
          </section>
        )}
      </div>
    </main>
  );
}
