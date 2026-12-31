import { contact } from './contact';

export interface ProjectSpec {
  label: string;
  value: string;
}

/** The line icons a project's highlights can use. */
export type HighlightIcon = 'highway' | 'road' | 'club' | 'sport' | 'park' | 'shield' | 'home' | 'industry';

/**
 * The long-form content of a project page. Every part is optional: a page
 * shows the sections it has content for, so a project can be filled in step
 * by step.
 */
export interface ProjectStory {
  /** One line under the name in the opening. */
  tagline: string;
  overview: { title: string; sub: string; paragraphs: string[] };
  highlights: { title: string; text: string; icon: HighlightIcon }[];
  plots: { title: string; sub: string; paragraphs: string[]; facts: ProjectSpec[] };
  /** A line about each amenity, by its name in `amenities`. */
  amenityNotes: Record<string, string>;
  locationIntro: string;
  faqs: { q: string; a: string }[];
}

/**
 * One entry per live (bookable) township. Adding an entry here — plus its
 * journeyStops page content — is all it takes for a new project to appear in
 * the home page project stack, the header "Our Projects" dropdown, the
 * full-screen menu and the footer. Array order is display order.
 */
export interface ProjectDetail {
  id: string;
  /** Town shown on the "Now booking · …" tag. */
  town: string;
  /** Short location line for menus, e.g. "Karnal · NH-1". */
  locality: string;
  /** Home page card: photo and one-paragraph pitch. Falls back to the
   *  project's hero image and description when omitted. */
  card?: { image?: string; blurb?: string };
  amenities: string[];
  specs: ProjectSpec[];
  story?: ProjectStory;
}

/* OPS Divine Greens' figures, written once and used throughout its page. */
const OPS = {
  rera: 'HRERA-PKL-KRL-621-2024',
  plots: '368',
  plotSizes: '125–180 sq yd',
  area: '24 acres',
  address: 'Village Gangar and Shamgarh, Tehsil Nilokheri, Sector 16, Taraori, Karnal, Haryana 132116',
};

const SURAKSHA = {
  rera: 'HRERA-PKL-SNP-972-2026',
  plots: '750',
  plotSizes: '120–180 sq yd',
  area: '29 acres',
  address: 'Sector 15, Barhi, near the Rail Coach Factory and HSIIDC Barhi, Ganaur, District Sonipat, Haryana',
};

export const projectDetails: ProjectDetail[] = [
  {
    id: 'ops-divine-greens',
    town: 'Karnal',
    locality: 'Karnal · NH-1',
    card: {
      image: '/townships/ops-entrance.jpg',
      blurb:
        'A premium plotted township bang on NH-1 Karnal Extension — the Florence Club, a 24 m spine road and parks planned for the fifth year, not just the ribbon-cutting.',
    },
    amenities: [
      'Florence Club',
      'Tennis court',
      'Cricket pitch',
      'Amphitheatre',
      'Cycling track',
      "Two children's parks",
      'Temple',
      'Sewage treatment plant',
    ],
    specs: [
      { label: 'RERA no.', value: OPS.rera },
      { label: 'Total plots', value: `${OPS.plots} plots` },
      { label: 'Plot sizes', value: OPS.plotSizes },
      { label: 'Total area', value: OPS.area },
    ],
    story: {
      tagline: 'A premium plotted township on NH-44, Karnal',
      overview: {
        title: 'A premium plotted township on NH-44, Karnal.',
        sub: 'Karnal’s greenest township',
        paragraphs: [
          `OPS Divine Greens is a premium plotted township by Divine Vision Infratech on the NH-44 (old NH-1) Karnal extension, near Taraori. Spread across ${OPS.area}, it offers ${OPS.plots} residential plots from ${OPS.plotSizes}, laid out around a 24-metre spine road and landscaped boulevards.`,
          'Owning a plot here means building the home you have in mind, on your own land, within a planned community. The Florence Club, a tennis court, a cricket pitch, an amphitheatre, two children’s parks and a temple are all inside the township, so leisure and everyday life stay close to home.',
          `The project is registered with Haryana RERA (${OPS.rera}) and was launched in 2023. Work is visible on the ground today: the entrance plaza, the central boulevard and the internal roads are built, and development continues across the plotted sectors.`,
        ],
      },
      highlights: [
        {
          icon: 'highway',
          title: 'Right on NH-44',
          text: 'The township fronts the Delhi–Chandigarh highway, so Karnal, Panipat and the wider NCR are a straight drive away.',
        },
        {
          icon: 'road',
          title: 'A 24-metre spine road',
          text: 'A broad central boulevard with a landscaped median and street lighting runs through the layout and links every sector.',
        },
        {
          icon: 'club',
          title: 'The Florence Club',
          text: 'A clubhouse at the heart of the township, for gatherings, celebrations and time with neighbours.',
        },
        {
          icon: 'sport',
          title: 'Sport inside the township',
          text: 'A tennis court, a cricket pitch and a cycling track, so staying active is part of everyday life for every age.',
        },
        {
          icon: 'park',
          title: 'Parks and open spaces',
          text: 'Two children’s parks, an amphitheatre and landscaped greens between the plotted sectors.',
        },
        {
          icon: 'shield',
          title: 'RERA registered',
          text: `Registered with Haryana RERA as ${OPS.rera}, so the project’s approvals and details are on public record.`,
        },
      ],
      plots: {
        title: `Plots from ${OPS.plotSizes}.`,
        sub: 'Plots & masterplan',
        paragraphs: [
          `${OPS.plots} residential plots between ${OPS.plotSizes}: sizes that suit an independent home for a growing family, with room to plan it your way.`,
          'The masterplan places the plotted sectors around the spine road, with the Florence Club, the sports courts and the parks close to every home and the entrance plaza opening straight onto the highway.',
        ],
        facts: [
          { label: 'Plot sizes', value: OPS.plotSizes },
          { label: 'Total plots', value: OPS.plots },
          { label: 'Spine road', value: '24 metres' },
          { label: 'Township area', value: OPS.area },
        ],
      },
      amenityNotes: {
        'Florence Club': 'The township’s clubhouse, for gatherings, celebrations and leisure.',
        'Tennis court': 'A full court for regular games and coaching.',
        'Cricket pitch': 'A practice pitch inside the township, for weekend matches.',
        Amphitheatre: 'An open-air setting for festivals, performances and community events.',
        'Cycling track': 'A dedicated track for safe rides, morning or evening.',
        "Two children's parks": 'Safe, landscaped play areas within easy reach of the homes.',
        Temple: 'A place of worship within the township.',
        'Sewage treatment plant': 'On-site treatment that keeps the township clean and sustainable.',
      },
      locationIntro:
        'Set right on NH-44 near Taraori, OPS Divine Greens keeps Karnal city, schools, hospitals and the railway station within a short drive, with Panipat and the NCR straight down the highway.',
      faqs: [
        {
          q: 'Where is OPS Divine Greens located?',
          a: `On the NH-44 (old NH-1) Karnal extension near Taraori: ${OPS.address}.`,
        },
        {
          q: 'What plot sizes are available at OPS Divine Greens?',
          a: `Residential plots from ${OPS.plotSizes}, out of ${OPS.plots} plots in the township. Call the sales team for the plots open today.`,
        },
        {
          q: 'Is OPS Divine Greens RERA registered?',
          a: `Yes. The project is registered with Haryana RERA under ${OPS.rera}.`,
        },
        {
          q: 'How big is the township?',
          a: `OPS Divine Greens is spread across ${OPS.area}, with ${OPS.plots} plots around a 24-metre spine road.`,
        },
        {
          q: 'What amenities does OPS Divine Greens have?',
          a: 'The Florence Club, a tennis court, a cricket pitch, an amphitheatre, a cycling track, two children’s parks, a temple and a sewage treatment plant.',
        },
        {
          q: 'How far is OPS Divine Greens from Karnal railway station?',
          a: 'About 17 minutes by road. Karnal Haveli is about 4 minutes away, Park Hospital about 12 minutes and DPS Karnal about 13 minutes. Drive times are estimates.',
        },
        {
          q: 'How can I visit the site or get the price list?',
          a: `Book a site visit on this page or call ${contact.phone}. The sales team will share current availability and prices and arrange your visit.`,
        },
      ],
    },
  },
  {
    id: 'suraksha-enclave',
    town: 'Ganaur',
    locality: 'Sector 15, Ganaur',
    card: {
      image: '/townships/suraksha-entrance.jpg',
      blurb:
        'Sector 15, Ganaur, 250 metres off the highway. Phase 1 is already occupied — the neighbourhood exists before you book.',
    },
    amenities: [
      '24-hour security',
      '6+ landscaped parks',
      'Jogging track',
      'Yoga podium',
      'Basketball court',
      'Badminton court',
      'Open gym',
      "Kids' play area",
      'Community centre',
      'Temple',
      'Shopping arcade',
      'Rainwater harvesting',
    ],
    specs: [
      { label: 'RERA no.', value: SURAKSHA.rera },
      { label: 'Total plots', value: `${SURAKSHA.plots} plots` },
      { label: 'Plot sizes', value: SURAKSHA.plotSizes },
      { label: 'Total area', value: SURAKSHA.area },
    ],
    story: {
      tagline: 'A secure, family-first plotted township in Ganaur, Sonipat',
      overview: {
        title: 'A secure, family-first township in Ganaur, Sonipat.',
        sub: 'A neighbourhood that already exists',
        paragraphs: [
          `Suraksha Enclave is a plotted residential township by Divine Vision Infratech in Sector 15, Barhi, Ganaur (Sonipat), beside the Rail Coach Factory and the HSIIDC Barhi industrial area and about 250 metres off the NH-44 highway. Spread across ${SURAKSHA.area}, it offers ${SURAKSHA.plots} residential plots from ${SURAKSHA.plotSizes}, laid out on wide internal roads with parks, sports courts and a community centre inside the township.`,
          'This is a neighbourhood you can see before you buy. Phase 1 is already lived in, largely by paramilitary families, so the community, the security and the everyday routine of the township are in place from the day you arrive. Round-the-clock security, a 24x7 water supply and street lighting are part of the plan, not promises for later.',
          `First launched in 2017, the township is registered with Haryana RERA as ${SURAKSHA.rera}. It sits in the same part of Ganaur as Divine City, Presidia Heights and The Destination, the projects that have made Divine Vision a familiar name in the town since 2006.`,
        ],
      },
      highlights: [
        {
          icon: 'highway',
          title: '250 metres off NH-44',
          text: 'Close to the Delhi–Chandigarh highway, with the Sonipat bypass, Panipat and the Delhi border all within easy reach.',
        },
        {
          icon: 'home',
          title: 'Already a neighbourhood',
          text: 'Phase 1 is occupied, largely by paramilitary families, so you join a community that is already living here.',
        },
        {
          icon: 'park',
          title: 'A 3-acre green park',
          text: 'A central park with a jogging track among lawns and trees, and 6+ landscaped parks across the layout.',
        },
        {
          icon: 'sport',
          title: '8+ sports amenities',
          text: 'Basketball and badminton courts, an open gym, a yoga podium, a jogging track and a kids’ play area.',
        },
        {
          icon: 'shield',
          title: 'Secure, round the clock',
          text: '24-hour security, a 24x7 water supply, street lighting and a sewage treatment system across the township.',
        },
        {
          icon: 'industry',
          title: 'A growing jobs corridor',
          text: 'Next to the Rail Coach Factory and the HSIIDC Barhi industrial area, and close to the India International Horticulture Market.',
        },
      ],
      plots: {
        title: `Plots from ${SURAKSHA.plotSizes}.`,
        sub: 'Plots & masterplan',
        paragraphs: [
          `${SURAKSHA.plots} residential plots between 120 and 180 sq yd, sized for an independent family home that you design and build at your own pace.`,
          'The layout runs on 12-metre (40 ft) internal roads off a 24-metre (80 ft) sector road, with community areas and green spaces set between the plotted blocks, commercial areas near the entrances, and rainwater harvesting and sewage treatment built into the plan.',
        ],
        facts: [
          { label: 'Plot sizes', value: SURAKSHA.plotSizes },
          { label: 'Total plots', value: SURAKSHA.plots },
          { label: 'Internal roads', value: '12 metres' },
          { label: 'Township area', value: SURAKSHA.area },
        ],
      },
      amenityNotes: {
        '24-hour security': 'A guarded, gated township with security on duty day and night.',
        '6+ landscaped parks': 'Green spaces between the plotted blocks, including a 3-acre central park.',
        'Jogging track': 'A track through the central park for morning and evening runs.',
        'Yoga podium': 'A raised, open-air deck for yoga and meditation among the trees.',
        'Basketball court': 'A full court for games after school and at weekends.',
        'Badminton court': 'An outdoor court for friendly matches with neighbours.',
        'Open gym': 'Outdoor fitness equipment, free to use for every resident.',
        "Kids' play area": 'A safe, landscaped play space within reach of the homes.',
        'Community centre': 'A hall for gatherings, celebrations and community events.',
        Temple: 'A place of worship within the township.',
        'Shopping arcade': 'Shops for daily needs, close to home.',
        'Rainwater harvesting': 'Built into the plan to recharge groundwater and conserve water.',
      },
      locationIntro:
        'In Sector 15, Barhi, beside the Rail Coach Factory, Suraksha Enclave keeps schools, The Destination mall, the India International Horticulture Market and NH-44 a few minutes away, with Sonipat, Panipat and the Delhi border straight down the highway.',
      faqs: [
        {
          q: 'Where is Suraksha Enclave located?',
          a: `In ${SURAKSHA.address}, about 250 metres off the NH-44 highway.`,
        },
        {
          q: 'What plot sizes are available at Suraksha Enclave?',
          a: `Residential plots from ${SURAKSHA.plotSizes}, ${SURAKSHA.plots} plots in all. Ask the sales team which sizes are open now.`,
        },
        {
          q: 'Is Suraksha Enclave RERA registered?',
          a: `Yes. The project is registered with Haryana RERA under ${SURAKSHA.rera}.`,
        },
        {
          q: 'Are people already living at Suraksha Enclave?',
          a: 'Yes. Phase 1 is occupied, largely by paramilitary families, so the community and the township’s services are already up and running.',
        },
        {
          q: 'What amenities does Suraksha Enclave have?',
          a: 'A 3-acre central park with a jogging track, 6+ landscaped parks, basketball and badminton courts, an open gym, a yoga podium, a kids’ play area, a community centre, a temple, a shopping arcade, 24-hour security and rainwater harvesting.',
        },
        {
          q: 'What is near Suraksha Enclave?',
          a: 'The Rail Coach Factory, the HSIIDC Barhi industrial area, the India International Horticulture Market, The Destination mall, Ganaur railway station and schools such as Bal Bhavan International School and Prayaas International School are all a short drive away.',
        },
        {
          q: 'How can I visit the site or get the price list?',
          a: `Book a site visit on this page or call ${contact.phone}. The sales team will share current availability and prices and arrange your visit.`,
        },
      ],
    },
  },
];

export function getProjectDetail(id: string): ProjectDetail | undefined {
  return projectDetails.find((project) => project.id === id);
}
