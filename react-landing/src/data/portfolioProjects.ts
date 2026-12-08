/** The portfolio strip on the home page ("Projects That Reflect Our Vision"). */
export interface PortfolioProject {
  name: string;
  /** "Ganaur · Commercial" — short line under the name. */
  meta: string;
  image: string;
  alt: string;
  /** CSS object-position, to keep the subject in the small tile. */
  focus?: string;
  href: string;
}

export const portfolioProjects: PortfolioProject[] = [
  {
    name: 'Integrated Township',
    meta: 'Divine City · Ganaur',
    image: '/site-progress/suraksha/suraksha-divine-city-entrance.jpg',
    alt: 'Entrance canopy of the Divine City integrated township in Ganaur',
    href: '/our-work',
  },
  {
    name: 'Divine City Center',
    meta: 'Kurukshetra · Commercial',
    // Stand-in photo until a Divine City Center shot is supplied.
    image: '/site-progress/suraksha/suraksha-commercial-plaza.jpg',
    alt: 'Commercial plaza with retail frontage',
    focus: '30% 50%',
    href: '/our-work',
  },
  {
    name: 'The Destination',
    meta: 'Ganaur · Commercial',
    image: '/site-progress/suraksha/suraksha-destination-building.jpg',
    alt: 'The Destination commercial building with retail signage',
    focus: '42% 50%',
    href: '/our-work',
  },
  {
    name: 'Presidia Heights',
    meta: 'Ganaur · Apartments',
    image: '/site-progress/suraksha/suraksha-presidia-heights-wide.jpg',
    alt: 'Presidia Heights residential towers',
    focus: '38% 50%',
    href: '/our-work',
  },
  {
    name: 'Presidia Royal',
    meta: 'Residential',
    // Stand-in photo until a Presidia Royal shot is supplied.
    image: '/site-progress/suraksha/suraksha-residential-courtyard.jpg',
    alt: 'Residential towers around a landscaped courtyard',
    focus: '62% 50%',
    href: '/our-work',
  },
  {
    name: 'Suraksha Enclave',
    meta: 'Ganaur · Plotted township',
    image: '/townships/suraksha-hero.jpg',
    alt: 'Suraksha Enclave plotted township in Ganaur',
    href: '/residences/suraksha-enclave',
  },
  {
    name: 'OPS Divine Greens',
    meta: 'Karnal · Plotted township',
    image: '/townships/ops-hero.jpg',
    alt: 'OPS Divine Greens premium plotted township in Karnal',
    href: '/residences/ops-divine-greens',
  },
];
