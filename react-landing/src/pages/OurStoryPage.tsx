import { AuReveal } from '../components/home/AuReveal';
import { PhotoHero } from '../components/PhotoHero';
import '../styles/listing.css';
import '../styles/founder.css';

interface FamilyMember {
  name: string;
  role: string;
  image: string;
  headline: string;
  /** The profile, one entry per paragraph. */
  profile: string[];
}

/** "Meet the Family": the client's own profile of each, in the order they sent them. */
const family: FamilyMember[] = [
  {
    name: 'Jawahar Lal Luthra',
    role: 'Founder & Chairman',
    image: '/founder/jawahar-lal-luthra-chairman.jpg',
    headline: 'A vision that laid the foundation of a legacy',
    profile: [
      'Every great journey begins with a vision and the determination to turn it into reality. In 2005, Mr. Jawahar Lal Luthra, Founder & Chairman of Divine Vision Infratech, laid the foundation of an organisation driven by trust, integrity and a progressive approach towards development.',
      'With a belief in the potential of emerging regions, he envisioned creating thoughtfully planned communities that offer more than just spaces — places where families can build their future and aspirations can take shape.',
      'His leadership continues to inspire the organisation’s commitment to quality, transparency and meaningful development. Today, Divine Vision Infratech carries forward this vision with a purpose to shape growing communities, create lasting value and build a legacy for generations to come.',
    ],
  },
  {
    name: 'Himashu Luthra',
    role: 'Managing Director',
    image: '/founder/himashu-luthra-portrait.jpg',
    headline: 'Leading with vision, growing with purpose',
    profile: [
      'Building on the foundation of Divine Vision Infratech, Mr. Himashu Luthra, Managing Director, brings a progressive outlook and a forward-thinking approach to the organisation. With an academic background in Marketing and International Business from Deakin University, Melbourne, and experience in global business and international trade, he brings a broader perspective to business development and strategic growth.',
      'His approach combines modern thinking with a strong understanding of evolving customer aspirations and market opportunities. Under his leadership, Divine Vision Infratech continues to strengthen its presence, explore new possibilities and create thoughtfully planned communities. His vision is to take the organisation forward while staying connected to the values on which it was founded — trust, quality and long-term commitment.',
    ],
  },
  {
    name: 'Neelima Luthra',
    role: 'Marketing Head',
    image: '/founder/neelima-luthra-portrait.jpg',
    headline: 'Shaping brand identity, building meaningful connections',
    profile: [
      'At the heart of every strong brand lies a clear vision and the ability to connect with people. Mrs. Neelima Luthra, Marketing Head at Divine Vision Infratech, plays an important role in shaping the organisation’s brand identity and communication approach. With a focus on understanding customer aspirations, market perspectives and evolving trends, she believes in creating meaningful brand experiences built on trust and authenticity.',
      'Her approach centres on presenting the company’s vision with clarity, strengthening its market presence and ensuring that every communication reflects the values and purpose of Divine Vision Infratech.',
    ],
  },
];

/**
 * /our-story ("Founder's Page" in the menu): the "Our Leadership" picture,
 * the client's statement, the family as alternating portrait rows
 * with their profiles, then a closing line.
 */
export function OurStoryPage() {
  return (
    <main className="au-page au-fs">
      <PhotoHero
        image="/founder/leadership-boardroom"
        widths={[900, 1774]}
        width={1774}
        height={887}
        title="Our Leadership"
        subtitle="Guided by vision. Driven by trust."
        titleId="fs-title"
        // Trim the ceiling before the floor: the built-in title sits 48–82% down.
        focus="50% 65%"
      />

      <section className="au-fs-statement" aria-labelledby="statement-title">
        <AuReveal className="au-wrap">
          <h2 id="statement-title">
            Shaping spaces today, <span>creating possibilities for tomorrow.</span>
          </h2>
          <p>
            Every great development begins with a vision and the determination to turn it into reality. At Divine Vision
            Infratech, we believe in creating more than just spaces — we believe in shaping planned communities that
            bring aspirations to life. Guided by trust, integrity and a long-term approach, our journey is driven by the
            purpose of making meaningful developments and creating lasting value for generations.
          </p>
        </AuReveal>
      </section>

      <section className="au-fs-family" id="family" aria-label="Meet the Family">
        <div className="au-wrap">
          {family.map(({ name, role, image, headline, profile }) => (
            <AuReveal as="article" key={name} className="au-fs-person">
              <div className="au-fs-portrait">
                <img src={image} alt={`${name}, ${role}`} width={480} height={600} decoding="async" />
              </div>
              <div className="au-fs-person-copy">
                <span className="au-fs-role">{role}</span>
                <h2>{name}</h2>
                <div className="au-fs-profile">
                  <h3>{headline}</h3>
                  {profile.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </AuReveal>
          ))}
        </div>
      </section>

      <section className="au-fs-closing" aria-labelledby="closing-title">
        <AuReveal className="au-wrap">
          <h2 id="closing-title">
            Beyond developments, <span>towards a legacy.</span>
          </h2>
          <p>Divine Vision Infratech</p>
        </AuReveal>
      </section>
    </main>
  );
}
