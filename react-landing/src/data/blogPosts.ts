/**
 * Blog articles: /blogs and /blogs/<slug>.
 *
 * The text is the team's own articles, taken word for word from their PDFs
 * (only typography fixed: quotes, dashes, accents). Each article also needs an
 * entry in seo-pages.json (path `/blogs/<slug>`) for its page title and
 * description; a test checks this.
 */
export type BlogBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'list'; items: string[] }
  /** A pull-quote, set large between paragraphs. */
  | { type: 'quote'; text: string; cite?: string }
  /** A photo inside the text; width and height are the file's pixels. */
  | { type: 'figure'; src: string; alt: string; width: number; height: number; caption?: string };

export interface BlogPost {
  /** The article's address: /blogs/<slug>. */
  slug: string;
  /** Architecture, Urban Planning… */
  category: string;
  /** ISO date, YYYY-MM-DD. Sets the order: newest first. */
  date: string;
  title: string;
  /** One or two sentences: the card summary and the line under the title. */
  excerpt: string;
  image: string;
  imageAlt: string;
  body: BlogBlock[];
  /** Reading time, for a post whose body isn't loaded (a list entry from the API). */
  minutes?: number;
  /** The news a scheduled post was written from, listed under it. */
  sources?: BlogSource[];
  /** Written by the backend's Monday/Thursday scheduler and fetched from the
   * API, rather than typed into this file. */
  generated?: boolean;
}

/** One news story a scheduled post drew on. */
export interface BlogSource {
  title: string;
  url: string;
  publisher?: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'cities-for-people-not-cars',
    category: 'Urban Planning',
    date: '2026-12-24',
    title: 'What if Indian cities were designed for people, not cars?',
    excerpt:
      'In many Indian cities, a short walk to the nearest shop can feel more challenging than a long drive across town.',
    image: '/site-progress/suraksha/suraksha-park-pathway.jpg',
    imageAlt: 'A paved walking path between clipped hedges in a township park',
    body: [
      {
        type: 'p',
        text: 'Imagine stepping out of your home to buy groceries just a few streets away. Instead of enjoying a short walk, you find yourself navigating broken sidewalks, dodging speeding vehicles, crossing unsafe roads, and breathing polluted air. For millions of Indians, this is a daily reality. Although cities are meant to serve people, many urban spaces today seem designed primarily for cars.',
      },
      {
        type: 'p',
        text: 'As India’s cities continue to grow, an important question emerges: What if Indian cities were designed for people rather than cars?',
      },
      {
        type: 'p',
        text: 'For decades, urban planning around the world focused on accommodating increasing numbers of vehicles. Success was often measured by the number of roads, flyovers, and parking spaces a city could build. Today, however, many cities are adopting a different approach — one that prioritizes people over automobiles.',
      },
      {
        type: 'p',
        text: 'People-centered urban planning focuses on creating places where residents can comfortably walk, cycle, access public transport, and enjoy public spaces. It promotes mixed-use neighborhoods where homes, schools, shops, parks, and workplaces are located close to one another. Instead of asking, “How many cars can fit?” modern planners are increasingly asking, “How many people can comfortably live, work, and thrive here?”',
      },
      {
        type: 'p',
        text: 'This shift has led to concepts such as walkability, complete streets, transit-oriented development (TOD), sustainable mobility, and the 15-minute city, where most daily needs can be reached within a short walk or bicycle ride.',
      },
      {
        type: 'p',
        text: 'Despite significant urban development, many Indian cities remain difficult places to navigate without a vehicle.',
      },
      {
        type: 'p',
        text: 'Walking remains one of the most common forms of transportation in India, particularly for short-distance travel and access to public transport. Yet pedestrians often face broken or nonexistent footpaths, encroachments, unsafe crossings, and a lack of shade from trees. Elderly citizens, children, and people with disabilities encounter even greater difficulties.',
      },
      {
        type: 'p',
        text: 'Urban development has often prioritized wider roads and flyovers over pedestrian spaces. While such projects aim to reduce congestion, they frequently consume valuable land that could otherwise be used for parks, plazas, or wider sidewalks. Parking infrastructure also occupies significant portions of urban land, reducing space available for community use. Furthermore, researchers have highlighted the phenomenon of induced demand, where expanding road capacity often encourages more driving, eventually leading to renewed congestion.',
      },
      {
        type: 'p',
        text: 'Cycling offers an affordable and environmentally friendly transportation option. However, dedicated cycling lanes remain rare in most Indian cities. Safety concerns, heavy traffic, and the perception that cycling is associated with lower economic status discourage many people from choosing bicycles as a mode of transport.',
      },
      {
        type: 'p',
        text: 'Although several Indian cities have invested heavily in metro systems and bus networks, many commuters still struggle with last-mile connectivity. Reaching stations often involves walking through unsafe or poorly maintained pedestrian environments, reducing the effectiveness of public transportation systems.',
      },
      {
        type: 'p',
        text: 'The consequences of car-focused urban planning extend beyond inconvenience.',
      },
      {
        type: 'p',
        text: 'India recorded nearly 177,000 road deaths in 2024, highlighting a serious mobility and safety crisis. Vulnerable road users, including pedestrians and two-wheeler riders, accounted for a significant share of these fatalities. Approximately 25,769 pedestrians lost their lives in road accidents in 2024, while overspeeding was responsible for nearly 70% of road deaths.',
      },
      {
        type: 'p',
        text: 'Urban pollution presents another major challenge. Many Indian cities consistently rank among the world’s most polluted urban areas, with vehicular emissions contributing significantly to declining air quality. Increased dependence on private vehicles also contributes to noise pollution, greenhouse gas emissions, and rising urban temperatures.',
      },
      { type: 'h2', text: 'Lessons from global cities' },
      {
        type: 'p',
        text: 'Several cities around the world demonstrate what people-centered urban planning can achieve.',
      },
      { type: 'h3', text: 'Copenhagen' },
      {
        type: 'p',
        text: 'Often considered one of the world’s most bicycle-friendly cities, Copenhagen has developed extensive cycling highways and dedicated bike infrastructure. A large percentage of residents commute by bicycle daily, making cycling both safe and convenient.',
      },
      { type: 'h3', text: 'Amsterdam' },
      {
        type: 'p',
        text: 'Amsterdam’s streets prioritize pedestrians and cyclists over cars. Thoughtful urban design, traffic-calming measures, and integrated transportation systems have reduced dependence on private vehicles.',
      },
      { type: 'h3', text: 'Barcelona' },
      {
        type: 'p',
        text: 'Barcelona’s innovative Superblocks initiative restricts vehicle traffic within selected neighborhoods, transforming streets into vibrant public spaces where residents can walk, socialize, and engage in community activities.',
      },
      { type: 'h3', text: 'Singapore' },
      {
        type: 'p',
        text: 'Singapore demonstrates the effectiveness of transit-oriented development. Efficient public transportation, walkable neighborhoods, and careful land-use planning reduce the need for private vehicle ownership.',
      },
      { type: 'h3', text: 'Paris' },
      {
        type: 'p',
        text: 'In recent years, Paris has rapidly expanded cycling infrastructure and pedestrian zones, reducing car dominance and improving the quality of urban life.',
      },
      { type: 'h2', text: 'Signs of progress in India' },
      {
        type: 'p',
        text: 'While challenges remain, several Indian cities are taking encouraging steps.',
      },
      { type: 'h3', text: 'Chandigarh' },
      {
        type: 'p',
        text: 'Chandigarh’s planned urban grid and relatively organized street network provide better pedestrian accessibility than many other Indian cities.',
      },
      { type: 'h3', text: 'Pune' },
      {
        type: 'p',
        text: 'Pune has introduced cycling initiatives and smart street projects aimed at improving conditions for non-motorized transport users.',
      },
      { type: 'h3', text: 'Bengaluru' },
      {
        type: 'p',
        text: 'Growing cycling communities and increasing discussions around walkability have encouraged local authorities to consider more pedestrian-friendly infrastructure.',
      },
      { type: 'h3', text: 'Delhi' },
      {
        type: 'p',
        text: 'The expansion of the metro network has significantly improved mobility. Recent pedestrian redesign efforts around certain public spaces also indicate a gradual shift toward more inclusive urban planning.',
      },
      { type: 'h2', text: 'Benefits of designing cities for people' },
      {
        type: 'p',
        text: 'Walkable neighborhoods encourage physical activity, helping reduce obesity and lifestyle-related diseases. Access to public spaces and greener streets can also improve mental well-being.',
      },
      {
        type: 'p',
        text: 'Pedestrian-friendly environments often support local businesses by increasing foot traffic. Reduced dependence on private vehicles can lower household transportation expenses and enhance tourism appeal.',
      },
      {
        type: 'p',
        text: 'People-centered cities create safer, more inclusive environments for children, elderly citizens, and individuals with disabilities. Public spaces also strengthen community interaction and social cohesion.',
      },
      {
        type: 'p',
        text: 'Now, what might Indian cities look like if people became the priority?',
      },
      {
        type: 'p',
        text: 'Imagine tree-lined streets providing shade during hot summers. Safe and continuous footpaths connect homes, schools, parks, and workplaces. Dedicated cycling lanes allow people of all ages to ride confidently. Car-free market streets bustle with local businesses and community life. Efficient buses and metros seamlessly connect neighborhoods, while public plazas and green spaces become gathering places for families and friends.',
      },
      {
        type: 'p',
        text: 'Such a vision is not unrealistic. Cities across the world have already demonstrated that people-centered design is achievable.',
      },
      {
        type: 'p',
        text: 'The future of Indian cities should not be measured by the number of flyovers constructed or the speed at which vehicles travel. Instead, success should be measured by how safely children can walk to school, how comfortably elderly citizens can move around their neighborhoods, and how easily residents can access opportunities without depending on a car.',
      },
      {
        type: 'p',
        text: 'Designing cities for people is not simply an urban planning trend — it is an investment in public health, environmental sustainability, economic vitality, and social well-being. As India continues its rapid urban transformation, the question is no longer whether people-centered cities are possible.',
      },
      { type: 'quote', text: 'The real question is: Can we afford not to build them?' },
    ],
  },
  {
    slug: 'skyscrapers-and-cultural-identity',
    category: 'Architecture',
    date: '2026-12-10',
    title: 'Can we build skyscrapers without losing cultural identity?',
    excerpt:
      'As Indian cities grow upwards, can new towers keep the courtyards, jaalis and craft that once made each city its own?',
    image: '/blog/skyscrapers-cyber-city.jpg',
    imageAlt: 'Glass office towers above a busy road in Gurugram’s Cyber City at dusk',
    body: [
      {
        type: 'p',
        text: 'As India rapidly urbanizes, its cities are undergoing dramatic transformations. Growing populations, expanding businesses, and increasing demand for housing have led to the rise of skyscrapers in cities such as Mumbai, Gurugram, and Bengaluru. Towering glass buildings have become symbols of economic growth and modernization, reshaping the urban landscape. However, this rapid development raises an important question: as Indian cities continue to build upwards, are they gradually losing the unique cultural identity that once distinguished them from cities around the world? Many modern business districts now look remarkably similar, filled with steel-and-glass towers that could belong to almost any global city. This has sparked a debate about whether progress and cultural preservation can coexist.',
      },
      {
        type: 'p',
        text: 'Cultural identity in architecture refers to the way buildings reflect the traditions, climate, values, and lifestyles of a society. Throughout history, Indian architecture evolved in response to local conditions and community needs. Traditional homes often featured courtyards that encouraged social interaction while improving ventilation. Jaalis, or intricately carved screens, allowed cool air to circulate while protecting interiors from harsh sunlight. Stepwells provided water storage and natural cooling, while temples, palaces, and forts showcased artistic craftsmanship and regional styles. Architectural traditions such as Mughal, Rajput, Dravidian, and Indo-Islamic design gave different regions of India their own distinct character. These structures were examples of vernacular architecture, which used local materials and knowledge to create buildings that were both functional and culturally meaningful.',
      },
      {
        type: 'figure',
        src: '/blog/skyscrapers-jaali.jpg',
        alt: 'A carved stone jaali screen: a floral arch over a geometric lattice',
        width: 755,
        height: 757,
      },
      {
        type: 'p',
        text: 'Unfortunately, rapid urbanization has also created challenges for preserving this identity. Across the world, a globalized architectural style has become increasingly common, characterized by sleek glass façades and standardized designs. While these buildings are efficient and visually impressive, they often ignore local history, climate, and traditions. In places such as Gurugram’s Cyber City, the skyline is dominated by corporate towers that resemble business districts in cities across Europe, North America, and East Asia. At the same time, redevelopment projects in older parts of Mumbai and other metropolitan areas have placed historic neighborhoods under pressure. As heritage buildings are demolished to make way for new developments, cities risk losing the unique character that connects residents to their past. Smart-city initiatives and commercial projects may improve infrastructure and efficiency, but they sometimes overlook the importance of preserving a sense of place.',
      },
      {
        type: 'p',
        text: 'Despite these concerns, it would be unrealistic to argue that skyscrapers should not be built. India’s population continues to grow, and urban areas must accommodate millions of people seeking homes, jobs, and services. With limited land available in major cities, vertical development offers a practical solution. High-rise buildings can reduce urban sprawl, make public transportation more effective, and support economic growth by creating dense business and residential hubs. Skyscrapers are therefore not the problem themselves; the real challenge lies in designing them in ways that respect and reflect local culture.',
      },
      {
        type: 'p',
        text: 'Modern skyscrapers can successfully incorporate Indian heritage without sacrificing innovation. Architects can draw inspiration from traditional climate-responsive techniques by using jaali-inspired façades, shading devices, natural ventilation systems, and courtyard-style layouts within high-rise complexes. These features not only celebrate Indian architectural traditions but also improve energy efficiency and comfort. Similarly, the use of local materials such as sandstone, terracotta, stone, and bamboo can help new buildings maintain a connection with their surroundings. Cultural identity can also be expressed through motifs inspired by Indian art, geometric patterns, and traditional craftsmanship. Public spaces within large developments can be designed to resemble chowks and bazaars, encouraging social interaction and creating a stronger sense of community. By combining modern technology with traditional wisdom, architects can create buildings that are both contemporary and deeply rooted in their cultural context.',
      },
      {
        type: 'p',
        text: 'The relationship between heritage and sustainability is particularly important. Long before environmental concerns became a global priority, traditional Indian architecture relied on passive cooling, natural lighting, and climate-sensitive design. These principles align closely with modern sustainable architecture. By integrating traditional techniques into contemporary skyscrapers, cities can reduce energy consumption while preserving cultural values. In this way, heritage becomes not an obstacle to progress but a valuable resource for creating more sustainable urban environments.',
      },
      {
        type: 'p',
        text: 'Several examples demonstrate that modernization and cultural identity can coexist. The Lotus Temple uses a modern architectural form while drawing upon powerful cultural and spiritual symbolism. The Infosys Mysore Campus blends advanced infrastructure with planning concepts that encourage openness and community interaction. Charles Correa’s Jawahar Kala Kendra incorporates principles from Jaipur’s traditional city planning into a contemporary cultural institution. Likewise, IIM Ahmedabad uses local materials and climate-responsive design to create a timeless architectural identity. These projects show that modern architecture does not need to abandon tradition in order to remain relevant.',
      },
      {
        type: 'figure',
        src: '/blog/skyscrapers-old-and-new.jpg',
        alt: 'A street of older apartment blocks and shops, with two modern towers rising behind',
        width: 1524,
        height: 748,
      },
      {
        type: 'p',
        text: 'The work of influential architects further supports this idea. Charles Correa advocated for architecture that responded to India’s climate, culture, and social realities. Balkrishna Doshi emphasized human-centered urbanism and sustainable communities, demonstrating that development should serve people rather than merely maximize construction. Laurie Baker promoted the use of local materials and environmentally responsible building practices, proving that simplicity and sustainability can coexist. Even the modernist planning ideas introduced by Le Corbusier in Chandigarh provide valuable lessons about the benefits and limitations of adopting international design models without fully considering local contexts.',
      },
      {
        type: 'p',
        text: 'Other countries offer useful examples of how modernization and cultural identity can be balanced. Singapore has successfully combined dense urban development with greenery and environmental integration. Tokyo continues to embrace technological advancement while preserving traditional districts and cultural landmarks. In several Middle Eastern cities, contemporary skyscrapers incorporate Islamic geometric patterns and cultural motifs into their designs, ensuring that heritage remains visible within highly modern urban landscapes. These examples demonstrate that cultural identity and urban development are not mutually exclusive.',
      },
      {
        type: 'figure',
        src: '/blog/skyscrapers-tradition-and-towers.jpg',
        alt: 'A traditional timber building standing in front of modern glass office towers',
        width: 1100,
        height: 1087,
      },
      {
        type: 'p',
        text: 'Some people argue that cities must naturally evolve and that architecture should reflect an increasingly globalized world. They believe that cultural identity is constantly changing and that modern buildings simply represent a new chapter in that evolution. While there is truth in this perspective, evolution should not mean cultural erasure. A city can adapt to new economic, technological, and social realities without abandoning the traditions and values that make it unique. Preserving cultural identity does not require rejecting modernity; rather, it involves ensuring that the past continues to inform the future.',
      },
      {
        type: 'p',
        text: 'Ultimately, India does not need to choose between heritage and progress. As cities continue to grow vertically, architects, planners, and policymakers have an opportunity to create a distinctly modern Indian architectural identity. The goal should not be to replicate the skylines of other countries or to freeze cities in time, but to build structures that reflect India’s climate, history, craftsmanship, and social values. If approached thoughtfully, the skyscrapers of the future can stand not only as symbols of economic success but also as powerful expressions of India’s rich cultural heritage.',
      },
    ],
  },
  {
    slug: 'architecture-and-mental-health',
    category: 'Wellbeing',
    date: '2026-11-26',
    title: 'How architecture quietly shapes our mental health',
    excerpt:
      'Light, air, space, noise and greenery quietly shape how we think and feel: what the research says, and the small changes that help.',
    image: '/site-progress/suraksha/suraksha-park-plaza.jpg',
    imageAlt: 'Open lawns, trees and a paved plaza in a township park',
    body: [
      {
        type: 'p',
        text: 'Why do some places make us feel serene and relaxed from the moment we enter, while others drain our energy and make us feel uneasy for no reason? It is likely that a bright room with fresh air will have a refreshing and calming effect, while a crowded, noisy, or dimly lit place can produce stress and frustration. While architecture is often defined as the art of designing structures, it plays a far greater role than merely creating buildings of visual appeal and beauty. Architecture shapes the way people think, act, and feel by affecting their surroundings. As Winston Churchill once said, “We shape our buildings; thereafter they shape us.” This idea perfectly captures how different environments gradually influence the human mind.',
      },
      {
        type: 'p',
        text: 'The connection between architecture and mental health is supported by decades of research. For instance, a study carried out by Roger Ulrich in 1984 revealed that hospital patients who had access to nature via their windows healed faster compared to patients who were facing the walls. The subjects had reduced stress levels and consumed less painkillers as compared to other patients in the ward. Another important theory is the Attention Restoration Theory developed by Stephen Kaplan and Rachel Kaplan. According to this theory, exposure to natural elements helps the brain regain focus after fatigue. Even before psychology delved into these issues, Florence Nightingale focused on sunlight and clean hospitals since she thought the surroundings played a big role in the healing process.',
      },
      {
        type: 'p',
        text: 'Another factor of influence on mental state is natural lighting. Sunlight regulates the body’s circadian rhythm, responsible for sleeping pattern, energy balance, and mood swings. According to studies, employees who have exposure to natural lighting sleep around 46 minutes longer every day and lead better lifestyles. In contrast, improper lighting in an office can cause higher rates of fatigue, distraction, and even depression. That is why classrooms with a lot of windows appear more stimulating than dull and poorly lit environments. The presence of light goes far beyond making objects visible to people.',
      },
      {
        type: 'p',
        text: 'Finally, another essential element affecting cognitive functions and emotions of people is air quality. A study made by the Harvard T.H. Chan School of Public Health proves that improved indoor air quality enhances cognitive efficiency by 61 percent. High concentration of carbon dioxide makes individuals experience fatigue, inability to focus, make decisions, and concentrate, without knowing the reason. WHO even claims that unhealthy conditions in which people live increase mental disorder risks significantly.',
      },
      {
        type: 'p',
        text: 'The amount of space people have around them also influences emotional states. Overcrowded environments are associated with higher cortisol levels — the hormone linked to stress. Living or working in cramped spaces can increase frustration, aggression, and mental exhaustion. In many urban areas, rapidly increasing populations have forced people into smaller homes and tightly packed neighborhoods, creating environments that constantly pressure the mind. Noise further intensifies this stress. According to the World Health Organization, continuous exposure to noise contributes to sleep disturbances, increased stress, and long-term health problems. Even low-level sounds such as traffic, conversations, or machinery can reduce concentration and prevent the brain from fully relaxing.',
      },
      {
        type: 'p',
        text: 'Humans also have a natural emotional connection to nature. Edward O. Wilson described this idea through the Biophilia Hypothesis, which suggests that people are naturally drawn toward the natural world. This explains why parks, gardens, and even small indoor plants create feelings of calmness and comfort. Research has shown that offices containing plants can increase productivity by almost 15% while reducing stress and absenteeism. Natural elements soften harsh environments and restore mental balance, especially in busy urban settings where people are constantly surrounded by concrete and technology.',
      },
      { type: 'quote', text: 'We shape our buildings; thereafter they shape us.', cite: 'Winston Churchill' },
      {
        type: 'p',
        text: 'Even colors in an environment can subconsciously shape emotions. Blue tends to be relaxing and enhances concentration, while green promotes relaxation and healing, whereas the color red energizes but could cause stress when used too often. This is why hospitals make use of lighter shades of green and blue in order to provide comfort for patients and because of the same psychological factors, schools and offices opt for colors that will help people concentrate. The effect of color choice on mood is often underestimated, but it can indeed affect one’s emotional state considerably.',
      },
      {
        type: 'p',
        text: 'Another important aspect in which architecture plays a role is performance. According to research, students who study in environments rich in natural light tend to achieve academic success that is 20–25% higher than that of their peers, whose classrooms lack daylight. Inefficient office design, lack of proper air circulation and lighting can also contribute to workers feeling exhausted from their jobs.',
      },
      {
        type: 'p',
        text: 'One of the clearest examples of architecture negatively affecting mental and social well-being is the Pruitt–Igoe housing project in the United States. Built in the 1950s as a modern public housing solution, it aimed to encourage community living through high-rise buildings and shared spaces. However, the poorly designed corridors and neglected communal areas became unsafe and isolating. Residents lacked a sense of ownership and belonging, which contributed to vandalism, insecurity, and social breakdown. Eventually, the buildings were demolished in the 1970s. The failure of Pruitt–Igoe demonstrated that architecture can actively shape behavior and emotional well-being. Poor design does not simply inconvenience people; it can increase stress, isolation, and disconnection.',
      },
      {
        type: 'p',
        text: 'At the same time, even modern architectural trends intended to improve collaboration sometimes create new problems. Open-plan offices, for instance, were designed to encourage communication and teamwork. However, many employees experience increased distractions, reduced focus, and higher stress levels because of the constant movement and noise around them. This highlights an important idea: good design is about balance. Spaces must support both interaction and personal comfort.',
      },
      {
        type: 'p',
        text: 'Urban living has made these issues even more relevant today. Research suggests that people living in densely populated cities are more likely to experience anxiety and mood disorders. Fast-paced lifestyles, overcrowding, pollution, and lack of privacy all contribute to emotional strain. Green spaces within cities therefore become essential for mental well-being because they provide moments of relief and connection with nature. This issue is particularly important in rapidly urbanizing countries like India, where cities such as Delhi face challenges including limited space, poor ventilation, noise pollution, and decreasing access to greenery.',
      },
      {
        type: 'p',
        text: 'The influence of architecture is most noticeable in ordinary daily life. A cluttered study desk can reduce focus, a windowless classroom can create fatigue, and a poorly lit hostel room can disturb sleep and motivation. These effects may seem small individually, but over time they shape habits, moods, and overall quality of life. Architecture quietly surrounds every human experience, influencing emotions in subtle yet powerful ways.',
      },
      {
        type: 'p',
        text: 'Although not everyone can redesign buildings or cities, small environmental changes can still improve mental well-being. Allowing more natural light into rooms, improving ventilation, reducing clutter, adding plants, and minimizing unnecessary noise can create healthier and more supportive environments. These simple choices demonstrate that thoughtful design is not only about appearance but also about emotional and psychological comfort.',
      },
      {
        type: 'p',
        text: 'Ultimately, architecture is far more than the construction of physical spaces. It shapes how people think, feel, recover, concentrate, and interact with one another. The environments around us constantly influence our emotions, often without us realizing it. Architecture does not simply shape skylines; it quietly shapes the human experience within them.',
      },
    ],
  },
];

/** Newest first. */
export const blogByDate: BlogPost[] = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date));

export function blogHref(post: BlogPost) {
  return `/blogs/${post.slug}`;
}

export function findBlogPost(slug: string | undefined) {
  return blogPosts.find((post) => post.slug === slug);
}

/** The words a block contributes to the reading time (a photo has none). */
function blockText(block: BlogBlock) {
  if (block.type === 'list') return block.items.join(' ');
  if (block.type === 'figure') return block.caption ?? '';
  return block.text;
}

/** Reading time in minutes, at about 200 words a minute. */
export function readMinutes(post: BlogPost) {
  if (post.body.length === 0 && post.minutes) return post.minutes;
  const words = post.body.map(blockText).join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
