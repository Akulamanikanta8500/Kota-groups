import {
  MfgProductCategory,
  MfgProduct,
  MfgTeamMember,
  MfgLocationCenter,
  MfgApplication,
  MfgEnquiry,
  MfgMDProfile
} from '../types';

export const INITIAL_MFG_CATEGORIES: MfgProductCategory[] = [
  {
    id: 'food_products',
    name: 'Food Products',
    teluguName: 'ఆహార ఉత్పత్తులు',
    icon: '🌾',
    description: 'High-quality pulses, processed staples, cold-pressed edible oils, spices, and nutrition essentials packaged for daily household needs.',
    order: 1,
    isPublished: true
  },
  {
    id: 'household_cleaning',
    name: 'Household Cleaning Products',
    teluguName: 'గృహ శుభ్రపరిచే ఉత్పత్తులు',
    icon: '✨',
    description: 'Floor cleaners, glass disinfectants, toilet cleaners, and surface sanitizers produced with non-toxic, effective formulations.',
    order: 2,
    isPublished: true
  },
  {
    id: 'soaps_detergents',
    name: 'Soaps and Detergents',
    teluguName: 'సబ్బులు మరియు డిటర్జెంట్లు',
    icon: '🧼',
    description: 'Laundry detergent powders, liquid detergents, washing bars, and dishwash bars engineered for water efficiency and stain removal.',
    order: 3,
    isPublished: true
  },
  {
    id: 'personal_care',
    name: 'Personal Care Products',
    teluguName: 'వ్యక్తిగత సంరక్షణ ఉత్పత్తులు',
    icon: '🧴',
    description: 'Bathing soaps, herbal shampoos, toothpastes, hair oils, and skin creams formulated with natural and safe ingredients.',
    order: 4,
    isPublished: true
  },
  {
    id: 'textiles_garments',
    name: 'Textiles and Garments',
    teluguName: 'వస్త్రాలు మరియు దుస్తులు',
    icon: '👕',
    description: 'Cotton garments, uniforms, workwear, sarees, bedsheets, and towels manufactured through rural women self-help tailoring units.',
    order: 5,
    isPublished: true
  },
  {
    id: 'paper_products',
    name: 'Paper Products',
    teluguName: 'కాగితపు ఉత్పత్తులు',
    icon: '📄',
    description: 'Notebooks, recycled paper bags, tissue rolls, writing stationery, and eco-friendly paper plates manufactured locally.',
    order: 6,
    isPublished: true
  },
  {
    id: 'packaging_materials',
    name: 'Packaging Materials',
    teluguName: 'ప్యాకేజింగ్ మెటీరియల్స్',
    icon: '📦',
    description: 'Corrugated cartons, biodegradable carry pouches, seal tapes, and food-grade packaging materials for regional distribution.',
    order: 7,
    isPublished: true
  },
  {
    id: 'agricultural_products',
    name: 'Agricultural Products',
    teluguName: 'వ్యవసాయ ఉత్పత్తులు',
    icon: '🌱',
    description: 'Bio-fertilizers, vermicompost, pest-repellent organic formulations, cattle feed supplements, and farm tool consumables.',
    order: 8,
    isPublished: true
  },
  {
    id: 'household_utility',
    name: 'Household Utility Products',
    teluguName: 'గృహ వినియోగ ఉత్పత్తులు',
    icon: '🧹',
    description: 'Brooms, mops, plastic storage containers, stainless steel kitchen aids, and energy-saving LED lighting accessories.',
    order: 9,
    isPublished: true
  },
  {
    id: 'other_essential_goods',
    name: 'Other Essential Consumer Goods',
    teluguName: 'ఇతర నిత్యావసర వినియోగ వస్తువులు',
    icon: '🛒',
    description: 'Multi-utility commodities, emergency household kits, rain protection items, and regional speciality consumer products.',
    order: 10,
    isPublished: true
  }
];

export const INITIAL_MFG_PRODUCTS: MfgProduct[] = [
  // Food Products
  {
    id: 'mfg-prod-1',
    categoryId: 'food_products',
    name: 'Kota Pure Cold-Pressed Sunflower Oil',
    specifications: '100% Virgin Single Press, Unadulterated, Rich in Vitamin E',
    packagingSize: '1 Litre Pouch / 5L Can',
    estimatedCost: '₹125 - ₹145 / Litre',
    description: 'Cold-pressed in local cooperative processing units, providing nutritious edible oil directly to rural and semi-urban households.',
    isPublished: true
  },
  {
    id: 'mfg-prod-2',
    categoryId: 'food_products',
    name: 'Kota Farm-Fresh Turmeric & Chilli Spice Powders',
    specifications: 'High-Curcumin Grade Turmeric, Sun-Dried Guntur Chillies',
    packagingSize: '250g / 500g / 1kg Pouches',
    estimatedCost: '₹45 / 250g',
    description: 'Ground in clean rural micro-mills with zero artificial food colors or fillers.',
    isPublished: true
  },

  // Cleaning Products
  {
    id: 'mfg-prod-3',
    categoryId: 'household_cleaning',
    name: 'Kota Ultra Disinfectant Surface Cleaner',
    specifications: 'Pine & Citrus Formulation, Kills 99.9% Pathogens',
    packagingSize: '500ml / 1000ml Bottle',
    estimatedCost: '₹48 / 500ml',
    description: 'Affordable commercial and domestic floor disinfectant manufactured in regional chemical mixing centres.',
    isPublished: true
  },
  {
    id: 'mfg-prod-4',
    categoryId: 'household_cleaning',
    name: 'Kota Active Toilet Cleaner Gel',
    specifications: 'Thick Blue Acid Formula, Scale & Stain Remover',
    packagingSize: '500ml / 1L Easy-Pour Bottle',
    estimatedCost: '₹42 / 500ml',
    description: 'High-strength sanitising formulation giving hygienic bathrooms to every household at half of corporate FMCG prices.',
    isPublished: true
  },

  // Soaps & Detergents
  {
    id: 'mfg-prod-5',
    categoryId: 'soaps_detergents',
    name: 'Kota Power Wash Detergent Powder',
    specifications: 'Enzyme Action with Brightening Boosters and Lemon Fresh Fragrance',
    packagingSize: '1kg / 3kg / 5kg Bags',
    estimatedCost: '₹55 / 1kg',
    description: 'Engineered specifically for Indian hard-water conditions. Offers deep cleaning and fabric safety.',
    isPublished: true
  },
  {
    id: 'mfg-prod-6',
    categoryId: 'soaps_detergents',
    name: 'Kota Lemon Dishwash Bar & Liquid',
    specifications: 'Tough Grease Cutter with Natural Lemon Extract and Glycerin',
    packagingSize: '250g Bar / 500ml Liquid',
    estimatedCost: '₹15 / Bar',
    description: 'Quick-foaming dishwashing bar crafted for clean, spotless utensils with gentle skin care.',
    isPublished: true
  },

  // Personal Care
  {
    id: 'mfg-prod-7',
    categoryId: 'personal_care',
    name: 'Kota Herbal Neem & Tulsi Bathing Soap',
    specifications: 'Grade 1 TFM 76%, Pure Vegetable Oils, Antiseptic',
    packagingSize: '100g Bar (Pack of 4)',
    estimatedCost: '₹22 / Bar',
    description: 'Formulated with cold-pressed coconut oil, neem, and tulsi extracts to protect skin without harsh synthetic sulphates.',
    isPublished: true
  },

  // Textiles
  {
    id: 'mfg-prod-8',
    categoryId: 'textiles_garments',
    name: 'Kota Durable Industrial Workwear & Tailored Uniforms',
    specifications: '100% Breathable Cotton Twill, Reinforced Stitching',
    packagingSize: 'Custom Sizes S / M / L / XL',
    estimatedCost: '₹340 / Pair',
    description: 'Stitched in women-led tailoring centres, serving industrial security, agricultural workers, and student uniforms.',
    isPublished: true
  },

  // Paper Products
  {
    id: 'mfg-prod-9',
    categoryId: 'paper_products',
    name: 'Kota Student Long Notebooks & Exercise Books',
    specifications: '172 Pages, 60 GSM Bright White Paper, Ruled / Unruled',
    packagingSize: 'Bundle of 6 Books',
    estimatedCost: '₹28 / Book',
    description: 'High-quality educational notebooks manufactured locally to ensure poor students have affordable school stationery.',
    isPublished: true
  },

  // Packaging
  {
    id: 'mfg-prod-10',
    categoryId: 'packaging_materials',
    name: 'Kota 3-Ply & 5-Ply Corrugated Storage Boxes',
    specifications: 'Virgin Kraft Paper, Heavy Bursting Strength',
    packagingSize: 'Standard & Custom Dimensions',
    estimatedCost: '₹18 - ₹35 / Box',
    description: 'Custom packaging cartons supporting local farmers, distributors, and Mini Departmental Store shipping.',
    isPublished: true
  }
];

export const INITIAL_MFG_MD_PROFILE: MfgMDProfile = {
  name: 'Smt. Victoria Rani Kota',
  designation: 'Managing Director – Kota Manufacturing Units',
  photograph: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
  heading: 'Leading India’s Grassroots Industrial Production and Self-Employment Mission',
  introduction: 'Smt. Victoria Rani Kota leads the strategic expansion of Kota Manufacturing Units, overseeing rural industrialization, quality assurance, and direct supply channels across Indian states.',
  biography: 'With extensive leadership in charitable and economic empowerment projects under Kota Education and Charitable Trust (KECT), Smt. Victoria Rani Kota has spearheaded grassroots manufacturing models designed to transform unemployed youth, rural women, and small artisans into independent production managers.',
  message: '“Our vision for KOTA MANUFACTURING UNITS is simple yet transformative: to bring factory-grade production technology to our rural districts, train unemployed youth to become master producers, and ensure essential consumer products reach ordinary families at honest, uninflated prices. We welcome entrepreneurs, workers, and distributors across India to build this self-reliant future together.”',
  responsibilities: [
    'Supervising setup of block-level manufacturing hubs across districts.',
    'Emphasizing quality control, hygiene, and applicable regulatory compliance (subject to statutory approvals).',
    'Coordinating turnkey product supply directly into the Kota Mini Departmental Stores network.',
    'Facilitating state-wise skill development, entrepreneur loans, and machine allocation.'
  ],
  additionalInfo: 'Head Office: KOTA GROUP INDIA Central Corporate Complex, Andhra Pradesh, India. Contact: contact@kotagroupindia.com | Helpline: +91 8247214979.'
};

export const INITIAL_MFG_TEAM: MfgTeamMember[] = [
  {
    id: 'mfg-team-1',
    fullName: 'Er. Rajesh K. Varma',
    designation: 'Chief Production Officer & Industrial Engineer',
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    profileDescription: 'Over 18 years in FMCG manufacturing, continuous production line setup, and automated packaging systems.',
    photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
    phone: '+91 8247214979',
    email: 'contact@kotagroupindia.com',
    status: 'approved'
  },
  {
    id: 'mfg-team-2',
    fullName: 'Dr. Anita S. Sundaram',
    designation: 'Director of Quality Assurance & Formulations',
    state: 'Telangana',
    district: 'Hyderabad',
    profileDescription: 'PhD in Chemical Sciences with expertise in food safety, herbal cosmetics, and eco-friendly detergent formulations.',
    photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
    phone: '+91 8247214979',
    email: 'contact@kotagroupindia.com',
    status: 'approved'
  },
  {
    id: 'mfg-team-3',
    fullName: 'Sri Rameshwar Reddy',
    designation: 'Head of National Marketing & Mini Store Distribution',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    profileDescription: 'Spearheading regional distribution linkages between manufacturing hubs and 5,000+ Mini Departmental Store entrepreneurs.',
    photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
    phone: '+91 8247214979',
    email: 'contact@kotagroupindia.com',
    status: 'approved'
  },
  {
    id: 'mfg-team-4',
    fullName: 'Sri M. Balasubramanian',
    designation: 'Technical Training & Vocational Skills Lead',
    state: 'Tamil Nadu',
    district: 'Coimbatore',
    profileDescription: 'Dedicated to conducting hands-on machinery operation and safety certification workshops for newly registered workers.',
    photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
    phone: '+91 8247214979',
    email: 'contact@kotagroupindia.com',
    status: 'approved'
  }
];

export const INITIAL_MFG_LOCATIONS: MfgLocationCenter[] = [
  {
    id: 'mfg-loc-1',
    centerName: 'Kota Central Agro-Food Processing & Oil Mill',
    state: 'Andhra Pradesh',
    district: 'Kurnool',
    mandalBlock: 'Nandyal Industrial Estate',
    village: 'Peddapadu',
    capacity: '25 Tonnes / Day',
    operationalStatus: 'active',
    productsManufactured: ['Cold-Pressed Oils', 'Turmeric Powder', 'Chilli Powder'],
    inChargeName: 'Sri K. Venkataramaiah',
    contactPhone: '+91 8247214979'
  },
  {
    id: 'mfg-loc-2',
    centerName: 'Kota Household Hygiene & Detergents Plant',
    state: 'Telangana',
    district: 'Medchal-Malkajgiri',
    mandalBlock: 'Cherlapally Industrial Area',
    village: 'Cherlapally',
    capacity: '18 Tonnes / Day',
    operationalStatus: 'active',
    productsManufactured: ['Power Wash Detergent', 'Dishwash Bar', 'Disinfectant Cleaners'],
    inChargeName: 'Er. P. Srinivas',
    contactPhone: '+91 8247214979'
  },
  {
    id: 'mfg-loc-3',
    centerName: 'Kota Rural Women Garment & Uniform Stitching Cluster',
    state: 'Andhra Pradesh',
    district: 'Anantapur',
    mandalBlock: 'Dharmavaram',
    village: 'Kothapeta',
    capacity: '1,500 Garments / Day',
    operationalStatus: 'active',
    productsManufactured: ['Cotton Workwear', 'Student Uniforms', 'Sarees & Towels'],
    inChargeName: 'Smt. S. Lakshmi Devi',
    contactPhone: '+91 8247214979'
  },
  {
    id: 'mfg-loc-4',
    centerName: 'Kota Eco Paper & Recycled Packaging Plant',
    state: 'Tamil Nadu',
    district: 'Tirupur',
    mandalBlock: 'Palladam',
    village: 'Somanur',
    capacity: '12 Tonnes / Day',
    operationalStatus: 'under_construction',
    productsManufactured: ['Corrugated Boxes', 'School Notebooks', 'Paper Carry Bags'],
    inChargeName: 'Sri V. Murugan',
    contactPhone: '+91 8247214979'
  }
];

export const INITIAL_MFG_APPLICATIONS: MfgApplication[] = [
  {
    id: 'mfg-app-1',
    applicationId: 'KOTA-MFG-2026-1048',
    category: 'entrepreneur',
    applicantName: 'K. Chandrashekar Rao',
    guardianName: 'K. Appa Rao',
    dateOfBirth: '1988-06-14',
    gender: 'Male',
    mobile: 'XXXXXX3456',
    whatsapp: 'XXXXXX3456',
    email: 'k***@kota.protected',
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    mandalBlock: 'Anakapalle',
    villageTown: 'Gavarapalem',
    address: 'D.No 4-12, Main Bazaar, Anakapalle',
    qualification: 'Diploma in Mechanical Engineering',
    experienceYears: '6 Years in Food Packaging',
    preferredProductCategory: 'Food Products',
    investmentCapacity: '₹5,00,000 - ₹10,00,000',
    proposedLandBuilding: '1,500 sq.ft Shed Available with 3-Phase Power',
    status: 'Shortlisted',
    adminNotes: 'Inspection team scheduled site visit on Nov 18.',
    appliedAt: '2026-11-01'
  },
  {
    id: 'mfg-app-2',
    applicationId: 'KOTA-MFG-2026-2089',
    category: 'skilled_worker',
    applicantName: 'M. Suresh Kumar',
    guardianName: 'M. Narayana',
    dateOfBirth: '1995-03-22',
    gender: 'Male',
    mobile: 'XXXXXX6789',
    whatsapp: 'XXXXXX6789',
    email: 's***@kota.protected',
    state: 'Telangana',
    district: 'Warangal',
    mandalBlock: 'Hanamkonda',
    villageTown: 'Kazipet',
    address: 'H.No 12-88, Railway Colony, Kazipet',
    qualification: 'ITI Fitter / Welder',
    experienceYears: '4 Years in Production Maintenance',
    preferredProductCategory: 'Household Cleaning Products',
    technicalSkills: 'Packaging machine operation, pneumatic sealing, preventive maintenance',
    status: 'In Training',
    adminNotes: 'Batch #4 training at Cherlapally plant.',
    appliedAt: '2026-11-02'
  },
  {
    id: 'mfg-app-3',
    applicationId: 'KOTA-MFG-2026-3104',
    category: 'marketing_partner',
    applicantName: 'G. Padmavathi Devi',
    guardianName: 'G. Mohan Rao',
    dateOfBirth: '1992-11-09',
    gender: 'Female',
    mobile: 'XXXXXX3210',
    whatsapp: 'XXXXXX3210',
    email: 'p***@kota.protected',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    mandalBlock: 'Tenali',
    villageTown: 'Tenali Town',
    address: 'Flat 202, Sri Sai Nilayam, Tenali',
    qualification: 'B.Com Graduate',
    experienceYears: '3 Years FMCG Distribution',
    preferredProductCategory: 'Soaps and Detergents',
    status: 'New Application',
    appliedAt: '2026-11-04'
  }
];

export const INITIAL_MFG_ENQUIRIES: MfgEnquiry[] = [
  {
    id: 'mfg-enq-1',
    type: 'mini_store_supply',
    name: 'S. Ramanjaneyulu',
    organization: 'Sri Venkateswara Mini Dept Store',
    mobile: 'XXXXXX6655',
    email: 'r***@kota.protected',
    state: 'Andhra Pradesh',
    district: 'Kadapa',
    productInterest: 'Food Products, Soaps & Detergents',
    message: 'We operate a Kota Mini Departmental Store outlet in Kadapa district and are enquiring about weekly stock supply of edible oils and detergent powders.',
    status: 'new',
    submittedAt: '2026-11-03'
  },
  {
    id: 'mfg-enq-2',
    type: 'wholesale',
    name: 'Mohd. Farooq Ahmed',
    organization: 'Deccan Wholesale Traders',
    mobile: 'XXXXXX2233',
    email: 'd***@kota.protected',
    state: 'Telangana',
    district: 'Hyderabad',
    productInterest: 'Household Cleaning Products, Packaging Materials',
    message: 'Looking for bulk dealership terms for supply across 40 retail supermarkets in Hyderabad and Secunderabad.',
    status: 'contacted',
    submittedAt: '2026-11-02'
  }
];
