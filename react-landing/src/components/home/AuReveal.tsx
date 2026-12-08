import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';

/** Fires once, the first time `ref` scrolls into view. */
export function useInViewOnce<T extends Element>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || inView) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, threshold]);

  return [ref, inView] as const;
}

interface AuRevealProps {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  id?: string;
}

/** Fade-and-lift on first view, using the mockup's `.au-rv` timing. */
export function AuReveal({ as: Tag = 'div', className = '', children, id }: AuRevealProps) {
  const [ref, inView] = useInViewOnce<HTMLElement>();
  return (
    <Tag ref={ref} id={id} className={`au-rv${inView ? ' is-in' : ''}${className ? ` ${className}` : ''}`}>
      {children}
    </Tag>
  );
}

export function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
