import type { NavLink } from './types';
import { brochures } from './brochures';
import { liveTownships } from './liveTownships';
import { company } from './company';

export const navLinks: NavLink[] = [
  { label: 'Projects', href: '/residences' },
  { label: 'Our Work', href: '/our-work' },
  { label: 'Our Story', href: '/our-story' },
];

/** A dropdown choice: a label, a one-line note and where it goes. */
export interface HeaderMenuLink {
  label: string;
  note: string;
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
 */
export const projectMenuLinks: HeaderMenuLink[] = [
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
  /** Where the top-level item goes when it has no sub-links. */
  link?: MenuLink;
  subs?: MenuLink[];
}

/** The menu's photo panel uses only photos the client supplied, so some repeat. */
export const fullMenu: MenuItem[] = [
  {
    label: 'About Us',
    image: '/townships/divine-city-centre.jpg',
    subs: aboutMenuLinks.map(({ label, href }) => ({ label, href })),
  },
  {
    // Same two choices as the header's "Our Projects" dropdown.
    label: 'Our Projects',
    image: '/townships/ops-divine-greens-entrance.jpg',
    subs: projectMenuLinks.map(({ label, href }) => ({ label, href })),
  },
  // One-line items: each opens its page directly (menu only, not the header bar).
  {
    label: 'Life at Divine Vision',
    image: '/townships/presidia-royal.jpg',
    link: { label: 'Life at Divine Vision', href: '/life-at-divine-vision' },
  },
  {
    label: 'Public Relation',
    image: '/townships/the-destination.jpg',
    link: { label: 'Public Relation', href: '/newsroom' },
  },
  {
    label: 'Blogs',
    image: '/townships/presidia-royal.jpg',
    link: { label: 'Blogs', href: '/blogs' },
  },
  {
    label: 'Awards',
    image: '/townships/divine-city-centre.jpg',
    link: { label: 'Awards', href: '/awards' },
  },
  {
    label: 'Customer Portal',
    image: '/townships/ops-divine-greens-entrance.jpg',
    subs: [
      { label: 'Owner Login', action: 'sign-in' },
      { label: 'Book a Plot Online', href: '/book-plot' },
      { label: 'Download Brochure', download: brochures.divineVision.href, fileName: brochures.divineVision.fileName },
      { label: 'FAQs', href: '/faq' },
    ],
  },
  {
    label: 'Legal & Disclosures',
    image: '/townships/the-destination.jpg',
    subs: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms & Conditions', href: '/terms-conditions' },
    ],
  },
  {
    label: 'Contact Us',
    image: '/townships/presidia-royal.jpg',
    link: { label: 'Contact Us', action: 'book-visit' },
  },
];
