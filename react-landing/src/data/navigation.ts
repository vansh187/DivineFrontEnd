import type { NavLink } from './types';
import { brochures } from './brochures';
import { company } from './company';

export const navLinks: NavLink[] = [
  { label: 'Projects', href: '/residences' },
  { label: 'Our Work', href: '/our-work' },
  { label: 'Our Story', href: '/our-story' },
];

/** A dropdown choice: a label, an optional one-line note and where it goes. */
export interface HeaderMenuLink {
  label: string;
  note?: string;
  href: string;
}

/**
 * "About Us" in the full-screen (☰) menu only: "Our Company" is /about-us and
 * the founder's story is /our-story.
 */
export const aboutMenuLinks: HeaderMenuLink[] = [
  { label: 'Our Company', note: `Divine Vision Infratech · since ${company.foundedYear}`, href: '/about-us' },
  { label: 'Founder’s Page', note: 'Himashu Luthra', href: '/our-story' },
];

/**
 * "Our Projects" dropdown in the desktop header: residential townships (their
 * listing page) and the commercial projects (the home page portfolio strip).
 * Headings only: the client asked for no project names under them.
 */
export const projectMenuLinks: HeaderMenuLink[] = [
  { label: 'Residential Projects', href: '/residences' },
  { label: 'Industrial Projects', href: '/#projects' },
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
  /** Where the top-level item goes when it has no sub-links. */
  link?: MenuLink;
  subs?: MenuLink[];
}

/** The full-screen menu's sections, in order. */
export const fullMenu: MenuItem[] = [
  {
    label: 'About Us',
    subs: aboutMenuLinks.map(({ label, href }) => ({ label, href })),
  },
  {
    // Same two choices as the header's "Our Projects" dropdown.
    label: 'Our Projects',
    subs: projectMenuLinks.map(({ label, href }) => ({ label, href })),
  },
  // One-line items: each opens its page directly (menu only, not the header bar).
  {
    label: 'Life at Divine Vision',
    link: { label: 'Life at Divine Vision', href: '/life-at-divine-vision' },
  },
  {
    label: 'Public Relation',
    link: { label: 'Public Relation', href: '/newsroom' },
  },
  {
    label: 'Blogs',
    link: { label: 'Blogs', href: '/blogs' },
  },
  {
    label: 'Awards',
    link: { label: 'Awards', href: '/awards' },
  },
  {
    label: 'Careers',
    link: { label: 'Careers', href: '/careers' },
  },
  {
    label: 'Customer Portal',
    subs: [
      { label: 'Owner Login', action: 'sign-in' },
      { label: 'Book a Plot Online', href: '/book-plot' },
      { label: 'Download Brochure', download: brochures.divineVision.href, fileName: brochures.divineVision.fileName },
      { label: 'FAQs', href: '/faq' },
    ],
  },
  {
    label: 'Legal & Disclosures',
    subs: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms & Conditions', href: '/terms-conditions' },
    ],
  },
  {
    label: 'Contact Us',
    link: { label: 'Contact Us', action: 'book-visit' },
  },
];
