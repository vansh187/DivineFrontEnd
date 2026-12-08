import type { NavLink } from './types';
import { brochures } from './brochures';
import { liveTownships } from './liveTownships';

export const navLinks: NavLink[] = [
  { label: 'Projects', href: '/residences' },
  { label: 'Our Work', href: '/our-work' },
  { label: 'Our Story', href: '/our-story' },
];

/**
 * "Our Projects" dropdown in the desktop header: residential townships (their
 * listing page) and the commercial projects (the home page portfolio strip).
 */
export const projectMenuLinks = [
  {
    label: 'Residential Projects',
    note: liveTownships.map((t) => t.name).join(' · '),
    href: '/residences',
  },
  { label: 'Industrial Projects', note: 'Divine City Center · The Destination', href: '/#projects' },
];

/**
 * A link in the full-screen menu. `href` is a route (optionally with a
 * #section on the home page), `download` is a static file, and `action`
 * names something the menu itself performs (open the visit drawer, sign in).
 */
export type MenuLink =
  | { label: string; href: string }
  | { label: string; download: string; fileName: string }
  | { label: string; action: 'book-visit' | 'sign-in' };

export interface MenuItem {
  label: string;
  image: string;
  caption: string;
  /** Where the top-level item goes when it has no sub-links. */
  link?: MenuLink;
  subs?: MenuLink[];
}

export const fullMenu: MenuItem[] = [
  {
    label: 'About',
    image: '/site-progress/suraksha/suraksha-gate-arch.jpg',
    caption: 'Divine City · Ganaur · 2006',
    subs: [
      { label: 'Our Story', href: '/our-story' },
      { label: 'FAQs', href: '/faq' },
    ],
  },
  {
    // Same two choices as the header's "Our Projects" dropdown.
    label: 'Our Projects',
    image: '/townships/ops-hero.jpg',
    caption: 'The Florence Club · OPS Divine Greens',
    subs: projectMenuLinks.map(({ label, href }) => ({ label, href })),
  },
  {
    label: 'Customer Portal',
    image: '/townships/ops-entrance.jpg',
    caption: 'OPS Divine Greens · Karnal',
    subs: [
      { label: 'Owner Login', action: 'sign-in' },
      { label: 'Book a Plot Online', href: '/book-plot' },
      { label: 'Download Brochure', download: brochures.divineVision.href, fileName: brochures.divineVision.fileName },
    ],
  },
  {
    label: 'Legal & Disclosures',
    image: '/site-progress/suraksha/suraksha-enclave-gate.jpg',
    caption: 'Suraksha Enclave · HRERA-PKL-SNP-972-2026',
    subs: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms & Conditions', href: '/terms-conditions' },
    ],
  },
  {
    label: 'Contact Us',
    image: '/stories/garden-life-poster.jpg',
    caption: 'Garden life · OPS Divine Greens',
    link: { label: 'Contact Us', action: 'book-visit' },
  },
];
