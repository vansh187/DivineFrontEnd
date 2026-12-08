import { Link } from 'react-router-dom';
import { blogHref, readMinutes, type BlogPost } from '../../data/blogPosts';
import { formatPressDate } from '../../data/pressReleases';
import { ArrowRight } from '../home/AuReveal';
import { KeepTogether } from './KeepTogether';

/**
 * One article as a card: a short, wide photo, then category and date, the
 * title, a two-line summary and the reading time. Used on the home page,
 * /blogs and under each article. The whole card opens the article: the title
 * link covers it through `.au-card-link::after`.
 */
export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <li className="au-bl-card">
      <div className="au-bl-media">
        <img src={post.image} alt={post.imageAlt} loading="lazy" decoding="async" />
      </div>
      <div className="au-bl-body">
        <p className="au-bl-meta">
          <span className="au-bl-cat">{post.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.date}>{formatPressDate(post.date)}</time>
        </p>
        <h3 className="au-bl-title">
          <Link className="au-card-link" to={blogHref(post)}>
            <KeepTogether text={post.title} />
          </Link>
        </h3>
        <p className="au-bl-excerpt">{post.excerpt}</p>
        <div className="au-bl-foot">
          <span>{readMinutes(post)} min read</span>
          <span className="au-bl-more" aria-hidden="true">
            Read article <ArrowRight />
          </span>
        </div>
      </div>
    </li>
  );
}
