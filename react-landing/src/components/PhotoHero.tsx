import type { CSSProperties, ReactNode } from 'react';
import '../styles/photoHero.css';

interface PhotoHeroBase {
  /** Path without size or extension: `/founder/leadership-boardroom` serves
   *  `-900.webp`, `-1774.webp` and the matching `.jpg` files. */
  image: string;
  /** Widths saved for `image`, smallest first; the largest is the fallback. */
  widths: number[];
  /** The picture's own size in pixels. */
  width: number;
  height: number;
  /** The id of the page's h1, which labels the section. */
  titleId: string;
  /**
   * Where the picture is anchored when a sliver has to be trimmed, as an
   * object-position: '70% 100%' trims mostly from the left and only from the
   * top. Point it at the side with the most empty margin.
   */
  focus: string;
  /** A small label in the picture's top-right corner, e.g. "Artist's impression" on a render. */
  note?: string;
}

type PhotoHeroProps = PhotoHeroBase &
  (
    | {
        /** The words built into the picture, repeated for screen readers and search. */
        title: string;
        subtitle?: string;
        children?: never;
      }
    | {
        /**
         * For a photograph with no words in it: what to show over its lower
         * left, on a navy shade, as on the home page. Must include the page's
         * h1, with the id `titleId`.
         */
        children: ReactNode;
        title?: never;
        subtitle?: never;
      }
  );

/**
 * A page opening that is one designed picture with its title built in, made
 * for computer screens at about 2.2 : 1 (2400 × 1100). On computers it fills
 * the space under the header edge to edge, so nobody scrolls to see it; the
 * hero stays between 2 : 1 and 2.4 : 1, so at most a thin sliver of the
 * picture's margin is trimmed. On phones it shows whole, at its own shape.
 */
export function PhotoHero({
  image,
  widths,
  width,
  height,
  title,
  subtitle,
  titleId,
  focus,
  note,
  children,
}: PhotoHeroProps) {
  const largest = widths[widths.length - 1];
  const set = (ext: string) => widths.map((w) => `${image}-${w}.${ext} ${w}w`).join(', ');
  const style = { '--ph-focus': focus } as CSSProperties;

  return (
    <section className={children ? 'au-photo-hero has-copy' : 'au-photo-hero'} aria-labelledby={titleId} style={style}>
      {children ? (
        <div className="au-photo-hero-copy">{children}</div>
      ) : (
        <>
          <h1 className="sr-only" id={titleId}>
            {title}
          </h1>
          {subtitle && <p className="sr-only">{subtitle}</p>}
        </>
      )}
      {note && <p className="au-photo-hero-note">{note}</p>}
      <picture>
        <source type="image/webp" srcSet={set('webp')} sizes="100vw" />
        <img
          src={`${image}-${largest}.jpg`}
          srcSet={set('jpg')}
          sizes="100vw"
          width={width}
          height={height}
          alt=""
          fetchPriority="high"
          decoding="async"
        />
      </picture>
    </section>
  );
}
