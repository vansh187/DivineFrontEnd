import type { ReactNode } from 'react';

/** Line drawings on a 24-unit grid, one per kind of amenity. */
const shapes = {
  security: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z" />
      <path d="m8.8 12.2 2.3 2.3 4.3-4.6" />
    </>
  ),
  play: (
    <>
      <path d="M4 20V7h3v13M4 11h3" />
      <path d="M7 8.5 16.5 18H20" />
      <circle cx="17" cy="6" r="1.8" />
    </>
  ),
  park: (
    <>
      <path d="M12 21v-6M12 15c-3.6 0-6-2.3-6-5.4C6 6.4 8.7 3 12 3s6 3.4 6 6.6C18 12.7 15.6 15 12 15z" />
      <path d="M4 21h16" />
    </>
  ),
  club: (
    <>
      <path d="M3 21h18M5 21V9l7-5 7 5v12" />
      <path d="M9.5 21v-5h5v5M9 11.5h6" />
    </>
  ),
  tennis: (
    <>
      <ellipse cx="9.5" cy="9.5" rx="5" ry="5.8" transform="rotate(-45 9.5 9.5)" />
      <path d="m13.4 13.4 6.1 6.1" />
      <circle cx="18.5" cy="5.5" r="2" />
    </>
  ),
  cricket: (
    <>
      <path d="m16.5 3 4.5 4.5L11.5 17 7 12.5z" />
      <path d="m9.2 14.8-4.7 4.7" />
      <circle cx="6" cy="6.5" r="2.2" />
    </>
  ),
  amphitheatre: (
    <>
      <path d="M3 19h18" />
      <path d="M4.5 19a7.5 7.5 0 0 1 15 0M8.5 19a3.5 3.5 0 0 1 7 0" />
      <path d="M12 4v4" />
    </>
  ),
  cycling: (
    <>
      <circle cx="6" cy="16" r="3.5" />
      <circle cx="18" cy="16" r="3.5" />
      <path d="M6 16 9.5 9h6l2.5 7M9.5 9l3.5 7H6M14 6h2.5l-1 3" />
    </>
  ),
  temple: (
    <>
      <path d="M12 2.5V5M8 10.5 12 5l4 5.5" />
      <path d="M7 10.5h10V20H7zM10 20v-4h4v4M4 20h16" />
    </>
  ),
  sewage: (
    <>
      <path d="M12 3.5c3 3.6 5 6.4 5 9a5 5 0 0 1-10 0c0-2.6 2-5.4 5-9z" />
      <path d="M9.6 13.2A2.5 2.5 0 0 0 12 15.5" />
    </>
  ),
  rain: (
    <>
      <path d="M7 14a4 4 0 0 1 .4-8 5 5 0 0 1 9.6 1.4 3.4 3.4 0 0 1 .2 6.6z" />
      <path d="M9 17v2.5M12 17v3.5M15 17v2.5" />
    </>
  ),
  jogging: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="5" />
      <rect x="7" y="10.2" width="10" height="3.6" rx="1.8" />
    </>
  ),
  yoga: (
    <>
      <circle cx="12" cy="5" r="2" />
      <path d="M12 8.5v5M6.5 10.5l5.5 2 5.5-2" />
      <path d="M4.5 19c2.2-2.4 4.7-3.5 7.5-3.5s5.3 1.1 7.5 3.5M8 19h8" />
    </>
  ),
  basketball: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5v17M6 6c2.6 2.6 2.6 9.4 0 12M18 6c-2.6 2.6-2.6 9.4 0 12" />
    </>
  ),
  badminton: (
    <>
      <path d="M7.5 3.5 10 15M16.5 3.5 14 15M12 3.5V15M7.5 3.5h9" />
      <path d="M10 15h4v1.5a2 2 0 0 1-4 0z" />
    </>
  ),
  gym: (
    <>
      <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
    </>
  ),
  shopping: (
    <>
      <path d="M5 8h14l-1.2 12H6.2z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </>
  ),
  other: (
    <>
      <path d="M12 3.5 14.2 9.8 20.5 12l-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

type AmenityShape = keyof typeof shapes;

/** Words in an amenity's name, in the order they are checked: kids' parks before parks. */
const keywords: [string[], AmenityShape][] = [
  [['security', 'guard'], 'security'],
  [['kid', 'children', 'play'], 'play'],
  [['club', 'community', 'hall'], 'club'],
  [['tennis'], 'tennis'],
  [['cricket'], 'cricket'],
  [['amphitheatre'], 'amphitheatre'],
  [['cycl'], 'cycling'],
  [['temple'], 'temple'],
  [['sewage', 'stp'], 'sewage'],
  [['rain'], 'rain'],
  [['jog', 'track'], 'jogging'],
  [['yoga'], 'yoga'],
  [['basketball'], 'basketball'],
  [['badminton'], 'badminton'],
  [['gym'], 'gym'],
  [['shop', 'arcade', 'market'], 'shopping'],
  [['park', 'garden', 'green'], 'park'],
];

export function amenityShape(name: string): AmenityShape {
  const lower = name.toLowerCase();
  return keywords.find(([words]) => words.some((word) => lower.includes(word)))?.[1] ?? 'other';
}

/** A small line icon for an amenity, chosen from the words in its name. */
export function AmenityIcon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[amenityShape(name)]}
    </svg>
  );
}
