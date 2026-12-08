import { useMemo, useState } from 'react';
import { blogByDate } from '../data/blogPosts';
import { BlogCard } from '../components/blog/BlogCard';
import { PageBackArrow } from '../components/PageBackArrow';
import '../styles/press.css';
import '../styles/listing.css';
import '../styles/blog.css';

const ALL = 'All';

/** /blogs: every article newest first, in one even grid, filterable by category. */
export function BlogPage() {
  const [category, setCategory] = useState(ALL);
  const categories = useMemo(() => [ALL, ...new Set(blogByDate.map((post) => post.category))], []);
  const posts = category === ALL ? blogByDate : blogByDate.filter((post) => post.category === category);

  return (
    <main className="au-page au-listing au-blogs">
      <div className="au-wrap">
        <header className="au-ph">
          <div className="au-ph-top">
            <PageBackArrow />
            <span className="au-eyebrow">Blog</span>
          </div>
          <h1 className="au-ph-h1">
            Insights <em>for Buyers.</em>
          </h1>
        </header>

        <div className="au-toolbar">
          <div className="au-tabs" role="group" aria-label="Filter articles by category">
            {categories.map((label) => (
              <button
                key={label}
                type="button"
                className={label === category ? 'is-active' : undefined}
                aria-pressed={label === category}
                onClick={() => setCategory(label)}
              >
                {label === ALL ? 'All articles' : label}
              </button>
            ))}
          </div>
        </div>

        <ol className="au-bl-grid">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </ol>
      </div>
    </main>
  );
}
