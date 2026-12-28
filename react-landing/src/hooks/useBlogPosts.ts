import { useEffect, useMemo, useState } from 'react';
import { blogByDate, type BlogPost } from '../data/blogPosts';
import { loadGeneratedPosts, mergePosts } from '../services/blogApi';

/** Every blog post, newest first: the hand-written ones at once, the scheduled
 * ones from the API as soon as they arrive (or never, if it can't be reached). */
export function useBlogPosts(): BlogPost[] {
  const [generated, setGenerated] = useState<BlogPost[]>([]);
  useEffect(() => {
    let live = true;
    loadGeneratedPosts().then((posts) => {
      if (live) setGenerated(posts);
    });
    return () => {
      live = false;
    };
  }, []);
  return useMemo(() => mergePosts(blogByDate, generated), [generated]);
}
