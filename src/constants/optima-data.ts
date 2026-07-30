import type { ImageSourcePropType } from 'react-native';

export type Species = 'broiler' | 'layer' | 'breeder';

export type Product = {
  id: string;
  name: string;
  tagline: string;
  category: string;
  image: ImageSourcePropType;
  form: string;
  species: Species[];
  headline: string;
  description: string;
  benefits: { title: string; detail: string }[];
  science: { metric: string; label: string; note: string }[];
  dosage: { species: string; rate: string; duration: string }[];
  usage: string[];
  faqs: { question: string; answer: string }[];
  story: { farm: string; location: string; quote: string; metric: string; metricLabel: string };
  docs: { title: string; kind: 'Brochure' | 'Technical' | 'Video'; meta: string }[];
  gramsPerTonne: number;
  pricePerKg: number;
  fcrGain: number;
};

export const products: Product[] = [
  {
    id: 'optibetain',
    name: 'OptiBetain',
    tagline: 'Natural betaine osmolyte for heat-stress resilience',
    category: 'Metabolic support',
    image: require('@/assets/images/optima/product-optibetain.png'),
    form: 'Free-flowing powder · 25 kg',
    species: ['broiler', 'layer', 'breeder'],
    headline: 'Keep birds performing when the barn gets hot.',
    description:
      'OptiBetain delivers 96% pure natural betaine anhydrous, a dual-action osmolyte and methyl donor. It stabilises cellular water balance during heat load and spares choline and methionine in the methylation cycle — protecting intake, uniformity and feed efficiency through the hottest weeks of the year.',
    benefits: [
      {
        title: 'Osmotic protection',
        detail: 'Helps maintain cell volume and gut integrity when birds pant and lose electrolytes.',
      },
      {
        title: 'Methyl donor sparing',
        detail: 'Can replace part of dietary choline chloride and methionine.',
      },
      {
        title: 'Better carcass yield',
        detail: 'Supports nutrient partitioning toward lean tissue instead of abdominal fat.',
      },
      {
        title: 'Improved water economy',
        detail: 'Supports intestinal water reabsorption and better litter quality.',
      },
    ],
    science: [
      { metric: '96%', label: 'Purity', note: 'Natural betaine anhydrous' },
      { metric: '−4.8%', label: 'FCR', note: 'Mean across six trials' },
      { metric: '+2.1%', label: 'Breast yield', note: 'Day-42 processing data' },
      { metric: '0 hrs', label: 'Withdrawal', note: 'No withdrawal required' },
    ],
    dosage: [
      { species: 'Broilers', rate: '500–1,000 g / tonne', duration: 'Full cycle' },
      { species: 'Layers', rate: '400–800 g / tonne', duration: 'Peak + summer' },
      { species: 'Breeders', rate: '600–1,000 g / tonne', duration: 'Continuous' },
    ],
    usage: [
      'Add to the premix mixer, never directly to the pellet die.',
      'Blend for a minimum of three minutes to reach homogeneity.',
      'Store sealed below 30 °C, away from direct sunlight.',
    ],
    faqs: [
      {
        question: 'Can OptiBetain replace choline chloride?',
        answer:
          'It can replace part of dietary choline chloride on a methyl-equivalent basis. The technical team should validate the substitution against the actual formulation.',
      },
      {
        question: 'Is it stable through pelleting?',
        answer: 'Yes. It is suitable for standard feed conditioning and pelleting temperatures.',
      },
    ],
    story: {
      farm: 'Suguna Integration — Unit 14',
      location: 'Coimbatore, Tamil Nadu',
      quote:
        'Through May and June our mortality used to climb every year. With OptiBetain in the summer ration we held uniformity and finished 60 grams heavier at the same age.',
      metric: '−1.6%',
      metricLabel: 'Summer mortality',
    },
    docs: [
      { title: 'OptiBetain product brochure', kind: 'Brochure', meta: 'PDF · 2.4 MB' },
      { title: 'Heat stress mitigation dossier', kind: 'Technical', meta: 'PDF · 6.1 MB' },
      { title: 'How betaine protects the gut wall', kind: 'Video', meta: '3 min 40 sec' },
    ],
    gramsPerTonne: 750,
    pricePerKg: 310,
    fcrGain: 0.048,
  },
  {
    id: 'optibind',
    name: 'OptiBind TX',
    tagline: 'Broad-spectrum mycotoxin binder with yeast cell wall',
    category: 'Feed safety',
    image: require('@/assets/images/optima/product-toxinbinder.png'),
    form: 'Granular · 25 kg',
    species: ['broiler', 'layer', 'breeder'],
    headline: 'Adsorb the toxins your raw material survey missed.',
    description:
      'A modified aluminosilicate and hydrolysed yeast cell wall complex designed to bind polar and non-polar mycotoxins across the digestive tract.',
    benefits: [
      { title: 'Wide pH stability', detail: 'Binding is retained from crop through ileal pH.' },
      { title: 'Nutrient safe', detail: 'Low adsorption of vitamins and amino acids in vitro.' },
      { title: 'Broad coverage', detail: 'Yeast fractions complement mineral adsorbents.' },
      { title: 'Liver support', detail: 'Helps reduce the metabolic load of contaminated feed.' },
    ],
    science: [
      { metric: '92%', label: 'Aflatoxin B1', note: 'In-vitro binding efficacy' },
      { metric: '78%', label: 'Zearalenone', note: 'At intestinal pH' },
      { metric: '1 kg/t', label: 'Standard dose', note: 'Challenge dependent' },
      { metric: '<3%', label: 'Nutrient loss', note: 'Vitamin adsorption' },
    ],
    dosage: [
      { species: 'Broilers', rate: '500–1,500 g / tonne', duration: 'Full cycle' },
      { species: 'Layers', rate: '750–1,500 g / tonne', duration: 'Continuous' },
      { species: 'Breeders', rate: '1,000–2,000 g / tonne', duration: 'Continuous' },
    ],
    usage: [
      'Match the dose to the measured raw-material challenge.',
      'Add with the mineral premix.',
      'Increase inclusion during high-risk grain periods.',
    ],
    faqs: [
      {
        question: 'Will it strip my vitamin premix?',
        answer: 'Observed adsorption of key vitamins and amino acids remains low at label dose.',
      },
      {
        question: 'How do I select a dose?',
        answer: 'Send a raw material sample to the lab for a profile and dose recommendation.',
      },
    ],
    story: {
      farm: 'Sri Lakshmi Poultry Farms',
      location: 'Vijayawada, Andhra Pradesh',
      quote:
        'After a bad maize lot we were seeing pale birds and poor pigmentation. Two weeks on OptiBind TX and the flock looked normal again.',
      metric: '+38 g',
      metricLabel: 'Daily gain recovered',
    },
    docs: [
      { title: 'OptiBind TX brochure', kind: 'Brochure', meta: 'PDF · 1.9 MB' },
      { title: 'Binding study report', kind: 'Technical', meta: 'PDF · 4.4 MB' },
    ],
    gramsPerTonne: 1000,
    pricePerKg: 145,
    fcrGain: 0.032,
  },
  {
    id: 'optigut',
    name: 'OptiGut Liquid',
    tagline: 'Synergistic organic acid and essential oil blend',
    category: 'Gut health',
    image: require('@/assets/images/optima/product-gutcare.png'),
    form: 'Liquid · 5 L',
    species: ['broiler', 'layer'],
    headline: 'Water-line gut management without antibiotics.',
    description:
      'A buffered blend of organic acids and microencapsulated essential oils, dosed through drinking lines during high-risk production windows.',
    benefits: [
      { title: 'Pathogen pressure down', detail: 'Supports control of Salmonella and E. coli.' },
      { title: 'Water-line safe', detail: 'Buffered for compatibility with standard dosing systems.' },
      { title: 'Rapid deployment', detail: 'Respond to a field challenge within hours.' },
      { title: 'AGP replacement', detail: 'Supports antibiotic-free production programmes.' },
    ],
    science: [
      { metric: '1.4 log', label: 'Reduction', note: 'Challenge trial' },
      { metric: 'pH 3.8', label: 'Crop pH', note: 'At label dose' },
      { metric: '300 ml', label: 'Per 1,000 L', note: 'Standard rate' },
      { metric: '5 days', label: 'Programme', note: 'Targeted windows' },
    ],
    dosage: [
      { species: 'Broilers', rate: '300 ml / 1,000 L water', duration: '5-day windows' },
      { species: 'Layers', rate: '250 ml / 1,000 L water', duration: '5 days / month' },
    ],
    usage: [
      'Shake well before use and dose into a freshly flushed header tank.',
      'Do not mix with oxidising sanitisers in the same window.',
      'Flush the line after each programme.',
    ],
    faqs: [
      {
        question: 'Can I use it with live vaccines?',
        answer: 'Pause dosing before and after live vaccines administered through drinking water.',
      },
    ],
    story: {
      farm: 'Deshmukh Broiler Farm',
      location: 'Nashik, Maharashtra',
      quote:
        'We used to lose birds in the first week every monsoon batch. The placement programme changed that.',
      metric: '−0.9%',
      metricLabel: 'First-week mortality',
    },
    docs: [
      { title: 'OptiGut Liquid brochure', kind: 'Brochure', meta: 'PDF · 1.6 MB' },
      { title: 'Water compatibility guide', kind: 'Technical', meta: 'PDF · 900 KB' },
    ],
    gramsPerTonne: 0,
    pricePerKg: 620,
    fcrGain: 0.026,
  },
  {
    id: 'optivit',
    name: 'OptiVit Premix',
    tagline: 'Species-tuned vitamin and trace mineral premix',
    category: 'Micronutrition',
    image: require('@/assets/images/optima/product-vitamix.png'),
    form: 'Powder · 25 kg',
    species: ['broiler', 'layer', 'breeder'],
    headline: 'A premix built around your formulation, not a catalogue.',
    description:
      'Chelated trace minerals and stabilised vitamins blended to specification, with carrier selection tuned to the customer mixer.',
    benefits: [
      { title: 'Chelated minerals', detail: 'Higher bioavailability with lower excretion.' },
      { title: 'Custom specification', detail: 'Built against the nutritionist’s matrix.' },
      { title: 'Potency guarantee', detail: 'Assayed with a certificate for every batch.' },
      { title: 'Homogeneity tested', detail: 'Carrier matched to mixer geometry and cycle time.' },
    ],
    science: [
      { metric: '±5%', label: 'Assay window', note: 'Shelf-life guarantee' },
      { metric: '18 mo', label: 'Shelf life', note: 'Sealed below 25 °C' },
      { metric: 'CV <5%', label: 'Homogeneity', note: 'Tracer distribution' },
      { metric: 'Batch', label: 'Traceability', note: 'Certificate of analysis' },
    ],
    dosage: [
      { species: 'Broilers', rate: '1–2.5 kg / tonne', duration: 'Per formulation' },
      { species: 'Layers', rate: '1.5–3 kg / tonne', duration: 'Per formulation' },
      { species: 'Breeders', rate: '2–3.5 kg / tonne', duration: 'Per formulation' },
    ],
    usage: [
      'Confirm the target matrix before the first production batch.',
      'Add early in the mixing sequence.',
      'Retain a sample from each batch for traceability.',
    ],
    faqs: [
      {
        question: 'What is the minimum order?',
        answer: 'Custom premix production starts at a two-tonne manufacturing run.',
      },
    ],
    story: {
      farm: 'Venkateshwara Hatcheries',
      location: 'Pune, Maharashtra',
      quote:
        'Moving to a custom premix let us cut two overlapping additives out of the formulation entirely.',
      metric: '₹41 / t',
      metricLabel: 'Formulation saving',
    },
    docs: [
      { title: 'OptiVit capability overview', kind: 'Brochure', meta: 'PDF · 2.1 MB' },
      { title: 'Inside the premix plant', kind: 'Video', meta: '5 min 12 sec' },
    ],
    gramsPerTonne: 2000,
    pricePerKg: 210,
    fcrGain: 0.018,
  },
];

export const categories = [
  'All products',
  'Metabolic support',
  'Feed safety',
  'Gut health',
  'Micronutrition',
];

export type Article = {
  id: string;
  title: string;
  excerpt: string;
  topic: string;
  kind: 'Article' | 'Video' | 'Guide';
  readTime: string;
  image: ImageSourcePropType;
  sections: { heading: string; paragraphs: string[] }[];
};

export const articles: Article[] = [
  {
    id: 'heat-stress',
    title: 'The 14 days that decide your summer batch',
    excerpt:
      'A practical protocol for feed, water and ventilation once the barn crosses 32 °C.',
    topic: 'Farm management',
    kind: 'Guide',
    readTime: '8 min read',
    image: require('@/assets/images/optima/article-heat-stress.png'),
    sections: [
      {
        heading: 'Heat load is cumulative',
        paragraphs: [
          'A single hot afternoon rarely costs a batch. Sustained hot nights do, because the flock never fully recovers and intake stays below baseline.',
          'Track the daily minimum as carefully as the maximum. Warm nights are the clearest trigger for a summer protocol.',
        ],
      },
      {
        heading: 'Shift the feeding window',
        paragraphs: [
          'Move the bulk of feed availability toward the coolest hours. Birds can compensate overnight when the lighting programme allows it.',
        ],
      },
      {
        heading: 'Support water balance',
        paragraphs: [
          'Panting increases electrolyte losses. Water quality, flow rate and osmolyte support need to be managed as one system.',
        ],
      },
    ],
  },
  {
    id: 'mycotoxins',
    title: 'Reading a mycotoxin report without a lab coat',
    excerpt: 'Which numbers matter, how toxins interact, and when to adjust the binder.',
    topic: 'Poultry nutrition',
    kind: 'Article',
    readTime: '6 min read',
    image: require('@/assets/images/optima/article-lab.png'),
    sections: [
      {
        heading: 'What ppb means in the barn',
        paragraphs: [
          'Concentration becomes useful when converted into daily intake. Small numbers can represent meaningful cumulative exposure over a full cycle.',
        ],
      },
      {
        heading: 'Toxins rarely travel alone',
        paragraphs: [
          'Co-occurrence is common. Read the report as a combined challenge instead of reacting only to the highest individual result.',
        ],
      },
    ],
  },
  {
    id: 'ingredients',
    title: 'Least-cost formulation without losing performance',
    excerpt: 'Where substitution is safe and where it quietly costs feed conversion.',
    topic: 'Poultry nutrition',
    kind: 'Article',
    readTime: '11 min read',
    image: require('@/assets/images/optima/article-nutrition.png'),
    sections: [
      {
        heading: 'Cheapest tonne is not cheapest output',
        paragraphs: [
          'Ingredient price needs to be evaluated alongside digestibility and the performance cost of variability.',
        ],
      },
      {
        heading: 'Model the substitution',
        paragraphs: [
          'Run the change against digestible amino acids, energy and expected feed conversion before committing it to the mill.',
        ],
      },
    ],
  },
];

export const knowledgeTopics = [
  'All topics',
  'Poultry nutrition',
  'Disease prevention',
  'Farm management',
  'Product education',
];

export const trustStats = [
  { value: '31', label: 'Years in feed science' },
  { value: '19', label: 'Countries served' },
  { value: '2.4B', label: 'Birds supported yearly' },
];

export const customerOrders = [
  {
    id: 'SO-10482',
    date: '24 Jul 2026',
    items: 'OptiBetain · 2,000 kg',
    amount: '₹6,20,000',
    status: 'In transit',
  },
  {
    id: 'SO-10391',
    date: '02 Jul 2026',
    items: 'OptiBind TX · 1,500 kg',
    amount: '₹2,17,500',
    status: 'Delivered',
  },
];

export const customerResources = [
  { title: 'OptiBetain batch COA', meta: 'Lot OB-260719 · PDF', icon: 'doc.text.magnifyingglass' },
  { title: 'Summer dosing plan', meta: 'Updated 22 Jul · PDF', icon: 'list.clipboard' },
  { title: 'Invoice INV-260784', meta: '₹6,20,000 · PDF', icon: 'receipt' },
];
