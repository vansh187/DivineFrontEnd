export interface Testimonial {
  id: string;
  name: string;
  /** The township the customer bought in; shown under the name when known. */
  project?: string;
  quote: string;
}

export const testimonials: readonly Testimonial[] = [
  {
    id: 'amit-verma',
    name: 'Mr. Amit Verma',
    project: 'Suraksha Enclave',
    quote: 'Divine Vision’s transparency and professional approach have made my experience positive and reassuring.',
  },
  {
    id: 'nitin-khurana',
    name: 'Mr. Nitin Khurana',
    project: 'OPS Divine Greens',
    quote: 'I appreciate their commitment to understanding customer needs and maintaining clear communication.',
  },
  {
    id: 'anil-mehta',
    name: 'Mr. Anil Mehta',
    project: 'Suraksha Enclave',
    quote: 'Building trust is important in real estate, and Divine Vision reflects that through its customer-focused approach.',
  },
  {
    id: 'rajesh-sharma',
    name: 'Mr. Rajesh Sharma',
    project: 'OPS Divine Greens',
    quote: 'OPS Divine Greens offers well-planned surroundings and a pleasant environment for community living.',
  },
  {
    id: 'vikas-arora',
    name: 'Mr. Vikas Arora',
    project: 'OPS Divine Greens',
    quote: 'The location and thoughtful planning of OPS Divine Greens made it the right choice for my family.',
  },
  {
    id: 'rohit-bansal',
    name: 'Mr. Rohit Bansal',
    project: 'Suraksha Enclave',
    quote: 'I appreciate the planning and location of Suraksha Enclave. It meets my residential expectations.',
  },
  {
    id: 'rashi-bansal',
    name: 'Mr. Rashi Bansal',
    project: 'Suraksha Enclave',
    quote: 'The team at Suraksha Enclave has been helpful and responsive throughout my interaction.',
  },
];
