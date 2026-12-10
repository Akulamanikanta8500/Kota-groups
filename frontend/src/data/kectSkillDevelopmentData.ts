export interface KectSkillItem {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  categoryName: string;
  duration: string;
  trainingMode: string;
  defaultCentres: string[];
  requiredDocuments: string[];
  selfEmploymentScope: string;
}

export interface KectSkillCategory {
  id: string;
  order: number;
  name: string;
  shortLabel: string;
  description: string;
  skills: KectSkillItem[];
}

function buildSkills(
  categoryId: string,
  categoryName: string,
  prefix: string,
  duration: string,
  selfEmploymentScope: string,
  skillNames: string[]
): KectSkillItem[] {
  return skillNames.map((name, index) => {
    const num = String(index + 1).padStart(2, '0');
    return {
      id: `${categoryId}__${num}`,
      code: `${prefix}-${num}`,
      name,
      categoryId,
      categoryName,
      duration,
      trainingMode: 'Practical Workshop + Field Mentorship',
      defaultCentres: [
        'KECT Central Training & Manufacturing Hub – Visakhapatnam',
        'KECT Mandal Cottage Demonstration Centre',
        'KECT District Livelihood Incubation Unit',
        'Mobile Rural Vocational Workshop Unit'
      ],
      requiredDocuments: [
        'Applicant Photograph',
        'Aadhaar / Identity Proof',
        'Address Proof',
        'Educational Certificate (if available)'
      ],
      selfEmploymentScope
    };
  });
}

export const KECT_SKILL_CATEGORIES: KectSkillCategory[] = [
  {
    id: 'agriculture_agro',
    order: 1,
    name: 'Agriculture & Agro-Processing',
    shortLabel: '1. Agriculture & Agro-Processing',
    description:
      'Oil extraction mills, pulse milling, fruit & vegetable preservation, millet value addition, and organic farming inputs.',
    skills: buildSkills(
      'agriculture_agro',
      'Agriculture & Agro-Processing',
      'SD-AGRI',
      '30–45 Days',
      'Mandal Agro-Processing Micro-Unit / Cold-Pressed Oil Mill / FPO Supply',
      [
        'Mushroom Cultivation',
        'Oil Extraction',
        'Tola Seed Oil Extraction',
        'Mustard Oil Extraction',
        'Niger Seed Oil Extraction',
        'Sal Seed Oil Extraction',
        'Groundnut Oil Extraction',
        'Sunflower Oil Extraction',
        'Arhar Dal (Tur Dal) Processing',
        'Tomato Processing',
        'Capsicum Processing',
        'Mango Processing',
        'Vegetable Processing',
        'Ragi Value Addition',
        'Chilli Powder Processing',
        'Drumstick Processing',
        'Jackfruit Processing – Osmosis Method',
        'Paddy Processing',
        'Rice Bran Oil Production',
        'Tamarind Processing',
        'Mahua (Mohulo) Processing',
        'Organic Fertilizer Production'
      ]
    )
  },
  {
    id: 'food_processing',
    order: 2,
    name: 'Food Processing',
    shortLabel: '2. Food Processing',
    description:
      'Pickles, spice powders, millet foods, ready-to-cook mixes, and KECT Mini Food Park retail operations.',
    skills: buildSkills(
      'food_processing',
      'Food Processing',
      'SD-FOOD',
      '30–45 Days',
      'FSSAI Cottage Food Unit / KECT Mini Departmental Store Supplier / Food Park Outlet',
      [
        'Pickle Making',
        'Spicy Powder Production',
        'Millet-Based Food Products',
        'Traditional Sweets and Savouries',
        'Instant Upma Production',
        'Instant Chutney Production',
        'Vadiyalu / Papad Making',
        'Tamarind Paste Production',
        'Food Court / Mini Food Park Operations'
      ]
    )
  },
  {
    id: 'garments_fashion',
    order: 3,
    name: 'Garments & Fashion Designing',
    shortLabel: '3. Garments & Fashion Designing',
    description:
      'Industrial stitching, fashion designing, boutique garment lines, hand & machine embroidery, jute bags, and home textiles.',
    skills: buildSkills(
      'garments_fashion',
      'Garments & Fashion Designing',
      'SD-GARM',
      '45–60 Days',
      'Gram Panchayat Garment Cluster / SHG Tailoring Workshop / Boutique Enterprise',
      [
        'Readymade Garment Making',
        'Fashion Designing',
        'Frock Making',
        'Medium-Size Frock Making',
        'Tops Making',
        'Night Suit Making',
        'Readymade Blouse Making',
        'Hand and Machine Embroidery',
        'Painting / Fabric Painting',
        'Jute Bag Making',
        'Hand Purse Making',
        'Door Mat Making'
      ]
    )
  },
  {
    id: 'household_daily',
    order: 4,
    name: 'Household & Daily-Use Products',
    shortLabel: '4. Household & Daily-Use Products',
    description:
      'Fast-moving household manufacturing for supply to village households and Mini Departmental Stores.',
    skills: buildSkills(
      'household_daily',
      'Household & Daily-Use Products',
      'SD-HOUS',
      '21–30 Days',
      'Cottage Consumer Manufacturing Centre / Direct Retail Supply Network',
      [
        'Detergent Powder Manufacturing',
        'Soap Manufacturing',
        'Candle Making',
        'Agarbatti / Incense Stick Making',
        'Dhoop Stick Making',
        'Broom Stick Making',
        'Paper Plate Manufacturing',
        'Water, Tea and Juice Glass Manufacturing',
        'Book Binding',
        'Cloth Bag Manufacturing'
      ]
    )
  },
  {
    id: 'dairy_livestock',
    order: 5,
    name: 'Dairy & Livestock',
    shortLabel: '5. Dairy & Livestock',
    description:
      'Scientific dairy cattle management, hygienic milk collection, pasteurization, and value-added dairy products.',
    skills: buildSkills(
      'dairy_livestock',
      'Dairy & Livestock',
      'SD-DAIR',
      '30 Days',
      'Village Dairy Cooperative / Chilling & Value-Added Ghee-Paneer Unit',
      [
        'Dairy Farming',
        'Milk Processing and Value Addition'
      ]
    )
  },
  {
    id: 'pooja_religious',
    order: 6,
    name: 'Pooja & Religious Products',
    shortLabel: '6. Pooja & Religious Products',
    description:
      'Traditional aromatic dhoop sticks, rolled agarbatti, and eco-friendly pooja utility essentials.',
    skills: buildSkills(
      'pooja_religious',
      'Pooja & Religious Products',
      'SD-POOJ',
      '21 Days',
      'Temple & Retail Pooled Production Group / Cottage Craft Unit',
      [
        'Dhoop Stick Making',
        'Agarbatti / Incense Stick Making',
        'Broomsticks and Pooja Utility Products'
      ]
    )
  },
  {
    id: 'beauty_herbal',
    order: 7,
    name: 'Beauty & Herbal Products',
    shortLabel: '7. Beauty & Herbal Products',
    description:
      'Natural botanical formulation for beauty creams, personal-care oils, soaps, and herbal household cleaners.',
    skills: buildSkills(
      'beauty_herbal',
      'Beauty & Herbal Products',
      'SD-HERB',
      '30–45 Days',
      'Herbal Formulation Micro-Enterprise / AYUSH Wellness Retail Partner',
      [
        'Herbal Beauty Products',
        'Herbal Personal-Care Products',
        'Herbal-Based Household Products'
      ]
    )
  }
];

export const ALL_KECT_SKILLS: KectSkillItem[] = KECT_SKILL_CATEGORIES.flatMap((c) => c.skills);
