/**
 * Openings listed on /careers. Each card's "Apply now" opens the application
 * form for that job, and its title is what HR sees as the position applied
 * for. To change the openings, edit this list - nothing else needs to change.
 */
export interface JobOpening {
  /** Stable and unique: used as the card's key and anchor (#job-<id>). */
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  summary: string;
  responsibilities: string[];
}

/**
 * For people whose role is not listed: the same form, sent to HR with
 * "Open application" as the position applied for.
 */
export const openApplication: JobOpening = {
  id: 'open-application',
  title: 'Open application',
  department: 'Any team',
  location: 'Gurugram or project sites',
  type: 'Full-time',
  experience: 'Any experience',
  summary: 'Tell us where you would like to contribute, and attach your CV.',
  responsibilities: [],
};

export const jobOpenings: JobOpening[] = [
  {
    id: 'sales-manager',
    title: 'Sales Manager',
    department: 'Sales',
    location: 'Ganaur / Karnal',
    type: 'Full-time',
    experience: '3–6 years',
    summary:
      'Guide buyers from their first enquiry to booking, and build lasting relationships with customers and channel partners.',
    responsibilities: [
      'Handle walk-ins, enquiries and site visits for our townships',
      'Explain plots, pricing and payment plans clearly to buyers',
      'Work with channel partners to meet monthly sales targets',
    ],
  },
  {
    id: 'site-engineer',
    title: 'Site Engineer (Civil)',
    department: 'Projects',
    location: 'Project sites, Haryana',
    type: 'Full-time',
    experience: '2–5 years',
    summary:
      'Supervise on-site development of roads, drainage, parks and utilities so every township is delivered on time and to standard.',
    responsibilities: [
      'Supervise contractors and daily progress on site',
      'Check quality of materials and workmanship against drawings',
      'Prepare progress reports and measurement records',
    ],
  },
  {
    id: 'accounts-executive',
    title: 'Accounts Executive',
    department: 'Finance',
    location: 'Corporate office, Gurugram',
    type: 'Full-time',
    experience: '2–4 years',
    summary:
      'Keep customer payments, vendor bills and records accurate and up to date, working closely with the sales and projects teams.',
    responsibilities: [
      'Record and reconcile customer instalments and receipts',
      'Process vendor and contractor payments',
      'Support GST filings, audits and monthly reports',
    ],
  },
  {
    id: 'digital-marketing-executive',
    title: 'Digital Marketing Executive',
    department: 'Marketing',
    location: 'Corporate office, Gurugram',
    type: 'Full-time',
    experience: '1–3 years',
    summary:
      'Tell the Divine Vision story online and bring in quality enquiries through social media, search and campaigns.',
    responsibilities: [
      'Plan and run social media and paid ad campaigns',
      'Create posts, videos and content with our design partners',
      'Track leads and report on campaign performance',
    ],
  },
  {
    id: 'customer-relationship-executive',
    title: 'Customer Relationship Executive',
    department: 'Customer Care',
    location: 'Corporate office, Gurugram',
    type: 'Full-time',
    experience: '1–3 years',
    summary:
      'Be the friendly, reliable point of contact for our plot owners after booking, through documentation, payments and possession.',
    responsibilities: [
      'Answer customer calls, emails and visits promptly',
      'Share payment reminders, receipts and documents',
      'Coordinate with finance and projects to resolve queries',
    ],
  },
];
