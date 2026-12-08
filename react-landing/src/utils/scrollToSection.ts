import type { MouseEvent } from 'react';
import type Lenis from 'lenis';

let activeLenis: Lenis | null = null;

/** useLenis registers its instance here so in-page links can scroll through it
 *  instead of fighting it with a native hash jump. */
export function registerLenis(instance: Lenis | null) {
  activeLenis = instance;
}

/** Clears the fixed header (92px when solid) with a little breathing room. */
const HEADER_OFFSET = -100;

export function scrollToSection(id: string): boolean {
  const target = document.getElementById(id);
  if (!target) return false;
  const offset = id === 'top' ? 0 : HEADER_OFFSET;
  if (activeLenis) {
    activeLenis.scrollTo(target, { offset });
  } else {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }
  return true;
}

/** onClick for `<a href="#id">`: smooth-scrolls when the section is on this page. */
export function onSectionClick(id: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (scrollToSection(id)) event.preventDefault();
  };
}
