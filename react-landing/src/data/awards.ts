/**
 * Awards: /awards. One entry per awards evening, newest first on the page.
 *
 * Every detail here is taken from the award itself (the plaque and trophy in
 * the photographs) or the company's own announcement; add a new evening only
 * with its real award names, organiser and photographs.
 */

export interface Honour {
  /** Who it recognises, as a short label: "For the company". */
  label: string;
  /** The award's name as printed on it. */
  title: string;
  /** The award year as printed on it: "2024–25". */
  season: string;
  recipient: string;
  /** The recipient's role, for an award to a person. */
  role?: string;
}

export interface AwardPhoto {
  /** Path without size or extension: `-<width>.webp` and `.jpg` are served. */
  image: string;
  /** Widths saved, smallest first. */
  widths: number[];
  /** The largest file's size in pixels. */
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** Where the picture is anchored when it is cropped (an object-position). */
  focus?: string;
}

export interface AwardEvent {
  id: string;
  /** ISO date of the evening, YYYY-MM-DD. */
  date: string;
  organiser: string;
  /** Who did the research behind the selection, as printed on the award. */
  research?: string;
  venue: string;
  heading: string;
  /** About the awards themselves: shown above their cards. */
  intro: string;
  /** About the evening: shown beside its portrait. */
  summary: string;
  honours: Honour[];
  /** The wide photo of the evening: the page's opening picture. */
  hero: AwardPhoto;
  /** The upright photo shown beside the evening's details. */
  photo: AwardPhoto;
  /** The company's own announcement. */
  announcement?: { href: string; label: string };
}

export const awardEvents: AwardEvent[] = [
  {
    id: 'asiaone-2025',
    date: '2025-04-16',
    organiser: 'AsiaOne Magazine',
    research: 'United Research Services',
    venue: 'Pragati Maidan, New Delhi',
    heading: 'Two honours from AsiaOne.',
    intro:
      'AsiaOne Magazine honoured us twice in one evening: once for the company, naming Divine Vision Infratech India’s Fastest Growing Real Estate Developer 2024–25, and once for its leadership, naming our Managing Director, Mr. Himashu Luthra, among the Most Influential Young Leaders 2024–25. Both selections were based on research by United Research Services.',
    summary:
      'Mr. Himashu Luthra received the honours at AsiaOne Magazine’s awards evening at Pragati Maidan, New Delhi. For all of us at Divine Vision Infratech, they recognise the townships our team has delivered and the families who have placed their trust in us.',
    honours: [
      {
        label: 'For the company',
        title: 'India’s Fastest Growing Real Estate Developer',
        season: '2024–25',
        recipient: 'Divine Vision Infratech Pvt. Ltd.',
      },
      {
        label: 'For our leadership',
        title: 'Most Influential Young Leaders',
        season: '2024–25',
        recipient: 'Mr. Himashu Luthra',
        role: 'Managing Director',
      },
    ],
    hero: {
      image: '/awards/asiaone-2025-stage',
      widths: [1200, 1920, 2560],
      width: 2560,
      height: 1707,
      alt: 'Mr. Himashu Luthra receiving the award plaque on stage at the AsiaOne awards evening',
      caption: 'Receiving the award on stage, Pragati Maidan, New Delhi.',
      // The two people stand just left of centre; keep them in frame on phones.
      focus: '50% 45%',
    },
    photo: {
      image: '/awards/asiaone-2025-honours',
      widths: [720, 1200],
      width: 1200,
      height: 1500,
      alt: 'Mr. Himashu Luthra holding the Most Influential Young Leaders trophy and the Fastest Growing Real Estate Developer plaque',
      caption: 'Mr. Himashu Luthra with both honours.',
    },
    announcement: {
      href: 'https://www.instagram.com/p/DIixEtTxVih/',
      label: 'See our announcement on Instagram',
    },
  },
];

/** Newest first. */
export const awardsByDate: AwardEvent[] = [...awardEvents].sort((a, b) => b.date.localeCompare(a.date));

/** "April 2025". */
export function awardMonth(date: string) {
  const [year, month] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
