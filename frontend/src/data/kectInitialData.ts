/**
 * KECT INDIA - AUTONOMOUS INDEPENDENT DATABASE & ARCHIVE
 * Kota Education and Charitable Trust (Regd: 176/2008)
 * 100% Isolated from Kota Group India commercial database.
 */

import miniDepartmentalStoresImg from '../assets/images/mini_departmental_stores_1796620068306.jpg';
import housingProjectImg from '../assets/images/kect_housing_project_1796620068158.jpg';
import agricultureFarmersWelfareImg from '../assets/images/agriculture_farmers_welfare_1796620068202.jpg';

export interface KectStatutoryProfile {
  trustName: string;
  shortName: string;
  registrationNumber: string;
  governingAct: string;
  foundedYear: number;
  managingTrustee: string;
  headquarters: string;
  contactEmail: string;
  contactPhone: string;
  alternatePhone: string;
  websiteTagline: string;
  darpanId: string;
  section12A: string;
  section80G: string;
}

export const KECT_STATUTORY_PROFILE: KectStatutoryProfile = {
  trustName: 'KOTA EDUCATION AND CHARITABLE TRUST',
  shortName: 'KECT INDIA',
  registrationNumber: '176/2008',
  governingAct: 'Indian Trusts Act, 1882',
  foundedYear: 2008,
  managingTrustee: 'Sri Kota Narasimha Murthy',
  headquarters: 'Arilova, Visakhapatnam, Andhra Pradesh - 530040, India',
  contactEmail: 'kotaeducation@gmail.com',
  contactPhone: '+91 8247214979',
  alternatePhone: '+91 891 278 4099',
  websiteTagline: 'Connecting Hearts, Building Futures Globally · Economic and Social Equality for All',
  darpanId: 'AP/2008/0023612',
  section12A: 'Granted - Tax Exempt Public Charitable Trust',
  section80G: 'Granted - 50% Tax Exemption for Donors'
};

export interface KectProjectActivity {
  id: number;
  title: string;
  category: string;
  image: string;
  shortDesc: string;
  detailedDesc: string;
  beneficiaries: string;
  progressStatus: 'Active' | 'Expanding' | 'Upcoming';
  targetLocation: string;
}

export const INITIAL_KECT_PROJECTS: KectProjectActivity[] = [
  {
    id: 1,
    title: 'Skill Development and Training Centers',
    category: 'Vocational Training',
    image: '/assets/aistudio/skill_9c0df651.jpeg',
    shortDesc: 'Free vocational, technical, digital, and cottage training centers empowering rural youth and women.',
    detailedDesc: 'Establishing certified grassroots vocational laboratories providing hands-on training in Agro-products, Food Processing, Garments, Daily Consumables, Dairy Farming, Pooja Samagri, and Herbal Wellness. Trainees receive toolkits, stipends, and cooperative placement.',
    beneficiaries: 'Rural youth, school dropouts, women SHGs, unorganized workers',
    progressStatus: 'Active',
    targetLocation: 'All 28 States & 8 Union Territories (District & Mandal Centers)'
  },
  {
    id: 2,
    title: 'Free Primary and Preventive Healthcare Clinics',
    category: 'Healthcare',
    image: '/assets/aistudio/hospital__2__01acf446.jpeg',
    shortDesc: '4-Bed primary medical centers, diagnostics, and generic medicine supply in underserved panchayats.',
    detailedDesc: 'Providing accessible outpatient consultation, maternal care, essential diagnostic testing, and subsidized/free medicines directly inside rural clusters so poor families never fall into medical debt.',
    beneficiaries: 'BPL families, pregnant mothers, senior citizens, children',
    progressStatus: 'Active',
    targetLocation: '780+ Districts nationwide'
  },
  {
    id: 3,
    title: 'Women Empowerment & Cottage Production Clusters',
    category: 'Livelihood',
    image: '/assets/aistudio/woman_a69f3e8f.jpeg',
    shortDesc: 'Micro-enterprise self-help clusters creating daily income opportunities for rural women.',
    detailedDesc: 'Forming village women cooperatives equipped with sewing machines, pickle/spice processing units, herbal wellness formulation tables, and direct market linkage.',
    beneficiaries: 'Rural women, widows, female artisans, SHG leaders',
    progressStatus: 'Active',
    targetLocation: '6,600+ Mandals / Blocks'
  },
  {
    id: 4,
    title: 'Drinking Water Plants & Village RO Stations',
    category: 'Sanitation',
    image: '/assets/aistudio/water_413662c8.jpeg',
    shortDesc: 'Community-managed clean drinking water purification kiosks preventing waterborne illnesses.',
    detailedDesc: 'Installing 1000-LPH solar-assisted Reverse Osmosis and UV filtration plants in fluoride-affected and drought-prone villages, offering pure drinking water at nominal welfare cost or free for destitute elders.',
    beneficiaries: 'Fluoride-affected and drought-prone rural communities',
    progressStatus: 'Active',
    targetLocation: '1,200+ Villages'
  },
  {
    id: 5,
    title: 'Rural Solar Electrification and Green Energy',
    category: 'Renewable Energy',
    image: '/assets/aistudio/solor_df8f98ab.jpeg',
    shortDesc: 'Decentralized rooftop solar microgrids for rural schools, clinics, and village street lights.',
    detailedDesc: 'Clean solar micro-grids and agricultural solar water pumping solutions empowering off-grid tribal habitations and cutting diesel irrigation costs for marginal farmers.',
    beneficiaries: 'Off-grid rural schools, smallholder farmers, tribal hamlets',
    progressStatus: 'Active',
    targetLocation: '350+ Remote Hamlets'
  },
  {
    id: 6,
    title: 'Ashrams and Support Centers',
    category: 'Social Welfare',
    image: '/assets/aistudio/oldage_aade64ee.jpeg',
    shortDesc: 'Compassionate residential support centers for orphaned children and abandoned senior citizens.',
    detailedDesc: 'Well-maintained sanctuaries providing free accommodation, satvik nutritious meals, geriatric medical supervision, psychological counseling, and loving community care. Destitute elders live with dignity and orphaned children receive schooling and care.',
    beneficiaries: 'Abandoned senior citizens, orphan children, destitute widows',
    progressStatus: 'Active',
    targetLocation: 'District Headquarters & peaceful rural fringes'
  },
  {
    id: 7,
    title: 'Risky Homes – Emergency Disaster Support Centers',
    category: 'Housing & Relief',
    image: '/assets/aistudio/risky_home_94342f5c.jpeg',
    shortDesc: 'Rapid transit shelters, food kits, and structural housing rehabilitation during calamities.',
    detailedDesc: 'Rapid response humanitarian deployment for flood, cyclone, fire, and structural collapse victims, delivering tarpaulins, safe accommodation, medical stabilization, and low-cost masonry rebuilds.',
    beneficiaries: 'Disaster-affected families and vulnerable coastal habitations',
    progressStatus: 'Active',
    targetLocation: 'Coastal & disaster-prone zones'
  },
  {
    id: 8,
    title: 'Rural Sanitation & Community Hygiene Blocks',
    category: 'Sanitation',
    image: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=600&auto=format&fit=crop&q=80',
    shortDesc: 'Modern public sanitation facilities, menstrual hygiene awareness, and waste composting.',
    detailedDesc: 'Constructing dignified toilet blocks for rural government schools and weekly markets, coupled with hygiene education and sanitary pad micro-manufacturing.',
    beneficiaries: 'Rural schoolgirls, market vendors, village households',
    progressStatus: 'Active',
    targetLocation: '500+ Public Blocks'
  },
  {
    id: 9,
    title: 'Free Legal Aid & Constitutional Rights Clinics',
    category: 'Legal Welfare',
    image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
    shortDesc: 'Free legal counseling protecting wages, land records, and women’s constitutional rights.',
    detailedDesc: 'Volunteer advocates and paralegal coordinators assist unprivileged families with documentation, Aadhaar/ration grievances, labor compensation claims, and domestic protection.',
    beneficiaries: 'Marginalized workers, destitute women, senior citizens',
    progressStatus: 'Active',
    targetLocation: 'State & District Bar Associations'
  },
  {
    id: 10,
    title: 'Quality Education and Digital Smart Classrooms',
    category: 'Education',
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&auto=format&fit=crop&q=80',
    shortDesc: 'Scholarships, bilingual textbooks, and digital computer labs for disadvantaged students.',
    detailedDesc: 'Equipping rural students with free notebooks, scholarships, science kits, and interactive digital smart classrooms so poverty never limits academic excellence.',
    beneficiaries: 'First-generation rural learners, orphaned students',
    progressStatus: 'Active',
    targetLocation: '850+ Rural Schools'
  },
  {
    id: 11,
    title: 'Arogya Sanjeevani – Mobile Medical Vans',
    category: 'Healthcare',
    image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=600&auto=format&fit=crop&q=80',
    shortDesc: 'Equipped mobile clinics with ECG, pathology labs, and doctors visiting remote villages weekly.',
    detailedDesc: 'Delivering doorstep preventive screenings, diabetes/hypertension care, cataract referrals, and emergency stabilization directly to tribal and remote hamlets.',
    beneficiaries: 'Tribal agencies, elderly shut-ins, remote villagers',
    progressStatus: 'Active',
    targetLocation: '45 Mobile Medical Fleet Units'
  },
  {
    id: 12,
    title: 'Blood Donation Programme – KECT',
    category: 'Emergency Medical',
    image: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=600&auto=format&fit=crop&q=80',
    shortDesc: '24/7 voluntary emergency blood donor registry & transfusion camp coordination.',
    detailedDesc: 'Real-time blood group donor mapping connecting hospital trauma wards, thalassemia patients, and maternal emergencies with verified volunteer donors across districts.',
    beneficiaries: 'Thalassemia children, trauma emergency patients, maternity wards',
    progressStatus: 'Active',
    targetLocation: 'Pan-India Emergency Network'
  },
  {
    id: 13,
    title: 'Mini Departmental Stores',
    category: 'Livelihood',
    image: miniDepartmentalStoresImg,
    shortDesc: 'Gram Panchayat fair-price daily essential stores generating local self-employment for unemployed youth and families.',
    detailedDesc: 'Establishing cooperative Mini Departmental Stores in every Gram Panchayat to create dignified self-employment for unemployed individuals while supplying groceries, grains, pulses, cooking essentials, and cottage-manufactured goods to rural households at fair, affordable prices.',
    beneficiaries: 'Unemployed youth, rural households, BPL families, cottage producers',
    progressStatus: 'Active',
    targetLocation: 'All Gram Panchayats & Mandal Centers Nationwide'
  },
  {
    id: 14,
    title: 'Housing Project',
    category: 'Housing & Relief',
    image: housingProjectImg,
    shortDesc: 'Safe, durable, and dignified affordable rural homes empowering shelterless and economically weaker families.',
    detailedDesc: 'Constructing resilient, sanitary, permanent community residential housing units for shelterless rural families, widows, agricultural laborers, and economically weaker sections, complete with clean water access, solar lighting readiness, and planned village infrastructure.',
    beneficiaries: 'Houseless families, rural laborers, widows, economically weaker households',
    progressStatus: 'Active',
    targetLocation: 'Rural Panchayats & Rehabilitation Clusters Nationwide'
  },
  {
    id: 15,
    title: 'Agriculture Development and Farmers’ Welfare Program',
    category: 'Agriculture & Farmers',
    image: agricultureFarmersWelfareImg,
    shortDesc: 'Farmer empowerment through sustainable farming, soil health, solar irrigation, seed banks, and direct market support.',
    detailedDesc: 'Supporting small and marginal farmers across India with organic and natural farming workshops, indigenous seed preservation banks, solar-assisted micro-irrigation systems, soil testing guidance, crop diversification, and direct farmer-to-store market linkages without middlemen.',
    beneficiaries: 'Small & marginal farmers, tenant cultivators, rural agri-labor families',
    progressStatus: 'Active',
    targetLocation: 'Agricultural Mandals & Farming Clusters Across 28 States'
  }
];

export interface KectAdminMember {
  id: string;
  name: string;
  designation: string;
  department: string;
  location: string;
  experience: string;
  phone: string;
  email: string;
  photoUrl: string;
  status: 'Confirmed' | 'Active' | 'Elected';
  bio: string;
}

export const KECT_ADMINISTRATION_BOARD: KectAdminMember[] = [
  {
    id: 'ADM-01',
    name: 'G.J.E. Santhi priya',
    designation: 'Managing Trustee & Founder',
    department: 'Central Executive Board',
    location: 'Visakhapatnam, Andhra Pradesh',
    experience: '18+ Years in Social Engineering & Public Welfare',
    phone: '+91 8247214979',
    email: 'kotaeducation@gmail.com',
    photoUrl: '/assets/aistudio/santhi_061e78a3.jpeg',
    status: 'Confirmed',
    bio: 'Visionary architect of the Integrated Social Transformation Model. Dedicated life to eradicating poverty through cottage self-reliance, vocational mastery, and social justice across India.'
  },
  {
    id: 'ADM-02',
    name: 'Smt. K. Sarojini Devi',
    designation: 'Vice Managing Trustee',
    department: 'Executive Trust Board',
    location: 'Visakhapatnam, Andhra Pradesh',
    experience: '15+ Years in Women Empowerment & SHG Formations',
    phone: '+91 891 278 4099',
    email: 'kotaeducation@gmail.com',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    status: 'Confirmed',
    bio: 'Oversees trust community welfare, orphan shelters, and female entrepreneurship clusters across rural districts.'
  },
  {
    id: 'ADM-03',
    name: 'Sri P. Rama Krishna Raju',
    designation: 'General Secretary',
    department: 'Trust Administration & Operations',
    location: 'Vijayawada, Andhra Pradesh',
    experience: '20+ Years in Institutional Management',
    phone: '+91 8247214979',
    email: 'kotaeducation@gmail.com',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    status: 'Confirmed',
    bio: 'Coordinates statutory filings, national regulatory compliance, and inter-state institutional memorandums.'
  },
  {
    id: 'ADM-04',
    name: 'Sri M. Venkat Rao',
    designation: 'Joint Secretary',
    department: 'Field Coordination & Deployments',
    location: 'Hyderabad, Telangana',
    experience: '14+ Years in Grassroots Organizing',
    phone: '+91 8247214979',
    email: 'kotaeducation@gmail.com',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    status: 'Confirmed',
    bio: 'Manages field volunteer mobilization, rapid response teams, and district camp logistical frameworks.'
  },
  {
    id: 'ADM-05',
    name: 'CA S. Balasubrahmanyam',
    designation: 'Treasurer & Chief Finance Officer',
    department: 'Finance, Accounts & 12A/80G Audits',
    location: 'Visakhapatnam, Andhra Pradesh',
    experience: '16+ Years Chartered Accountant',
    phone: '+91 891 278 4099',
    email: 'kotaeducation@gmail.com',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    status: 'Confirmed',
    bio: 'Ensures absolute fiscal transparency, CSR audit trails, donor accountability, and tax exemption compliance.'
  },
  {
    id: 'ADM-06',
    name: 'T. Subramanyam',
    designation: 'national Executive council- chairman',
    department: 'Project Planning & Evaluation',
    location: 'Tirupati, Andhra Pradesh',
    experience: '17+ Years in Rural Economics',
    phone: '+91 8247214979',
    email: 'kotaeducation@gmail.com',
    photoUrl: '/assets/aistudio/sub_f1005714.jpeg',
    status: 'Confirmed',
    bio: 'the entire responsibility for the development and organizational structure of the trust, from the head office to the village level, rests with the chairman of the national executive council'
  },
  {
    id: 'ADM-07',
    name: 'janaki devi',
    designation: 'in-charge of national skill development training centers',
    department: 'Legal Cell & Human Rights',
    location: 'New Delhi / Amaravati',
    experience: '22+ Years High Court & Supreme Court Practice',
    phone: '+91 8247214979',
    email: 'kotaeducation@gmail.com',
    photoUrl: '/assets/aistudio/janaki_a1d72349.jpeg',
    status: 'Confirmed',
    bio: ''
  },
  {
    id: 'ADM-08',
    name: 'Bora Bhasker Rao',
    designation: 'in-charge of national manufacture units',
    department: 'Medical Outreach & Mobile Clinics',
    location: 'Visakhapatnam, Andhra Pradesh',
    experience: '19+ Years Community Medicine',
    phone: '+91 8247214979',
    email: 'kotaeducation@gmail.com',
    photoUrl: '/assets/aistudio/bora_c00837ae.jpeg',
    status: 'Confirmed',
    bio: ''
  },
  {
    id: 'ADM-09',
    name: 'Er. V. Rajesh Kumar, B.Tech, M.S.',
    designation: 'Director – IT, Digital Portal & Cloud Systems',
    department: 'Digital Infrastructure & Database Cell',
    location: 'Bengaluru / Visakhapatnam',
    experience: '12+ Years Enterprise Cloud Architecture',
    phone: '+91 8247214979',
    email: 'kotaeducation@gmail.com',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    status: 'Confirmed',
    bio: 'Architect of the All-India Village-to-National Digital Member Registry, secure chat system, and card generator.'
  },
  {
    id: 'ADM-10',
    name: 'Sri B. Satyanarayana Murthy',
    designation: 'Director – Public Relations & Media Cell',
    department: 'Public Affairs & Communications',
    location: 'Visakhapatnam, Andhra Pradesh',
    experience: '15+ Years National Media & Press',
    phone: '+91 8247214979',
    email: 'kotaeducation@gmail.com',
    photoUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400&auto=format&fit=crop&q=80',
    status: 'Confirmed',
    bio: 'Manages national public releases, official newsletters, video publications, and public awareness campaigns.'
  }
];

export const KECT_NATIONAL_COMMITTEES = [
  'Agriculture & Rural Development',
  'Food Processing & Nutrition',
  'Garments, Handloom & Apparel',
  'Daily Consumables & Cottage Industry',
  'Dairy, Livestock & Animal Husbandry',
  'Pooja Products & Traditional Crafts',
  'Herbal, Ayurvedic & Natural Wellness',
  'Education & Skill Training',
  'Youth Employment & Placements',
  'Women Empowerment & SHGs',
  'Health, Medical & Telemedicine',
  'Child Welfare & Orphan Support',
  'Senior Citizens & Elder Care',
  'Legal Rights & Social Justice',
  'Environment, Water & Climate Action',
  'Disaster Relief & Rapid Action',
  'Micro-Livelihood & Credit Facilitation',
  'Digital Literacy & E-Governance',
  'Media, Culture & Publications',
  'National Coordination & Quality Audit'
];

export const KECT_COMMITTEE_DESIGNATIONS = [
  'National Chairman',
  'National Vice-Chairman',
  'National General Secretary',
  'National Joint Secretary',
  'National Organizing Secretary',
  'National Treasurer',
  'National Coordinator (North Zone)',
  'National Coordinator (South Zone)',
  'National Coordinator (East Zone)',
  'National Coordinator (West Zone)',
  'National Executive Member & Spokesperson'
];

export const KECT_7_COTTAGE_SECTORS = [
  {
    id: 1,
    name: 'Agro & Farm Products',
    courses: ['Organic Bio-Fertilizer Formulation', 'Post-Harvest Grain Storage', 'Mushroom Cultivation'],
    duration: '30 Days',
    certification: 'Certified Cottage Master'
  },
  {
    id: 2,
    name: 'Food Processing & Pickles/Bakery',
    courses: ['Traditional Pickles & Spices', 'Bakery & Confectionery', 'Fruit Pulp & Jam Canning'],
    duration: '45 Days',
    certification: 'Food Safety & Processing Certificate'
  },
  {
    id: 3,
    name: 'Garments, Tailoring & Handloom',
    courses: ['Industrial Machine Stitching', 'Apparel Pattern Making', 'Handloom & Zari Embroidery'],
    duration: '60 Days',
    certification: 'Master Tailoring Certificate'
  },
  {
    id: 4,
    name: 'Daily Consumables (Soaps, Detergents)',
    courses: ['Eco-friendly Soap Making', 'Detergent Powders & Liquid Wash', 'Floor & Surface Cleaners'],
    duration: '30 Days',
    certification: 'Cottage Chemicals Artisan'
  },
  {
    id: 5,
    name: 'Dairy Farming & Livestock Care',
    courses: ['Indigenous Desi Cow Care', 'Dairy Hygiene & Milk Testing', 'Organic Ghee & Paneer Processing'],
    duration: '30 Days',
    certification: 'Dairy Cooperative Manager'
  },
  {
    id: 6,
    name: 'Pooja Samagri & Traditional Crafts',
    courses: ['Natural Herbal Dhoop Sticks', 'Camphor & Cotton Wick Making', 'Brass & Wooden Deity Crafts'],
    duration: '21 Days',
    certification: 'Traditional Craftsperson Certificate'
  },
  {
    id: 7,
    name: 'Herbal, Ayurvedic & Natural Wellness',
    courses: ['Medicinal Plant Identification', 'Herbal Hair & Skin Oils', 'Ayurvedic Tooth Powder & Churnas'],
    duration: '45 Days',
    certification: 'Ayush Cottage Wellness Practitioner'
  }
];

export interface KectRegistrationEntry {
  refId: string;
  category: string;
  subSector?: string;
  name: string;
  fatherName: string;
  mobile: string;
  email: string;
  aadhaar: string;
  dob: string;
  gender: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  address: string;
  pincode: string;
  qualification: string;
  photoUrl: string;
  status: 'Under State Review' | 'National Scrutiny' | 'Approved' | 'Card Issued' | 'Rejected';
  level1Approved: boolean;
  level2Approved: boolean;
  level3Approved: boolean;
  appliedDate: string;
  validTill: string;
  remarks?: string;
}

export const INITIAL_KECT_REGISTRATIONS: KectRegistrationEntry[] = [
  {
    refId: 'KECT-APP-2026-8812',
    category: 'Skill Training',
    subSector: 'Garments, Tailoring & Handloom',
    name: 'G. Lakshmi Prasanna',
    fatherName: 'G. Appa Rao',
    mobile: 'XXXXXX2345',
    email: 'l***@kota.protected',
    aadhaar: 'XXXX-XXXX-4589',
    dob: '1996-04-12',
    gender: 'Female',
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    mandal: 'Anakapalli',
    village: 'Munagapaka',
    address: 'Main Road, Munagapaka',
    pincode: '531033',
    qualification: 'Intermediate',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    status: 'Card Issued',
    level1Approved: true,
    level2Approved: true,
    level3Approved: true,
    appliedDate: '2026-02-10',
    validTill: '2029-02-09',
    remarks: 'Approved for Skill Batch 14 - Garment Manufacturing'
  },
  {
    refId: 'KECT-APP-2026-7241',
    category: 'District Committee Member',
    subSector: 'Agriculture & Rural Development',
    name: 'K. Satish Kumar',
    fatherName: 'K. Rama Murthy',
    mobile: 'XXXXXX8990',
    email: 's***@kota.protected',
    aadhaar: 'XXXX-XXXX-6721',
    dob: '1988-08-25',
    gender: 'Male',
    state: 'Telangana',
    district: 'Warangal',
    mandal: 'Hanamkonda',
    village: 'Kazipet',
    address: 'Near Railway Station, Kazipet',
    pincode: '506003',
    qualification: 'Post Graduation (M.Sc)',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    status: 'Approved',
    level1Approved: true,
    level2Approved: true,
    level3Approved: true,
    appliedDate: '2026-02-14',
    validTill: '2028-02-13',
    remarks: 'Appointed District Coordinator for Warangal Agriculture Division'
  },
  {
    refId: 'KECT-APP-2026-9043',
    category: 'KECT Health & Welfare Card',
    name: 'M. Venkata Ramana',
    fatherName: 'M. Suryanarayana',
    mobile: 'XXXXXX4979',
    email: 'r***@kota.protected',
    aadhaar: 'XXXX-XXXX-1122',
    dob: '1984-11-03',
    gender: 'Male',
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    mandal: 'Visakhapatnam Rural',
    village: 'Arilova',
    address: 'Plot 45, Ambedkar Colony, Arilova',
    pincode: '530040',
    qualification: 'SSC',
    photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
    status: 'Card Issued',
    level1Approved: true,
    level2Approved: true,
    level3Approved: true,
    appliedDate: '2026-02-15',
    validTill: '2029-02-14',
    remarks: 'Priority Arogya Welfare Card issued with full hospital benefits'
  }
];

export interface KectChatMessage {
  id: string;
  sender: string;
  role: string;
  level: 'Main Admin' | 'National' | 'State' | 'District' | 'Mandal' | 'Village';
  channel: string;
  content: string;
  attachmentName?: string;
  timestamp: string;
  isOfficialCircular?: boolean;
}

export const INITIAL_KECT_CHAT_MESSAGES: KectChatMessage[] = [
  {
    id: 'MSG-001',
    sender: 'Sri Kota Narasimha Murthy',
    role: 'Managing Trustee & Founder',
    level: 'Main Admin',
    channel: 'National Executive',
    content: 'OFFICIAL NOTICE: All State Directors are instructed to expedite the 7-Sector Cottage Skill Training batch certifications for Q1 2026. Laminated ID Cards must be dispatched to district desks within 48 hours of approval.',
    isOfficialCircular: true,
    timestamp: 'Today, 09:30 AM'
  },
  {
    id: 'MSG-002',
    sender: 'CA S. Balasubrahmanyam',
    role: 'Treasurer & Chief Finance Officer',
    level: 'Main Admin',
    channel: 'National Executive',
    content: 'Financial audit for 12A/80G donor compliance has been completed for Andhra Pradesh and Telangana divisions. Seed grants for women cottage cooperatives have been credited.',
    timestamp: 'Today, 10:15 AM'
  },
  {
    id: 'MSG-003',
    sender: 'Sri P. Rama Krishna Raju',
    role: 'Andhra Pradesh State Coordinator',
    level: 'State',
    channel: 'State Coordinators Desk',
    content: 'Visakhapatnam rural camp completed with 380 new cottage enrollments in food processing & herbal manufacturing. Weekly attendance logs uploaded.',
    timestamp: 'Today, 11:00 AM'
  },
  {
    id: 'MSG-004',
    sender: 'Sri K. Venkata Ramana',
    role: 'District President (Visakhapatnam)',
    level: 'District',
    channel: 'District Action Group',
    content: 'Arilova center requires 50 extra sewing machines for the Garments & Tailoring workshop. Requesting clearance from central office.',
    timestamp: 'Today, 11:45 AM'
  }
];

export const KECT_AUDIT_LOG_INITIAL: string[] = [
  '2008-03-15 - Trust registered under Indian Trusts Act, 1882 in Visakhapatnam (Reg. No: 176/2008).',
  '2014-06-20 - Section 12A & 80G Statutory Exemptions formalized by Income Tax Department.',
  '2026-02-10 09:30:00 - Database Migration: KECT India isolated into dedicated autonomous system.',
  '2026-02-12 10:14:00 - Main Admin Sri Kota Narasimha Murthy authenticated Central Broadcast Session.',
  '2026-02-12 11:30:00 - Master Data Verification completed: 220 Committee Leaders, 12 Activity Projects, 3 Tiers verified.'
];

export interface KectGalleryPhoto {
  id: number;
  title: string;
  category: string;
  image: string;
  location: string;
  date: string;
  caption: string;
}

export interface KectGalleryVideo {
  id: number;
  title: string;
  duration: string;
  thumbnail: string;
  category: string;
  date: string;
  videoUrl: string;
  description: string;
}

export interface KectDocumentRecord {
  id: string;
  title: string;
  category: 'Statutory Registration' | 'Tax Exemption' | 'Audit & Compliance' | 'Circular / Gazette' | 'Uploaded Certificate';
  referenceNo: string;
  issuedBy: string;
  issueDate: string;
  summary: string;
  fileUrl?: string;
}

export const INITIAL_KECT_PHOTOS: KectGalleryPhoto[] = [
  {
    id: 1,
    title: 'Victoria Global School - Rural Campus Foundation',
    category: 'Education',
    image: '/assets/tiles/victoria_global_educational_society.jpg',
    location: 'Chittoor District, AP',
    date: 'Jan 2026',
    caption: 'Foundation stone laid for Gram Panchayat English-medium school for rural students.'
  },
  {
    id: 2,
    title: 'Siona Pharmacy Verified Medical Store',
    category: 'Healthcare',
    image: '/assets/tiles/siona_pharmacy.jpg',
    location: 'Visakhapatnam, AP',
    date: 'Dec 2025',
    caption: 'Community pharmacy welfare collaboration providing subsidized generic medicines.'
  },
  {
    id: 3,
    title: 'Skill Development Center Hands-On Workshop',
    category: 'Skills',
    image: '/assets/tiles/kota_education_and_charitable_trust.jpg',
    location: 'Srikakulam, AP',
    date: 'Nov 2025',
    caption: 'Technical and vocational training session in progress for rural youth across 7 cottage sectors.'
  },
  {
    id: 4,
    title: 'Senior Citizens Ashram & Welfare Community',
    category: 'Welfare',
    image: '/assets/aistudio/photo-4_b4656516.jpeg',
    location: 'Visakhapatnam Rural',
    date: 'Oct 2025',
    caption: 'Peaceful residential home providing free medical care, satvik meals, and loving shelter.'
  },
  {
    id: 5,
    title: 'Mini Departmental Store Livelihood Initiative',
    category: 'Livelihood',
    image: '/assets/aistudio/arian__2__2c1c8765.jpeg',
    location: 'East Godavari, AP',
    date: 'Sep 2025',
    caption: 'Grassroots retail unit enabling essential commodity supply at affordable prices for rural households.'
  },
  {
    id: 6,
    title: 'Local Cottage Production & Craft Workshop',
    category: 'Manufacturing',
    image: '/assets/aistudio/kota-5_79651f4c.jpeg',
    location: 'Guntur District, AP',
    date: 'Aug 2025',
    caption: 'Rural artisans trained by KECT operating sewing and production machinery in district hubs.'
  }
];

export const INITIAL_KECT_VIDEOS: KectGalleryVideo[] = [
  {
    id: 1,
    title: 'My Life Journey – Sri Kota Narasimha Murthy Documentary',
    duration: '18:45',
    thumbnail: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
    category: 'Documentary',
    date: '2026',
    videoUrl: '',
    description: 'The inspiring true story of Founder & Managing Trustee Sri Kota Narasimha Murthy and the inception of KECT.'
  },
  {
    id: 2,
    title: 'Rural Education Development Programme – Grassroots Mission',
    duration: '12:20',
    thumbnail: '/assets/tiles/victoria_global_educational_society.jpg',
    category: 'Education',
    date: '2026',
    videoUrl: '',
    description: 'Bringing English-medium primary schooling and digital smart classrooms to Gram Panchayats nationwide.'
  },
  {
    id: 3,
    title: 'Arogya Sanjeevani & Primary Healthcare Camps',
    duration: '09:15',
    thumbnail: '/assets/tiles/siona_pharmacy.jpg',
    category: 'Healthcare',
    date: '2025',
    videoUrl: '',
    description: 'Highlights from mobile medical vans, 4-bed rural clinics, and voluntary blood donation drives.'
  },
  {
    id: 4,
    title: '7-Sector Cottage Skill Training & Women SHG Clusters',
    duration: '14:30',
    thumbnail: '/assets/aistudio/kota-5_79651f4c.jpeg',
    category: 'Skills',
    date: '2025',
    videoUrl: '',
    description: 'Empowering unemployed rural youth and women self-help groups through hands-on vocational mastery.'
  }
];

export const INITIAL_KECT_DOCUMENTS: KectDocumentRecord[] = [
  {
    id: 'DOC-KECT-01',
    title: 'KECT Public Charitable Trust Registered Deed',
    category: 'Statutory Registration',
    referenceNo: 'Reg. No. 176/2008',
    issuedBy: 'Sub-Registrar Office, Visakhapatnam (Indian Trusts Act, 1882)',
    issueDate: '2008-03-15',
    summary: 'Founding statutory deed establishing KOTA EDUCATION AND CHARITABLE TRUST for nationwide education, healthcare, and poverty eradication.'
  },
  {
    id: 'DOC-KECT-02',
    title: 'Income Tax Section 12A Registration Certificate',
    category: 'Tax Exemption',
    referenceNo: '12A / CIT(E) / VSP / 176-2008',
    issuedBy: 'Commissioner of Income Tax (Exemptions), Govt. of India',
    issueDate: '2014-06-20',
    summary: 'Grants perpetual public charitable tax-exempt status to KECT trust corpus and project grants.'
  },
  {
    id: 'DOC-KECT-03',
    title: 'Income Tax Section 80G Donor Exemption Approval',
    category: 'Tax Exemption',
    referenceNo: '80G(5)(vi) / VSP / 2014',
    issuedBy: 'Income Tax Department, Ministry of Finance',
    issueDate: '2014-06-20',
    summary: 'Certifies 50% tax deduction eligibility for public, philanthropic, and institutional contributions to KECT INDIA.'
  },
  {
    id: 'DOC-KECT-04',
    title: 'NITI Aayog NGO DARPAN Unique Registration',
    category: 'Audit & Compliance',
    referenceNo: 'AP/2008/0023612',
    issuedBy: 'NITI Aayog, Government of India',
    issueDate: '2018-01-10',
    summary: 'National public accountability enrollment verifying key trustees, PAN compliance, and district activities.'
  },
  {
    id: 'DOC-KECT-05',
    title: 'MCA Form CSR-1 Registration Certificate',
    category: 'Audit & Compliance',
    referenceNo: 'CSR00023608',
    issuedBy: 'Ministry of Corporate Affairs, Govt. of India',
    issueDate: '2021-04-12',
    summary: 'Authorizes KECT INDIA to receive and execute Corporate Social Responsibility welfare projects across India.'
  },
  {
    id: 'DOC-KECT-06',
    title: 'KECT 20 National Committees & 3-Tier Welfare Card Charter',
    category: 'Circular / Gazette',
    referenceNo: 'KECT/CHQ/2026/001',
    issuedBy: 'Office of Managing Trustee, Arilova, Visakhapatnam',
    issueDate: '2026-01-05',
    summary: 'Official operational guidelines governing the 220 national seats, state-to-village tiers, and Arogya Welfare Cards.'
  }
];

import { INDIAN_STATES } from './indianStates';

export interface KectStateMandal {
  name: string;
  lgdCode: number;
  villagesCount: number;
  convenor: string;
  villages: string[];
}

export interface KectStateDistrict {
  name: string;
  lgdCode: number;
  headquarters: string;
  mandalsCount: number;
  coordinator: string;
  phone: string;
  mandals: KectStateMandal[];
}

export interface KectStateDirectoryEntry {
  name: string;
  code: string;
  lgdCode: number;
  type: 'State' | 'Union Territory';
  capital: string;
  coordinator: string;
  phone: string;
  email: string;
  districtsCount: number;
  mandalsCount: number;
  villagesCount: number;
  centersCount: number;
  membersCount: number;
  districts: KectStateDistrict[];
}

const STATE_CAPITALS: Record<string, { capital: string; coordinator: string; phone: string }> = {
  AP: { capital: 'Amaravati / Visakhapatnam HQ', coordinator: 'Sri P. Rama Krishna Raju', phone: '+91 8247214979' },
  AR: { capital: 'Itanagar', coordinator: 'Sri T. Dorjee Khandu', phone: '+91 8247214979' },
  AS: { capital: 'Dispur', coordinator: 'Sri H. K. Sarmah', phone: '+91 8247214979' },
  BR: { capital: 'Patna', coordinator: 'Sri R. N. Sinha', phone: '+91 8247214979' },
  CG: { capital: 'Raipur', coordinator: 'Sri D. S. Verma', phone: '+91 8247214979' },
  GA: { capital: 'Panaji', coordinator: 'Sri V. Naik', phone: '+91 8247214979' },
  GJ: { capital: 'Gandhinagar', coordinator: 'Sri M. B. Patel', phone: '+91 8247214979' },
  HR: { capital: 'Chandigarh', coordinator: 'Sri R. S. Hooda', phone: '+91 8247214979' },
  HP: { capital: 'Shimla', coordinator: 'Sri S. Thakur', phone: '+91 8247214979' },
  JH: { capital: 'Ranchi', coordinator: 'Sri B. Mahto', phone: '+91 8247214979' },
  KA: { capital: 'Bengaluru', coordinator: 'Sri H. R. Basavaraju', phone: '+91 8247214979' },
  KL: { capital: 'Thiruvananthapuram', coordinator: 'Dr. K. Nair', phone: '+91 8247214979' },
  MP: { capital: 'Bhopal', coordinator: 'Sri R. Chouhan', phone: '+91 8247214979' },
  MH: { capital: 'Mumbai', coordinator: 'Sri V. S. Patil', phone: '+91 8247214979' },
  MN: { capital: 'Imphal', coordinator: 'Smt. L. Devi', phone: '+91 8247214979' },
  ML: { capital: 'Shillong', coordinator: 'Sri P. Sangma', phone: '+91 8247214979' },
  MZ: { capital: 'Aizawl', coordinator: 'Sri Z. Sailo', phone: '+91 8247214979' },
  NL: { capital: 'Kohima', coordinator: 'Sri K. Ao', phone: '+91 8247214979' },
  OD: { capital: 'Bhubaneswar', coordinator: 'Sri B. K. Mohapatra', phone: '+91 8247214979' },
  PB: { capital: 'Chandigarh', coordinator: 'Sardar G. Gill', phone: '+91 8247214979' },
  RJ: { capital: 'Jaipur', coordinator: 'Sri R. Rathore', phone: '+91 8247214979' },
  SK: { capital: 'Gangtok', coordinator: 'Sri P. Lepcha', phone: '+91 8247214979' },
  TN: { capital: 'Chennai', coordinator: 'Dr. S. Subramanian', phone: '+91 8247214979' },
  TS: { capital: 'Hyderabad', coordinator: 'Sri M. Venkat Rao', phone: '+91 8247214979' },
  TR: { capital: 'Agartala', coordinator: 'Sri S. Debbarma', phone: '+91 8247214979' },
  UP: { capital: 'Lucknow', coordinator: 'Sri A. K. Shukla', phone: '+91 8247214979' },
  UK: { capital: 'Dehradun', coordinator: 'Sri H. Rawat', phone: '+91 8247214979' },
  WB: { capital: 'Kolkata', coordinator: 'Sri A. Chatterjee', phone: '+91 8247214979' },
  AN: { capital: 'Port Blair', coordinator: 'Sri M. Krishnan', phone: '+91 8247214979' },
  CH: { capital: 'Chandigarh', coordinator: 'Sri V. Sharma', phone: '+91 8247214979' },
  DN: { capital: 'Daman', coordinator: 'Sri K. Solanki', phone: '+91 8247214979' },
  DL: { capital: 'New Delhi', coordinator: 'Adv. S. K. Bansal', phone: '+91 8247214979' },
  JK: { capital: 'Srinagar / Jammu', coordinator: 'Sri F. Lone', phone: '+91 8247214979' },
  LA: { capital: 'Leh', coordinator: 'Sri T. Namgyal', phone: '+91 8247214979' },
  LD: { capital: 'Kavaratti', coordinator: 'Sri M. Koya', phone: '+91 8247214979' },
  PY: { capital: 'Puducherry', coordinator: 'Sri N. Murugan', phone: '+91 8247214979' }
};

export function buildAllIndiaKectDirectory(): KectStateDirectoryEntry[] {
  return INDIAN_STATES.map((st, idx) => {
    const meta = STATE_CAPITALS[st.code] || {
      capital: st.name,
      coordinator: `State Coordinator (${st.code})`,
      phone: '+91 8247214979'
    };

    const distSet = new Set<string>();
    const districts: KectStateDistrict[] = [];

    st.parliamentaryConstituencies.forEach((pc, pcIdx) => {
      pc.districts.forEach((dName, dIdx) => {
        if (distSet.has(dName)) return;
        distSet.add(dName);

        const mandalNames = pc.talukas && pc.talukas.length > 0 ? pc.talukas : [dName];
        const mandals: KectStateMandal[] = mandalNames.map((mName, mIdx) => ({
          name: mName,
          lgdCode: 1000 + idx * 100 + pcIdx * 10 + mIdx,
          villagesCount: 14 + ((mIdx + idx) % 25),
          convenor: `Mandal Convenor – ${mName}`,
          villages: [
            `${mName} Center Ward`,
            `${mName} Gram Panchayat 1`,
            `${mName} Gram Panchayat 2`,
            `${mName} Welfare Cluster`
          ]
        }));

        districts.push({
          name: dName,
          lgdCode: 100 + idx * 20 + dIdx + pcIdx,
          headquarters: dName,
          mandalsCount: mandals.length,
          coordinator: `District President – ${dName}`,
          phone: meta.phone,
          mandals
        });
      });
    });

    const totalMandals = districts.reduce((acc, d) => acc + d.mandalsCount, 0);

    return {
      name: st.name,
      code: st.code,
      lgdCode: idx + 1,
      type: st.type === 'ut' ? 'Union Territory' : 'State',
      capital: meta.capital,
      coordinator: meta.coordinator,
      phone: meta.phone,
      email: `${st.code.toLowerCase()}.wing@kectindia.org`,
      districtsCount: districts.length,
      mandalsCount: totalMandals,
      villagesCount: totalMandals * 18,
      centersCount: 12 + districts.length * 4,
      membersCount: 4500 + districts.length * 1850,
      districts
    };
  });
}

export const KECT_STORAGE_KEYS = {
  REGISTRATIONS: 'KECT_CIRCLE_ISOLATED_REGISTRATIONS_V1',
  PROJECTS: 'KECT_CIRCLE_ISOLATED_PROJECTS_V1',
  CHAT: 'KECT_CIRCLE_ISOLATED_CHAT_V1',
  AUDIT: 'KECT_CIRCLE_ISOLATED_AUDIT_V1',
  ENQUIRIES: 'KECT_CIRCLE_ISOLATED_ENQUIRIES_V1',
  GALLERY_PHOTOS: 'KECT_CIRCLE_ISOLATED_PHOTOS_V1',
  GALLERY_VIDEOS: 'KECT_CIRCLE_ISOLATED_VIDEOS_V1',
  DOCUMENTS: 'KECT_CIRCLE_ISOLATED_DOCUMENTS_V1'
};
