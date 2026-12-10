import {
  CompanyTile,
  SubCompanyConfig,
  ApprovedPartner,
  PartnerApplication,
  PartnerAgreement,
  MiniStoreApplication,
  ManpowerApplication,
  ManpowerVacancy
} from '../types';

export const KOTA_GROUP_DIRECT_LINK = '';
export const KECT_DIRECT_LINK = '';

export const INITIAL_TILES: CompanyTile[] = [
  {
    id: 'kota_education_and_charitable_trust',
    name: 'KOTA EDUCATION AND CHARITABLE TRUST',
    subtitle: 'Connecting Hearts, Building Futures Globally',
    image: '/assets/tiles/kota_education_and_charitable_trust.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_education_and_charitable_trust',
    targetUrl: '',
    isDirectApp: true,
    isActive: true,
    order: 1
  },
  {
    id: 'arian_trade_agency',
    name: 'ARIAN TRADE AGENCY',
    subtitle: 'Mini Departmental Stores Project Management',
    image: '/assets/aistudio/arian_836a0715.jpeg',
    actionType: 'subportal',
    subPortalId: 'arian_trade_agency',
    isActive: true,
    order: 2
  },
  {
    id: 'siona_pharmacy',
    name: 'SIONA PHARMACY',
    subtitle: 'Medical Stores Project Management & Health Wellness',
    image: '/assets/tiles/siona_pharmacy.jpg',
    actionType: 'subportal',
    subPortalId: 'siona_pharmacy',
    isActive: true,
    order: 3
  },
  {
    id: 'kota_technology',
    name: 'KOTA TECHNOLOGIES',
    subtitle: 'Innovative IT, Cloud & Digital Solutions for a Connected World',
    image: '/assets/tiles/kota_technology.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_technology',
    isActive: true,
    order: 4
  },
  {
    id: 'kota_import_and_export',
    name: 'KOTA IMPORT & EXPORT',
    subtitle: 'Connecting Markets, Delivering the World · Skill Development Goods',
    image: '/assets/tiles/kota_import_and_export.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_import_and_export',
    isActive: true,
    order: 5
  },
  {
    id: 'kota_fashion_design',
    name: 'KOTA FASHION DESIGNING',
    subtitle: 'Turning Creativity into Careers · Self-Employment & Tailoring Units',
    image: '/assets/aistudio/fashion_1542059d.jpeg',
    actionType: 'subportal',
    subPortalId: 'kota_fashion_design',
    isActive: true,
    order: 6
  },
  {
    id: 'kota_gems_and_jewellery',
    name: 'KOTA GEMS AND JEWELLERY',
    subtitle: 'Timeless Beauty & Lasting Value · Gold, Silver, Diamond & Bridal',
    image: '/assets/tiles/kota_gems_and_jewellery.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_gems_and_jewellery',
    isActive: true,
    order: 7
  },
  {
    id: 'kota_leather_and_footwear',
    name: 'KOTA LEATHER AND FOOTWEAR',
    subtitle: 'Step into Quality, Carry Your Style · Leather Craft & Shoe Making',
    image: '/assets/tiles/kota_leather_and_footwear.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_leather_and_footwear',
    isActive: true,
    order: 8
  },
  {
    id: 'kota_food_court',
    name: 'KOTA FOOD COURT',
    subtitle: 'Good Food, Great Vibes, Together · Multi-Cuisine Hospitality',
    image: '/assets/tiles/kota_food_court.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_food_court',
    isActive: true,
    order: 9
  },
  {
    id: 'kota_movie_creations',
    name: 'KOTA MOVIE CREATIONS',
    subtitle: 'Dreams · Stories · On Screen · Film Production & Tickets',
    image: '/assets/tiles/kota_movie_creations.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_movie_creations',
    isActive: true,
    order: 10
  },
  {
    id: 'indians_power',
    name: 'INDIANS POWER',
    subtitle: 'News · Analysis · Nation · Stronger Voices, A Brighter India',
    image: '/assets/tiles/indians_power.jpg',
    actionType: 'subportal',
    subPortalId: 'indians_power',
    isActive: true,
    order: 11
  },
  {
    id: 'brick_industries',
    name: 'KOTA BRICK INDUSTRIES',
    subtitle: 'Brick Manufacturing, Concrete & Fly Ash Plants · Founded 1978',
    image: '/assets/aistudio/brick-1__2__0d493900.jpeg',
    actionType: 'subportal',
    subPortalId: 'brick_industries',
    isActive: true,
    order: 12
  },
  {
    id: 'kota_travel_agency',
    name: 'KOTA TRAVEL AGENCY',
    subtitle: 'Explore. Discover. Journey. · Domestic & International Tourism',
    image: '/assets/tiles/kota_travel_agency.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_travel_agency',
    isActive: true,
    order: 13
  },
  {
    id: 'kota_courier_service',
    name: 'KOTA COURIER SERVICE',
    subtitle: 'Delivering Your World. On Time. Every Time. · Parcel & Logistics',
    image: '/assets/tiles/kota_courier_service.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_courier_service',
    isActive: true,
    order: 14
  },
  {
    id: 'kota_manpower_and_security',
    name: 'KOTA MANPOWER AND SECURITY SERVICES',
    subtitle: 'Your Safety | Our Priority · Corporate Security & Workforce Solutions',
    image: '/assets/tiles/kota_manpower_and_security.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_manpower_and_security',
    isActive: true,
    order: 15
  },
  {
    id: 'kota_construction_and_infra',
    name: 'KOTA CONSTRUCTION AND DEVELOPMENT INFRA',
    subtitle: 'Civil Engineering, Highway, Residential & Commercial Infra Projects',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-02_at_5.30.27_PM_d0bca227.jpeg',
    actionType: 'subportal',
    subPortalId: 'kota_construction_and_infra',
    isActive: true,
    order: 16
  },
  {
    id: 'victoria_global_educational_society',
    name: 'VICTORIA GLOBAL EDUCATIONAL SOCIETY',
    subtitle: 'Empowering Minds, Building a Brighter Tomorrow · Free Student Support',
    image: '/assets/tiles/victoria_global_educational_society.jpg',
    actionType: 'subportal',
    subPortalId: 'victoria_global_educational_society',
    isActive: true,
    order: 17
  },
  {
    id: 'kota_institute_of_health_and_medical_sciences',
    name: 'KOTA INSTITUTE OF HEALTH & MEDICAL RESEARCH',
    subtitle: 'Dedicated to Excellence in Healthcare & Education · Hospitals & Research',
    image: '/assets/tiles/kota_institute_of_health_and_medical_sciences.jpg',
    actionType: 'subportal',
    subPortalId: 'kota_institute_of_health_and_medical_sciences',
    isActive: true,
    order: 18
  },
  {
    id: 'kota_manufacturing_units',
    name: 'KOTA MANUFACTURING UNITS',
    subtitle: 'Precision. Quality. Innovation. · Production Units, Consumer Goods & Self-Employment',
    image: '/assets/aistudio/kota-7_1259023a.jpeg',
    actionType: 'subportal',
    subPortalId: 'kota_manufacturing_units',
    isActive: true,
    order: 19
  },
  {
    id: 'nava_nidhi_multipurpose_ltd',
    name: 'NAVA NIDHI MULTIPURPOSE LIMITED (NBFC)',
    subtitle: 'Finance for Growth, Dreams & Prosperity · Empowering Dreams',
    image: '/assets/tiles/nava_nidhi_multipurpose_ltd.jpg',
    actionType: 'subportal',
    subPortalId: 'nava_nidhi_multipurpose_ltd',
    isActive: true,
    order: 20
  }
];

export const SUB_COMPANIES_DATA: Record<string, SubCompanyConfig> = {
  arian_trade_agency: {
    id: 'arian_trade_agency',
    name: 'ARIAN TRADE AGENCY',
    shortName: 'Arian Trade',
    categoryTag: 'Mini Departmental Stores Project',
    themeColor: {
      primary: '#1e40af',
      secondary: '#0284c7',
      gradient: 'from-blue-900 to-indigo-800',
      badge: 'bg-blue-50 text-blue-700 border-blue-200',
      border: 'border-blue-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    logoImage: '/assets/aistudio/arian__2__2c1c8765.jpeg',
    heroBackgroundImage: '/assets/aistudio/arian_836a0715.jpeg',
    projectBackground: `Kota Group has undertaken a contract from Kota Education and Charitable Trust for the management and operation of Mini Departmental Stores. Arian Trade Agency has entered into a sub-contract agreement with Kota Group for implementing and managing this Mini Departmental Stores Project.

Kota Education and Charitable Trust has taken this Mini Departmental Stores Project as one of its prestigious initiatives to create self-employment opportunities for unemployed individuals.

Arian Trade Agency is committed to implementing this project with sincerity, dedication, transparency, and responsibility, in accordance with the vision, objectives, and social welfare mission of the Trust.

The main objective is to provide self-employment opportunities to unemployed individuals by enabling them to establish and operate Mini Departmental Stores.`,
    objectives: [
      'Empowering unemployed youth and rural entrepreneurs with turnkey Mini Departmental Store businesses.',
      'Providing full supply-chain support, inventory management, point-of-sale software, and branding assistance.',
      'Delivering daily household goods, groceries, farm essentials, and FMCG products at fair, regulated prices.',
      'Establishing partner networks at State, Parliamentary Constituency, Assembly, and Taluka/Mandal levels.'
    ]
  },

  siona_pharmacy: {
    id: 'siona_pharmacy',
    name: 'SIONA PHARMACY',
    shortName: 'Siona Pharmacy',
    categoryTag: 'Medical Stores Project',
    themeColor: {
      primary: '#0f766e',
      secondary: '#059669',
      gradient: 'from-teal-900 to-emerald-800',
      badge: 'bg-teal-50 text-teal-700 border-teal-200',
      border: 'border-teal-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group & KECT',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: 'Kota Education and Charitable Trust Founder, Sri Kota Narasimha Murthy, has been continuously working towards the welfare of economically disadvantaged people, unemployed youth, and rural communities across India.'
    },
    aboutText: 'SIONA PHARMACY is an initiative of Kota Education and Charitable Trust, established with the vision of creating self-employment opportunities for qualified unemployed pharmacy professionals and making quality medicines available to ordinary people at affordable prices.',
    contact: {
      officeAddress: 'Siona Pharmacy Corporate Directorate, Kota Group Administrative Complex, India',
      mobileNumber: '+91 9849201948',
      whatsappNumber: '+91 9849201948',
      emailAddress: 'siona.pharmacy@kotagroup.in',
      googleMapsLocation: 'https://maps.google.com',
      officePhotograph: '/assets/aistudio/siona_image_b5bdcbf1.jpeg'
    },
    projectBackground: `Kota Group has undertaken a contract from Kota Education and Charitable Trust for the management and operation of Medical Stores. Siona Pharmacy has entered into a sub-contract agreement with Kota Group for implementing and managing this Medical Stores Project.

Kota Education and Charitable Trust has taken this Medical Stores Project as one of its prestigious initiatives to create self-employment opportunities for unemployed individuals.

Siona Pharmacy is committed to implementing this project with sincerity, dedication, transparency, and responsibility, in accordance with the vision, objectives, and social welfare mission of the Trust.

The primary objective is to create self-employment opportunities by enabling eligible individuals to participate in the operation and management of Medical Stores.`,
    objectives: [
      'Establishing accessible community pharmacies and generic medicine distribution counters.',
      'Training and supporting pharmacists and youth in ethical pharmacy management and supply compliance.',
      'Delivering affordable, life-saving medicines and OTC health care products to underserved rural and urban areas.',
      'Building transparent healthcare logistics and partner networks across Indian constituencies.'
    ]
  },

  kota_technology: {
    id: 'kota_technology',
    name: 'KOTA TECHNOLOGIES',
    shortName: 'Kota Tech',
    categoryTag: 'Next-Generation Technology Solutions',
    themeColor: {
      primary: '#2563eb',
      secondary: '#6366f1',
      gradient: 'from-slate-900 via-indigo-950 to-blue-900',
      badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      border: 'border-indigo-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Chairman, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Technologies is the premier digital innovation and engineering wing of Kota Group. We empower businesses, institutions, and community networks with modern cloud architecture, enterprise applications, automation tools, and mobile ecosystems designed to drive large-scale socio-economic empowerment.`,
    objectives: [
      'Building robust web and mobile applications for Kota Group and partner enterprises.',
      'Providing cloud software infrastructure, real-time database management, and secure APIs.',
      'Facilitating digital skills development and tech-oriented entrepreneurship programs.',
      'Powering nationwide administrative, partner registry, and tracking portals with high availability.'
    ]
  },

  kota_import_and_export: {
    id: 'kota_import_and_export',
    name: 'KOTA IMPORT & EXPORT',
    shortName: 'Kota Trade',
    categoryTag: 'International Trade & Skill Products Export',
    themeColor: {
      primary: '#0369a1',
      secondary: '#0284c7',
      gradient: 'from-slate-900 to-sky-950',
      badge: 'bg-sky-50 text-sky-700 border-sky-200',
      border: 'border-sky-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Education and Charitable Trust (KECT) has undertaken a prestigious Import and Export project. The Trust requires various goods and materials to be imported for its activities. It also aims to export products manufactured at the Trust's Skill Development Training Centres.

Kota Import and Export has taken the sub-contract from Kota Education and Charitable Trust to carry out these import and export activities.

This is an important project initiated by the Trust with the primary objective of creating self-employment opportunities for unemployed people and supporting their economic development.

Kota Import and Export is committed to implementing this project with sincerity, dedication, transparency and responsibility, in accordance with the vision and objectives of the Trust.`,
    objectives: [
      'Importing necessary raw materials, machinery, and equipment for trust skill centres.',
      'Exporting high-quality garments, leather craft, handicrafts, and agro products made by trainees to global markets.',
      'Establishing international trade partnerships, cargo logistics, and container shipping channels.',
      'Ensuring maximum financial returns and sustainable livelihood for skill training centre artisans.'
    ]
  },

  kota_fashion_design: {
    id: 'kota_fashion_design',
    name: 'KOTA FASHION DESIGNING',
    shortName: 'Kota Fashion Designing',
    categoryTag: 'Self-Employment Initiative · Kota Education and Charitable Trust',
    logoImage: '/assets/aistudio/kota10_78e25dbd.jpeg',
    heroBackgroundImage: '/assets/aistudio/fashion_1542059d.jpeg',
    themeColor: {
      primary: '#be185d',
      secondary: '#db2777',
      gradient: 'from-slate-950 via-rose-950 to-pink-950',
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      border: 'border-rose-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group & KECT',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: 'Kota Education and Charitable Trust Founder, Sri Kota Narasimha Murthy, initiated this vision with the objective of supporting unemployed people and economically disadvantaged families.'
    },
    aboutText: 'This project is an initiative of Kota Education and Charitable Trust, designed to create self-employment opportunities for unemployed people who have completed fashion designing training but are unable to establish their own businesses due to financial difficulties and other obstacles.',
    contact: {
      officeAddress: 'Kota Group Corporate Headquarters, KECT Administrative Complex, India',
      mobileNumber: '+91 9849201948',
      whatsappNumber: '+91 9849201948',
      emailAddress: 'fashion.selfemployment@kotagroup.in',
      googleMapsLocation: 'https://maps.google.com',
      officePhotograph: '/assets/aistudio/fashion_1542059d.jpeg'
    },
    projectBackground: `TURN YOUR FASHION DESIGNING SKILLS INTO YOUR OWN BUSINESS!
An Opportunity for Trained Unemployed Fashion Designers – Apply Now!

Have you completed fashion designing training but are unable to establish your own business because of financial difficulties, lack of resources, or other obstacles?

Kota Education and Charitable Trust invites applications from trained and qualified unemployed fashion designers who wish to establish their own self-employment opportunities.

Our objective is to support eligible candidates in starting their own fashion designing businesses and becoming financially independent.

APPLY NOW – START YOUR SELF-EMPLOYMENT JOURNEY!`,
    objectives: [
      'Support for establishing individual fashion designing units.',
      'Guidance for starting tailoring and boutique businesses.',
      'Guidance on purchasing sewing machines and equipment.',
      'Support for garment designing and stitching activities.',
      'Opportunities for embroidery and decorative clothing work.',
      'Guidance for business development.',
      'Opportunities to connect with customers and markets.',
      'Promotion of women and youth entrepreneurship.',
      'Support for developing independent income opportunities.'
    ]
  },

  kota_gems_and_jewellery: {
    id: 'kota_gems_and_jewellery',
    name: 'KOTA GEMS AND JEWELLERY',
    shortName: 'Kota Jewellery',
    categoryTag: 'Precious Jewels & Self-Employment Opportunities',
    themeColor: {
      primary: '#b45309',
      secondary: '#d97706',
      gradient: 'from-amber-950 via-stone-900 to-amber-900',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      border: 'border-amber-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Group has undertaken this project as one of its prestigious business initiatives to create self-employment opportunities for unemployed individuals.

Kota Gems and Jewellery has entered into a contractual agreement with Kota Group for implementing and managing the Gems and Jewellery business project.

This initiative aims to create employment and self-employment opportunities by encouraging eligible individuals to participate in the Gems and Jewellery business.

Kota Gems and Jewellery is committed to implementing this project with sincerity, dedication, transparency, and responsibility, in accordance with the vision, objectives, and social welfare mission of Kota Group.

The primary objective is to empower unemployed individuals by providing business opportunities, developing entrepreneurial skills, and creating sustainable sources of income.`,
    objectives: [
      'Curating certified gold, 925 sterling silver, certified diamond, and bridal gemstone collections.',
      'Enabling local business partners and entrepreneurs to operate retail display outlets with low capital risk.',
      'Offering gemstone identification, jewellery craftsmanship, and sales management training.',
      'Providing transparent hallmarking and certified quality assurance across all product lines.'
    ]
  },

  kota_leather_and_footwear: {
    id: 'kota_leather_and_footwear',
    name: 'KOTA LEATHER AND FOOTWEAR',
    shortName: 'Kota Leather',
    categoryTag: 'Leather Goods & Footwear Manufacturing',
    themeColor: {
      primary: '#78350f',
      secondary: '#92400e',
      gradient: 'from-stone-900 via-amber-950 to-stone-900',
      badge: 'bg-amber-50 text-amber-800 border-amber-300',
      border: 'border-amber-300'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Education and Charitable Trust has undertaken this project to promote the development and self-employment of unemployed individuals.

Kota Group has undertaken the contract from Kota Education and Charitable Trust for implementing this project. Kota Leather and Footwear has entered into a sub-contract agreement with Kota Group for managing and implementing the Leather and Footwear business activities.

The Trust has taken this initiative as one of its prestigious projects to create self-employment opportunities for unemployed individuals through leather product manufacturing, footwear production, sales, and distribution.

Kota Leather and Footwear is committed to implementing this project with sincerity, dedication, transparency, and responsibility, in accordance with the vision, objectives, and social welfare mission of Kota Education and Charitable Trust.

The primary objective is to empower unemployed individuals by providing opportunities to learn skills, participate in production activities, establish businesses, and become economically independent.`,
    objectives: [
      'Manufacturing genuine leather bags, belts, wallets, travel gear, and accessories.',
      'Producing comfortable, durable formal shoes, casual footwear, sandals, and school shoes.',
      'Operating state-of-the-art training centres in pattern cutting, leather stitching, and quality finishing.',
      'Distributing products through authorized franchise partners across districts and constituencies.'
    ]
  },

  kota_food_court: {
    id: 'kota_food_court',
    name: 'KOTA FOOD COURT',
    shortName: 'Kota Food Court',
    categoryTag: 'Hospitality & Culinary Self-Employment',
    themeColor: {
      primary: '#c2410c',
      secondary: '#ea580c',
      gradient: 'from-amber-950 via-orange-950 to-red-950',
      badge: 'bg-orange-50 text-orange-700 border-orange-200',
      border: 'border-orange-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Education and Charitable Trust has undertaken this project to promote the development and self-employment of unemployed individuals.

Kota Group has undertaken the contract from Kota Education and Charitable Trust for implementing this project. Kota Food Court has entered into a sub-contract agreement with Kota Group for managing and implementing the Food Court business activities.

The Trust has taken this initiative as one of its prestigious projects to create self-employment opportunities for unemployed individuals through food courts, food preparation, catering, food services, and related business activities.

Kota Food Court is committed to implementing this project with sincerity, dedication, transparency, and responsibility, in accordance with the vision, objectives, and social welfare mission of Kota Education and Charitable Trust.

The primary objective is to empower unemployed individuals by providing opportunities to establish and operate food courts, develop food business skills, and become economically independent.`,
    objectives: [
      'Developing hygienic, modern food courts serving diverse multi-cuisine culinary delights.',
      'Training chefs, caterers, and service staff in food safety, hygiene (FSSAI standards), and management.',
      'Providing micro-franchise stall opportunities for local food entrepreneurs and women self-help groups.',
      'Serving wholesome South Indian, North Indian, fresh juices, and bakery specialties at affordable rates.'
    ]
  },

  kota_movie_creations: {
    id: 'kota_movie_creations',
    name: 'KOTA MOVIE CREATIONS',
    shortName: 'Kota Movies',
    categoryTag: 'Cinema, Film Production & Distribution',
    themeColor: {
      primary: '#9333ea',
      secondary: '#c026d3',
      gradient: 'from-slate-950 via-purple-950 to-slate-900',
      badge: 'bg-purple-50 text-purple-700 border-purple-200',
      border: 'border-purple-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Executive Producer, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Movie Creations is the cinematic production and media enterprise of Kota Group. We produce inspiring feature films, documentaries, cultural epics, and social awareness cinema that celebrate human resilience, community values, and artistic brilliance while generating creative opportunities for talented artists and technicians.`,
    objectives: [
      'Producing meaningful cinematic stories with high artistic and technical production values.',
      'Managing transparent movie ticket booking information and theatre show schedules.',
      'Showcasing trailers, behind-the-scenes documentaries, and cast highlights.',
      'Nurturing upcoming actors, directors, writers, and technical crew from grassroots talent.'
    ]
  },

  indians_power: {
    id: 'indians_power',
    name: 'INDIANS POWER',
    shortName: 'Indians Power',
    categoryTag: 'National News, Media & Citizen Journalism',
    themeColor: {
      primary: '#dc2626',
      secondary: '#ef4444',
      gradient: 'from-slate-950 via-red-950 to-slate-900',
      badge: 'bg-red-50 text-red-700 border-red-200',
      border: 'border-red-200'
    },
    logoImage: '/assets/tiles/indians_power.jpg',
    heroBackgroundImage: '/assets/tiles/indians_power.jpg',
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Editor-in-Chief, Kota Group & KECT',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: 'Kota Education and Charitable Trust Founder, Sri Kota Narasimha Murthy, envisioned Indians Power to give independent voice and career opportunities to rural youth and citizen journalists.'
    },
    aboutText: 'Indians Power is the dedicated media and national awareness initiative under Kota Group and Kota Education and Charitable Trust (KECT). It serves as an independent platform delivering verified news, analytical journalism, youth empowerment programs, and grassroots development coverage.',
    contact: {
      officeAddress: 'Indians Power Media Directorate, Kota Group National Complex, India',
      mobileNumber: '+91 82472 14979',
      whatsappNumber: '+91 82472 14979',
      emailAddress: 'kotagroup2017@gmail.com',
      googleMapsLocation: 'https://maps.google.com'
    },
    projectBackground: `Indians Power is an initiative established by Kota Education and Charitable Trust to bring transparent news, socio-economic analysis, and citizen journalism to every Mandal and Constituency in India.

The objective is to train local youth as accredited community correspondents, news anchors, and digital content creators, providing sustainable self-employment while keeping citizens informed of government schemes, rural development, and Trust welfare programs.`,
    objectives: [
      'Delivering unbiased, objective news and socio-economic ground reports from rural and urban India.',
      'Training and appointing State, Parliamentary, and Assembly Level Citizen Journalists and Media Correspondents.',
      'Highlighting government welfare schemes, agricultural innovations, and youth self-employment initiatives.',
      'Broadcasting digital coverage and developmental programs across 28 States and 8 Union Territories.'
    ]
  },

  brick_industries: {
    id: 'brick_industries',
    name: 'KOTA BRICK INDUSTRIES',
    shortName: 'Kota Bricks',
    categoryTag: 'Building Materials & Industrial Manufacturing',
    themeColor: {
      primary: '#991b1b',
      secondary: '#b91c1c',
      gradient: 'from-stone-900 via-red-950 to-stone-950',
      badge: 'bg-red-50 text-red-700 border-red-200',
      border: 'border-red-200'
    },
    logoImage: '/assets/aistudio/brick-1__2__0d493900.jpeg',
    heroBackgroundImage: '/assets/aistudio/brick-1__2__0d493900.jpeg',
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Education and Charitable Trust has undertaken this project as an important initiative to create self-employment opportunities for unemployed people and support their economic development.

Kota Group has taken the project contract from Kota Education and Charitable Trust, and Kota Brick Industries has taken the sub-contract from Kota Group.

This is one of the Trust's prestigious self-employment initiatives. Kota Brick Industries is committed to implementing the project with sincerity, dedication, transparency and responsibility, in accordance with the vision and objectives of the Trust.`,
    objectives: [
      'Operating eco-friendly fly ash, concrete block, and red clay kiln production units.',
      'Providing technical machinery operation and quality control training for youth.',
      'Supplying high-strength building bricks for rural housing, commercial, and government projects.',
      'Establishing partner distribution yards at Parliamentary Constituency and Taluka levels.'
    ]
  },

  kota_travel_agency: {
    id: 'kota_travel_agency',
    name: 'KOTA TRAVEL AGENCY',
    shortName: 'Kota Travel',
    categoryTag: 'Domestic & International Tourism Services',
    themeColor: {
      primary: '#0284c7',
      secondary: '#0369a1',
      gradient: 'from-slate-900 via-cyan-950 to-blue-950',
      badge: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      border: 'border-cyan-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Education and Charitable Trust has undertaken this project as an important initiative to create self-employment opportunities for unemployed people and support their economic development.

Kota Group has taken the project contract from Kota Education and Charitable Trust, and Kota Travel Agency has taken the sub-contract from Kota Group.

This is one of the Trust's prestigious self-employment initiatives. Kota Travel Agency is committed to implementing the project with sincerity, dedication, transparency and responsibility, in accordance with the vision and objectives of the Trust.`,
    objectives: [
      'Curating affordable domestic pilgrimage, cultural, and educational tour packages across India.',
      'Facilitating international travel planning, group tours, and visa/passport documentation support.',
      'Providing taxi, tourist cab, luxury bus, and fleet rental operations.',
      'Empowering local booking agents, tour guides, and travel coordinators with steady income.'
    ]
  },

  kota_courier_service: {
    id: 'kota_courier_service',
    name: 'KOTA COURIER SERVICE',
    shortName: 'Kota Courier',
    categoryTag: 'Logistics, Express Delivery & Tracking',
    themeColor: {
      primary: '#1d4ed8',
      secondary: '#2563eb',
      gradient: 'from-slate-900 via-blue-950 to-slate-950',
      badge: 'bg-blue-50 text-blue-700 border-blue-200',
      border: 'border-blue-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Education and Charitable Trust has undertaken this project as an important initiative to create self-employment opportunities for unemployed people and support their economic development.

Kota Group has taken the project contract from Kota Education and Charitable Trust, and Kota Courier Service has taken the sub-contract from Kota Group.

This is one of the Trust's prestigious self-employment initiatives. Kota Courier Service is committed to implementing the project with sincerity, dedication, transparency and responsibility, in accordance with the vision and objectives of the Trust.`,
    objectives: [
      'Offering fast, safe document and parcel delivery across urban and rural pin codes.',
      'Enabling live parcel tracking with verified transit milestones and automated SMS/WhatsApp alerts.',
      'Setting up branch offices, parcel collection points, and delivery franchise hubs.',
      'Creating delivery rider, branch manager, and cargo handler jobs for local job seekers.'
    ]
  },

  kota_manpower_and_security: {
    id: 'kota_manpower_and_security',
    name: 'KOTA MANPOWER AND SECURITY SERVICES',
    shortName: 'Kota Security',
    categoryTag: 'Workforce Solutions & Facility Management',
    themeColor: {
      primary: '#1e3a8a',
      secondary: '#1e40af',
      gradient: 'from-slate-950 via-slate-900 to-blue-950',
      badge: 'bg-blue-50 text-blue-800 border-blue-300',
      border: 'border-blue-300'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    heroBackgroundImage: '/assets/aistudio/man_powar_cfbaf194.jpeg',
    projectBackground: `Kota Education and Charitable Trust has undertaken this project as an important initiative to create self-employment opportunities for unemployed people and support their economic development.

Kota Group has taken the project contract from Kota Education and Charitable Trust, and Kota Manpower and Security Services has taken the sub-contract from Kota Group.

This is one of the Trust's prestigious self-employment initiatives. Kota Manpower and Security Services is committed to implementing the project with sincerity, dedication, transparency and responsibility, in accordance with the vision and objectives of the Trust.`,
    objectives: [
      'Deploying trained, disciplined security guards, supervisors, and access control personnel.',
      'Supplying skilled office assistants, data entry operators, housekeeping, and facility management staff.',
      'Connecting job seekers with verified employers and transparent wage systems.',
      'Conducting rigorous physical fitness, professional conduct, safety, and compliance training.'
    ]
  },

  kota_construction_and_infra: {
    id: 'kota_construction_and_infra',
    name: 'KOTA CONSTRUCTION AND DEVELOPMENT INFRA',
    shortName: 'Kota Infra',
    categoryTag: 'Civil Engineering & Infrastructure Projects',
    themeColor: {
      primary: '#ea580c',
      secondary: '#c2410c',
      gradient: 'from-stone-900 via-zinc-900 to-amber-950',
      badge: 'bg-amber-50 text-amber-800 border-amber-300',
      border: 'border-amber-300'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    logoImage: '/assets/aistudio/logo__constraction_81dd36b5.jpeg',
    heroBackgroundImage: '/assets/aistudio/WhatsApp_Image_2026-11-02_at_5.30.27_PM_d0bca227.jpeg',
    projectBackground: `Kota Education and Charitable Trust has undertaken this project as an important initiative to create self-employment opportunities for unemployed people and support their economic development.

Kota Group has taken the project contract from Kota Education and Charitable Trust, and Kota Construction and Development Infra has taken the sub-contract from Kota Group.

This is one of the Trust's prestigious self-employment initiatives. Kota Construction and Development Infra is committed to implementing the project with sincerity, dedication, transparency and responsibility, in accordance with the vision and objectives of the Trust.`,
    objectives: [
      'Constructing residential, commercial, hospital, school, and community infrastructure.',
      'Developing roads, water distribution systems, bridges, and civic development projects.',
      'Training masons, electricians, plumbers, equipment operators, and project supervisors.',
      'Ensuring strict structural safety, eco-friendly green building practices, and timely completion.'
    ]
  },

  victoria_global_educational_society: {
    id: 'victoria_global_educational_society',
    name: 'VICTORIA GLOBAL EDUCATIONAL SOCIETY',
    shortName: 'Victoria Global Education',
    categoryTag: 'Education For All & Student Assistance Initiatives',
    themeColor: {
      primary: '#0369a1',
      secondary: '#0284c7',
      gradient: 'from-sky-950 via-blue-900 to-indigo-950',
      badge: 'bg-sky-50 text-sky-700 border-sky-200',
      border: 'border-sky-200'
    },
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Patron, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Education and Charitable Trust has undertaken an important Education Project to support poor and economically disadvantaged students by providing educational opportunities and supporting their academic development.

Kota Group has taken the project contract from Kota Education and Charitable Trust, and Victoria Global Educational Society has taken the sub-contract from Kota Group.

This is one of the Trust's prestigious initiatives. Victoria Global Educational Society is committed to implementing this project with sincerity, dedication, transparency and responsibility, in accordance with the vision and objectives of the Trust.

The project aims to support underprivileged students in accessing education and creating better opportunities for their future. It will also encourage suitable employment and self-employment opportunities through educational and related activities.`,
    objectives: [
      'Providing direct scholarships, textbooks, uniforms, and learning materials to underprivileged students.',
      'Operating free computer literacy centres, digital classrooms, and career guidance workshops.',
      'Supporting rural schools with educational infrastructure, libraries, and clean water facilities.',
      'Channeling partner registrations to identify deserving students in every Parliamentary Constituency.'
    ]
  },

  kota_institute_of_health_and_medical_sciences: {
    id: 'kota_institute_of_health_and_medical_sciences',
    name: 'KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY',
    shortName: 'Kota Health & Medical',
    categoryTag: 'Hospital Care, Healthcare Research & Community Camps',
    themeColor: {
      primary: '#0d9488',
      secondary: '#0f766e',
      gradient: 'from-slate-950 via-teal-950 to-emerald-950',
      badge: 'bg-teal-50 text-teal-700 border-teal-200',
      border: 'border-teal-200'
    },
    logoImage: '/assets/aistudio/kota-8_0066320f.jpeg',
    heroBackgroundImage: '/assets/aistudio/kota-8_0066320f.jpeg',
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: ''
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Kota Education and Charitable Trust has undertaken an important Hospital Project to improve healthcare services and provide medical facilities to people in need.

Kota Group has taken the project contract from Kota Education and Charitable Trust, and Kota Institute of Health and Medical Research Society has taken the sub-contract from Kota Group.

This is one of the Trust's prestigious projects. The Society is committed to implementing this project with sincerity, dedication, transparency and responsibility, in accordance with the vision and objectives of the Trust.

The project also aims to create suitable employment and self-employment opportunities for unemployed people through healthcare services, hospital administration, medical support services and related activities.`,
    objectives: [
      'Operating multi-specialty OPD, IPD, diagnostic laboratory, and emergency medical services.',
      'Conducting free rural health check-up camps, diabetes screening, and eye care programs.',
      'Employing and training hospital administrative staff, nursing assistants, and pharmacy helpers.',
      'Publishing community health studies and preventive medicine awareness reports.'
    ]
  },

  nava_nidhi_multipurpose_ltd: {
    id: 'nava_nidhi_multipurpose_ltd',
    name: 'NAVA NIDHI MULTIPURPOSE LIMITED (NBFC)',
    shortName: 'Nava Nidhi NBFC',
    categoryTag: 'Financial Inclusion, Women Entrepreneurship & MSME Support',
    themeColor: {
      primary: '#1e3a8a',
      secondary: '#047857',
      gradient: 'from-slate-900 via-blue-950 to-emerald-950',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      border: 'border-emerald-200'
    },
    founder: {
      name: 'Navamma P.S.',
      title: 'Chairman, Nava Nidhi Multipurpose Limited & Noble Resources Foundation',
      photoUrl: '/assets/tiles/nava_nidhi_multipurpose_ltd.jpg',
      bioContent: `Navamma P.S. is an esteemed educationist, social service leader and visionary entrepreneur. She serves as Chairman of Noble Resources Foundation and Chairman of Nava Nidhi Multipurpose Limited. As the former Principal of Cambridge English School, Navamma P.S. gained extensive experience in school administration, academic standards, student development, educational leadership, and creating positive learning environments. She believes education and community learning are essential tools for improving individual and community development, particularly for women and young people.

Through Noble Resources Foundation, her social impact vision focuses on six vital pillars:
1. Education Support
2. Women Welfare and Empowerment
3. Health and Wellbeing
4. Community Development
5. Livelihood and Skill Development
6. Support for the Underprivileged

Foundation Motto – Six Core Values:
• Educate • Empower • Support • Develop • Care • Inspire

Her leadership philosophy: "True leadership is about creating a path for others to rise alongside you."`
    },
    aboutText: '',
    contact: {
      officeAddress: '',
      mobileNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      googleMapsLocation: '',
      officePhotograph: ''
    },
    projectBackground: `Nava Nidhi Multipurpose Limited is an entrepreneurial financial institution dedicated to financial inclusion, women entrepreneurship, small business support, responsible financial opportunities, and transparent governance.

We connect education, entrepreneurship, social responsibility, and responsible economic opportunities to foster sustainable progress across grassroots communities in India.`,
    objectives: [
      'Empowering women micro-entrepreneurs and self-help groups with financial literacy and business tools.',
      'Supporting small business development and artisanal units with credit enablement and working capital.',
      'Upholding strict regulatory standards, RBI fair practice codes, and transparent corporate governance.',
      'Fostering grassroots financial inclusion through constituency-level partner networks.'
    ]
  },

  kota_manufacturing_units: {
    id: 'kota_manufacturing_units',
    name: 'KOTA MANUFACTURING UNITS',
    shortName: 'Kota Manufacturing',
    categoryTag: 'Local Manufacturing, Skill Development & Consumer Production Units',
    themeColor: {
      primary: '#1e3a8a',
      secondary: '#0284c7',
      gradient: 'from-slate-950 via-blue-950 to-slate-900',
      badge: 'bg-blue-50 text-blue-700 border-blue-200',
      border: 'border-blue-200'
    },
    logoImage: '/assets/aistudio/kota-5_79651f4c.jpeg',
    heroBackgroundImage: '/assets/aistudio/kota-7_1259023a.jpeg',
    founder: {
      name: 'Kota Narasimha Murthy',
      title: 'Founder & Visionary Leader, Kota Group',
      photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
      bioContent: 'Sri Kota Narasimha Murthy is the Founder and Visionary Leader behind Kota Group India and Kota Education and Charitable Trust (KECT).'
    },
    aboutText: '',
    contact: {
      officeAddress: 'Central Manufacturing Division, KOTA GROUP INDIA Complex, Andhra Pradesh, India',
      mobileNumber: '9154448205',
      whatsappNumber: '9154448205',
      emailAddress: 'manufacturing@kotagroupindia.com',
      googleMapsLocation: '',
      officePhotograph: '/assets/aistudio/kota-7_1259023a.jpeg'
    },
    projectBackground: `Across India, many economically disadvantaged families are struggling to meet their daily essential needs because the prices of essential commodities continue to increase while the incomes of ordinary families often remain insufficient.

Kota Education and Charitable Trust has been promoting self-employment initiatives, including the establishment of Mini Departmental Stores, with the objective of making essential goods more accessible to ordinary families.

However, when these stores purchase products exclusively from large corporate wholesalers, smaller traders and local businesses may receive fewer opportunities to participate in the supply chain. This also limits our ability to directly support affordable pricing through local manufacturing.

Recognising this challenge, the founder of Kota Education and Charitable Trust, Sri Kota Narasimha Murthy, decided to create opportunities for unemployed people through skill development training and manufacturing units.

Under his guidance, eligible individuals who successfully complete appropriate skill development training can be considered for opportunities to establish and operate manufacturing centres.

For implementing this initiative, KOTA MANUFACTURING has been established as a dedicated manufacturing programme.

The objective is to manufacture essential consumer products through suitable production centres, create self-employment opportunities, strengthen local manufacturing, and explore ways to supply quality products at affordable prices to economically disadvantaged families.

We request everyone to extend their valuable guidance, cooperation, and support to develop this initiative.

Let us work together to strengthen local manufacturing and create sustainable self-employment opportunities.`,
    objectives: [
      'Establishing district and block-level manufacturing centres across India.',
      'Manufacturing essential consumer commodities for poor and working-class families.',
      'Supplying affordable, high-quality products directly to Kota Mini Departmental Stores.',
      'Providing skill development training and self-employment to unemployed citizens.',
      'Eliminating middlemen and reducing commodity costs through direct production.'
    ]
  }
};

export const INITIAL_APPROVED_PARTNERS: ApprovedPartner[] = [
  {
    id: 'p-1',
    partnerId: 'KOTA-ATA-2026-0101',
    companyId: 'arian_trade_agency',
    companyName: 'ARIAN TRADE AGENCY',
    fullName: 'Ramesh Kumar Gowda',
    designation: 'State-Level Partner',
    category: 'state',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    parliamentaryConstituency: 'Bangalore South',
    assemblyConstituency: 'Basavanagudi',
    taluka: 'Bangalore South',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face',
    contactMobile: '+91 98450 12345',
    contactEmail: 'ramesh.gowda@example.com',
    approvedDate: '2026-10-15'
  },
  {
    id: 'p-2',
    partnerId: 'KOTA-SIONA-2026-0204',
    companyId: 'siona_pharmacy',
    companyName: 'SIONA PHARMACY',
    fullName: 'Dr. Priya V. Sharma',
    designation: 'Parliamentary Constituency Partner',
    category: 'parliamentary',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    parliamentaryConstituency: 'Bangalore Central',
    assemblyConstituency: 'C. V. Raman Nagar',
    taluka: 'Bangalore East',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop&crop=face',
    contactMobile: '+91 99801 88765',
    contactEmail: 'priya.sharma@example.com',
    approvedDate: '2026-10-18'
  },
  {
    id: 'p-3',
    partnerId: 'KOTA-FASH-2026-0312',
    companyId: 'kota_fashion_design',
    companyName: 'KOTA FASHION DESIGNING',
    fullName: 'Sunita Devi Rathore',
    designation: 'Assembly Constituency Partner',
    category: 'assembly',
    state: 'Rajasthan',
    district: 'Kota',
    parliamentaryConstituency: 'Kota',
    assemblyConstituency: 'Kota South',
    taluka: 'Ladpura',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&h=300&fit=crop&crop=face',
    contactMobile: '+91 94140 55678',
    contactEmail: 'sunita.rathore@example.com',
    approvedDate: '2026-10-22'
  },
  {
    id: 'p-4',
    partnerId: 'KOTA-NAVA-2026-0490',
    companyId: 'nava_nidhi_multipurpose_ltd',
    companyName: 'NAVA NIDHI MULTIPURPOSE LIMITED (NBFC)',
    fullName: 'K. S. Narayana Swamy',
    designation: 'State-Level Partner',
    category: 'state',
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    parliamentaryConstituency: 'Visakhapatnam',
    assemblyConstituency: 'Bheemili',
    taluka: 'Visakhapatnam Rural',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&crop=face',
    contactMobile: '+91 98852 44321',
    contactEmail: 'narayana.swamy@example.com',
    approvedDate: '2026-10-25'
  }
];

export const INITIAL_APPLICATIONS: PartnerApplication[] = [
  {
    id: 'app-1',
    refNo: 'APP-ATA-2026-0042',
    companyId: 'arian_trade_agency',
    companyName: 'ARIAN TRADE AGENCY',
    category: 'parliamentary',
    categoryLabel: 'Parliamentary Constituency-Level Partner',
    applicantName: 'Anil Suresh Hegde',
    guardianName: 'Suresh Hegde',
    mobile: '9845211234',
    whatsapp: '9845211234',
    email: 'anil.hegde@example.com',
    state: 'Karnataka',
    district: 'Mysuru',
    parliamentaryConstituency: 'Mysore',
    assemblyConstituency: 'Chamundeshwari',
    taluka: 'Mysuru',
    fullAddress: '#42, 2nd Main, Kuvempunagar, Mysuru, Karnataka - 570023',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face',
    documentName: 'Aadhaar_Voter_ID.pdf',
    status: 'pending',
    appliedAt: '2026-10-30T10:15:00Z',
    reviewNotes: 'Verified KYC documents and local premises availability.'
  },
  {
    id: 'app-2',
    refNo: 'APP-COURIER-2026-0089',
    companyId: 'kota_courier_service',
    companyName: 'KOTA COURIER SERVICE',
    category: 'assembly',
    categoryLabel: 'Assembly Constituency-Level Partner',
    applicantName: 'Deepak Varma',
    guardianName: 'Rajendra Varma',
    mobile: '9741299887',
    whatsapp: '9741299887',
    email: 'deepak.varma@example.com',
    state: 'Telangana',
    district: 'Hyderabad',
    parliamentaryConstituency: 'Secunderabad',
    assemblyConstituency: 'Sanathnagar',
    taluka: 'Secunderabad',
    fullAddress: 'Plot 18, Ameerpet Commercial Hub, Hyderabad - 500016',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&h=300&fit=crop&crop=face',
    documentName: 'Trade_License_PAN.pdf',
    status: 'pending',
    appliedAt: '2026-10-31T08:30:00Z',
    reviewNotes: 'Has commercial space and fleet connection.'
  }
];

export const INITIAL_AGREEMENTS: PartnerAgreement[] = [
  {
    id: 'agr-1',
    agreementNo: 'AGR-ATA-2026-0101',
    partnerId: 'KOTA-ATA-2026-0101',
    applicationId: 'app-pre-1',
    companyId: 'arian_trade_agency',
    companyName: 'ARIAN TRADE AGENCY',
    partnerName: 'Ramesh Kumar Gowda',
    category: 'state',
    categoryLabel: 'State-Level Partner',
    geographicalArea: 'State of Karnataka (All Constituencies)',
    generatedDate: '2026-10-15',
    status: 'Completed',
    templateContent: 'OFFICIAL PARTNER AGREEMENT\nBetween ARIAN TRADE AGENCY (Sub-Contractor to KOTA GROUP) and RAMESH KUMAR GOWDA...',
    applicantMobile: '9845012345',
    applicantWhatsapp: '9845012345',
    applicantEmail: 'ramesh.gowda@example.com'
  }
];

export const DEFAULT_AGREEMENT_TEMPLATES: Record<string, string> = {
  state: `PARTNER COOPERATION & SUB-CONTRACT IMPLEMENTATION AGREEMENT
(State-Level Partner Category)

This Agreement is made and entered into on this day between:
PARTY OF THE FIRST PART:
{COMPANY_NAME}
(Representing Kota Group & Kota Education and Charitable Trust Self-Employment Initiatives)

AND

PARTY OF THE SECOND PART:
{APPLICANT_NAME} (Partner ID: {PARTNER_ID})
Son/Daughter/Spouse of: {GUARDIAN_NAME}
Residential Address: {FULL_ADDRESS}
Contact Mobile: {MOBILE} | WhatsApp: {WHATSAPP} | Email: {EMAIL}

ASSIGNED GEOGRAPHICAL JURISDICTION:
Category: State-Level Partner
Jurisdiction: {STATE_NAME} (State-Wide Coordination)

1. PURPOSE & PRESTIGIOUS SOCIAL MANDATE:
The First Party has undertaken the contractual operations under Kota Group and Kota Education and Charitable Trust to empower unemployed youth, foster self-employment, and build transparent grassroots enterprises. The Second Party has been duly approved to act as the authorized State-Level Partner for implementing the project activities across the assigned State.

2. ROLES & RESPONSIBILITIES:
- Oversee, coordinate, and facilitate constituency-level partners, training centres, retail distribution, and operational standards in accordance with official group policies.
- Maintain utmost sincerity, dedication, transparency, and accountability adhering to the social welfare vision of Kota Education and Charitable Trust.
- Coordinate with district administrations, local authorities, and central management.

3. TENURE & ETHICAL CODE:
This agreement is valid for a period of 3 (three) years from the date of execution and may be renewed based on operational compliance and mutual review. The Second Party shall not indulge in unauthorized commercial promises or violate statutory laws.

IN WITNESS WHEREOF, the parties hereto have executed this Agreement on the date herein written.

Digitally Verified & Approved by:
MAIN ADMIN, KOTA GROUP INDIA
Authorized Signatory`,

  parliamentary: `PARTNER COOPERATION & SUB-CONTRACT IMPLEMENTATION AGREEMENT
(Parliamentary Constituency-Level Partner Category)

This Agreement is made between {COMPANY_NAME} and {APPLICANT_NAME} (Partner ID: {PARTNER_ID}).
Jurisdiction: Parliamentary Constituency: {PARLIAMENTARY_CONSTITUENCY}, {STATE_NAME}.
Role: Coordinate and manage all project operations, sub-centres, and local partner stores across the Parliamentary Constituency in line with the Trust vision and Kota Group standards.`,

  assembly: `PARTNER COOPERATION & SUB-CONTRACT IMPLEMENTATION AGREEMENT
(Assembly Constituency-Level Partner Category)

This Agreement is made between {COMPANY_NAME} and {APPLICANT_NAME} (Partner ID: {PARTNER_ID}).
Jurisdiction: Assembly Constituency: {ASSEMBLY_CONSTITUENCY}, District: {DISTRICT}, {STATE_NAME}.
Role: Directly supervise retail, training, production, and service units in the Assembly Constituency, ensuring honest and transparent service delivery to beneficiaries.`,

  taluka: `PARTNER COOPERATION & SUB-CONTRACT IMPLEMENTATION AGREEMENT
(Taluka / Mandal-Level Partner Category)

This Agreement is made between {COMPANY_NAME} and {APPLICANT_NAME} (Partner ID: {PARTNER_ID}).
Jurisdiction: Taluka / Mandal: {TALUKA}, District: {DISTRICT}, {STATE_NAME}.
Role: Field execution, local customer coordination, stock supply assistance, and direct beneficiary empowerment at the grassroots taluka level.`
};

export const INITIAL_LAND_APPLICATIONS = [
  {
    id: 'land-app-001',
    refNo: 'KGI-LAND-2026-7821',
    proposalType: 'sale' as const,
    applicantName: 'Rameshwar Rao Patnam',
    guardianName: 'Venkataiah Patnam',
    mobile: '+91 98480 23411',
    whatsapp: '+91 98480 23411',
    email: 'rameshwar.patnam@gmail.com',
    residentialAddress: 'H.No 3-45, Main Road, Damaragidda, Shabad Mandal, Rangareddy Dist, Telangana - 501506',
    state: 'Telangana',
    district: 'Rangareddy',
    mandal: 'Shabad',
    village: 'Damaragidda',
    surveyNumber: '142/A, 143/1',
    landArea: '8.5 Acres',
    landType: 'Agricultural (Convertible to Commercial / Infra)',
    roadAccess: '60-feet Double Lane BT Road Frontage',
    hasWaterSource: 'Borewell (Running 2.5 inches yield)',
    hasElectricity: 'Yes - 3-Phase Agricultural Transformer',
    clearTitleConfirmation: true,
    expectedPricePerAcre: '₹65,00,000',
    totalExpectedPrice: '₹5,52,50,000',
    otherTermsNotes: 'Clear ancestral title with updated digital passbooks and nil encumbrance.',
    documentsUploaded: ['Pattadar Passbook (Digital)', '1-B Record of Rights', 'Encumbrance Certificate (30 Years Nil)', 'Village Map Survey Sketch'],
    status: 'valuation_completed' as const,
    inspectionNotes: 'Physical verification completed by regional team on Oct 14. Excellent frontage, zero litigation.',
    appliedAt: '2026-10-12',
    languageUsed: 'Telugu'
  },
  {
    id: 'land-app-002',
    refNo: 'KGI-LAND-2026-8942',
    proposalType: 'joint_venture' as const,
    applicantName: 'M. Krishnappa & Sons',
    guardianName: 'Late Muniswamappa',
    mobile: '+91 94481 77239',
    whatsapp: '+91 94481 77239',
    email: 'krishnappa.bidalur@yahoo.com',
    residentialAddress: 'Sri Lakshmi Nilaya, Near Old Temple, Bidalur Village, Devanahalli Taluk, Bengaluru Rural, Karnataka - 562110',
    state: 'Karnataka',
    district: 'Bengaluru Rural',
    mandal: 'Devanahalli',
    village: 'Bidalur',
    surveyNumber: '88/2, 89/1B',
    landArea: '14.25 Acres',
    landType: 'Commercial / Logistics & Residential Township',
    roadAccess: '100-feet State Highway Frontage (200 meters breadth)',
    hasWaterSource: '2 Deep Borewells with Yield',
    hasElectricity: 'High Tension Power Line Nearby',
    clearTitleConfirmation: true,
    jvRatioTerms: '50:50 Joint Venture Sharing Ratio with standard security deposit',
    totalExpectedPrice: 'JV Partnership Sharing Basis',
    otherTermsNotes: 'Single family owned, all legal heirs have given registered general consent.',
    documentsUploaded: ['RTC / Pahani Records', 'Mutation Extract', 'Title Deed', 'Zonal Land Use Certificate'],
    status: 'inspection_scheduled' as const,
    inspectionNotes: 'Inspection scheduled for next week with urban infrastructure planners.',
    appliedAt: '2026-10-18',
    languageUsed: 'Kannada'
  },
  {
    id: 'land-app-003',
    refNo: 'KGI-LAND-2026-9104',
    proposalType: 'sale' as const,
    applicantName: 'Devendra Singh Chauhan',
    guardianName: 'Bhopal Singh Chauhan',
    mobile: '+91 94140 12890',
    whatsapp: '+91 94140 12890',
    email: 'devendrasingh.kota@gmail.com',
    residentialAddress: 'Plot 12, Subhash Marg, Ranpur Road, Ladpura, Kota, Rajasthan - 324005',
    state: 'Rajasthan',
    district: 'Kota',
    mandal: 'Ladpura',
    village: 'Ranpur Industrial Extension',
    surveyNumber: '312/1, 312/2',
    landArea: '6.0 Acres',
    landType: 'Commercial / Institutional & Educational Hub',
    roadAccess: '80-feet Master Plan Main Arterial Road',
    hasWaterSource: 'Municipal Supply Line + Tube Well',
    hasElectricity: 'Yes - Commercial Industrial Connection Feasible',
    clearTitleConfirmation: true,
    expectedPricePerAcre: '₹85,00,000',
    totalExpectedPrice: '₹5,10,00,000',
    otherTermsNotes: 'Ideal for Kota Education and Charitable Trust educational campus or logistics warehousing.',
    documentsUploaded: ['Jamabandi (Record of Rights)', 'Registry Deed', 'Khasra Map', 'No-Objection Certificate'],
    status: 'verified' as const,
    inspectionNotes: 'Initial document check verified. Awaiting direct Head Office price concurrence.',
    appliedAt: '2026-10-24',
    languageUsed: 'Hindi'
  }
];

export const INITIAL_LAND_MISCONDUCT_REPORTS = [
  {
    id: 'misconduct-001',
    refNo: 'VIG-KGI-2026-0041',
    farmerName: 'Somaiah K.',
    mobile: '+91 98765 43210',
    state: 'Telangana',
    district: 'Medak',
    surveyNumber: '214/B',
    committeeMemberName: 'Field Surveyor Coordinator (Medak Division)',
    incidentDetails: 'Demanded an informal personal upfront cash payment of ₹15,000 before taking site coordinates, claiming he can recommend a 15% lower price to Head Office if commission is not settled.',
    status: 'investigating' as const,
    actionTaken: 'Committee member suspended from field surveys pending vigilance inquiry. Farmer contacted directly by Head Office.',
    submittedAt: '2026-10-21'
  }
];

export const INITIAL_MINI_STORE_APPLICATIONS: MiniStoreApplication[] = [
  {
    id: 'mds-app-001',
    refNo: 'KOTA-MDS-2026-7842',
    companyId: 'arian_trade_agency',
    companyName: 'ARIAN TRADE AGENCY',
    applicantName: 'Rameshwar Reddy K.',
    guardianName: 'Venkat Reddy K.',
    dateOfBirth: '1992-06-15',
    mobileNumber: '+91 98480 32111',
    whatsappNumber: '+91 98480 32111',
    emailAddress: 'rameshwar.reddy@gmail.com',
    state: 'Telangana',
    district: 'Warangal',
    mandalBlock: 'Narsampet',
    villageTown: 'Chennaraopet',
    residentialAddress: 'H.No 4-82, Main Bazar Road, Chennaraopet, Narsampet Mandal, Warangal District - 506332',
    educationalQualification: 'Graduate (B.Com)',
    currentOccupation: 'Unemployed Youth / Rural Self-Employment Aspirant',
    preferredStoreLocation: 'Chennaraopet Main Market Center Junction (Shop premises available: 350 sq.ft)',
    investmentCapacity: '₹2,50,000 - ₹5,00,000',
    photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
    photoName: 'applicant_photo_rameshwar.jpg',
    addressProofName: 'Aadhaar_Card_Proof.pdf',
    additionalDocsName: 'Shop_Rental_Agreement_Copy.pdf',
    status: 'Approved',
    adminNotes: 'Excellent location on main junction. Verified commercial shop premises. Approved for Phase 1 Store Allocation.',
    contactedAt: '2026-11-01',
    appliedAt: '2026-10-28'
  },
  {
    id: 'mds-app-002',
    refNo: 'KOTA-MDS-2026-9134',
    companyId: 'arian_trade_agency',
    companyName: 'ARIAN TRADE AGENCY',
    applicantName: 'Savita Devi Patil',
    guardianName: 'Anand Patil',
    dateOfBirth: '1989-11-20',
    mobileNumber: '+91 94481 77652',
    whatsappNumber: '+91 94481 77652',
    emailAddress: 'savitapatil.hubli@yahoo.com',
    state: 'Karnataka',
    district: 'Dharwad',
    mandalBlock: 'Hubballi',
    villageTown: 'Gokul Road Extension',
    residentialAddress: 'House No. 112, 3rd Cross, Vidyanagar, Gokul Road, Hubballi - 580030',
    educationalQualification: 'Higher Secondary (12th Pass)',
    currentOccupation: 'Women Self-Help Group (SHG) Leader',
    preferredStoreLocation: 'Gokul Road Bus Stand Commercial Complex, Hubballi (Ground Floor, 400 sq.ft)',
    investmentCapacity: '₹1,50,000 - ₹2,50,000',
    photoName: 'savita_devi_photo.jpg',
    addressProofName: 'Aadhaar_Voter_ID.pdf',
    additionalDocsName: 'SHG_Affiliation_Certificate.pdf',
    status: 'Contacted',
    adminNotes: 'Field team contacted via phone. Scheduled store layout inspection on Thursday.',
    contactedAt: '2026-11-03',
    appliedAt: '2026-11-02'
  },
  {
    id: 'mds-app-003',
    refNo: 'KOTA-MDS-2026-5419',
    companyId: 'arian_trade_agency',
    companyName: 'ARIAN TRADE AGENCY',
    applicantName: 'Manoj Kumar Sharma',
    guardianName: 'Radheshyam Sharma',
    dateOfBirth: '1995-04-08',
    mobileNumber: '+91 99283 45671',
    whatsappNumber: '+91 99283 45671',
    emailAddress: 'manojsharma.retail@outlook.com',
    state: 'Rajasthan',
    district: 'Kota',
    mandalBlock: 'Ladpura',
    villageTown: 'Kunhari Extension',
    residentialAddress: 'Ward 14, Landmark City Road, Kunhari, Kota, Rajasthan - 324008',
    educationalQualification: 'Post Graduate (MBA Retail & Marketing)',
    currentOccupation: 'Retail Sales Executive seeking Entrepreneurship',
    preferredStoreLocation: 'Landmark City Hostel Zone, Kunhari, Kota (High footfall student & residential zone, 500 sq.ft)',
    investmentCapacity: '₹5,00,000 - ₹10,00,000',
    photoName: 'manoj_photo.jpg',
    addressProofName: 'Aadhaar_Electricity_Bill.pdf',
    additionalDocsName: 'Bank_Statement_NOC.pdf',
    status: 'Pending',
    adminNotes: 'New application received. High investment capacity and retail experience.',
    appliedAt: '2026-11-04'
  }
];

export const INITIAL_MANPOWER_APPLICATIONS: ManpowerApplication[] = [
  {
    id: 'manpower-app-001',
    applicationId: 'KOTA-JOB-2026-1048',
    fullName: 'Srinivasulu Nayak',
    mobileNumber: '+91 98492 88231',
    whatsappNumber: '+91 98492 88231',
    emailAddress: 'srinivas.security@gmail.com',
    age: '29',
    gender: 'Male',
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    mandalTaluk: 'Gajuwaka',
    villageCity: 'Auto Nagar',
    educationalQualification: 'Intermediate / 12th Pass',
    jobCategory: 'Security Guards',
    technicalSkills: 'Armed & Unarmed Guarding, CCTV Monitoring, Fire Safety Drill Level-1',
    workExperience: '4 Years as Senior Industrial Security Guard at Port Area',
    preferredJobLocation: 'Visakhapatnam Industrial Zone or Vijayawada',
    expectedSalary: '₹18,000 - ₹22,000 / Month',
    photoName: 'srinivas_photo.jpg',
    resumeName: 'Srinivasulu_Security_CV.pdf',
    status: 'Shortlisted',
    adminNotes: 'Verified ex-service armed training certificate. Matched with Vizag Port Industrial Security Vacancy.',
    matchedVacancyId: 'vac-001',
    appliedAt: '2026-10-29'
  },
  {
    id: 'manpower-app-002',
    applicationId: 'KOTA-JOB-2026-2189',
    fullName: 'Ananya Deshmukh',
    mobileNumber: '+91 97654 32180',
    whatsappNumber: '+91 97654 32180',
    emailAddress: 'ananya.deshmukh@outlook.com',
    age: '24',
    gender: 'Female',
    state: 'Maharashtra',
    district: 'Pune',
    mandalTaluk: 'Haveli',
    villageCity: 'Kothrud, Pune',
    educationalQualification: 'Postgraduate (MBA Human Resources & Operations)',
    jobCategory: 'Degree and Postgraduate Qualified Candidates',
    technicalSkills: 'HRMS, Payroll Compliance, Talent Acquisition, MS Office Suite, English & Marathi',
    workExperience: '1.5 Years as HR Executive in Logistics Agency',
    preferredJobLocation: 'Pune City, Hinjawadi IT Park or Mumbai',
    expectedSalary: '₹30,000 - ₹38,000 / Month',
    resumeName: 'Ananya_Deshmukh_MBA_Resume.pdf',
    status: 'Interview Scheduled',
    interviewDate: '2026-11-08 at 11:00 AM',
    interviewVenue: 'Pune Regional Corporate Office, Hinjawadi Phase 1',
    adminNotes: 'Excellent communication. Interview scheduled for Corporate HR Coordinator position.',
    matchedVacancyId: 'vac-002',
    appliedAt: '2026-11-01'
  },
  {
    id: 'manpower-app-003',
    applicationId: 'KOTA-JOB-2026-3402',
    fullName: 'Mahesh Kumar Verma',
    mobileNumber: '+91 94142 66311',
    whatsappNumber: '+91 94142 66311',
    emailAddress: 'mahesh.electrician@yahoo.com',
    age: '27',
    gender: 'Male',
    state: 'Rajasthan',
    district: 'Kota',
    mandalTaluk: 'Ladpura',
    villageCity: 'DCM Road, Kota',
    educationalQualification: 'ITI (Electrician Trade - 2 Years)',
    jobCategory: 'Electricians',
    technicalSkills: '3-Phase Industrial Wiring, Substation Maintenance, Inverter & Solar Installation',
    workExperience: '5 Years with EPC Contractors',
    preferredJobLocation: 'Kota, Jaipur or Delhi-NCR',
    expectedSalary: '₹22,000 - ₹28,000 / Month',
    photoName: 'mahesh_verma.jpg',
    resumeName: 'Mahesh_ITI_Electrical_Certificate.pdf',
    status: 'New Application',
    adminNotes: 'ITI certificate verified. Ready for deployment in industrial infrastructure project.',
    appliedAt: '2026-11-03'
  }
];

export const INITIAL_MANPOWER_VACANCIES: ManpowerVacancy[] = [
  {
    id: 'vac-001',
    companyName: 'Apex Coastal Security & Infrastructure Pvt Ltd',
    companyAddress: 'Plot 45, Harbour View Road, Port Area, Visakhapatnam, AP - 530035',
    industry: 'Industrial Security & Facility Protection',
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    jobPosition: 'Security Guard & Shift Supervisor',
    jobCategory: 'Security Guards',
    numberOfVacancies: 25,
    requiredQualification: '10th / 12th Pass with Physical Fitness',
    requiredExperience: '0 - 3 Years (Ex-servicemen / Freshers eligible)',
    salaryRange: '₹17,500 - ₹22,000 / Month + ESI + PF',
    jobDescription: 'Monitoring gates, visitor registration, regular patrol, perimeter security, and emergency safety support at commercial shipping terminal.',
    contactDetails: 'hr@apexcoastalsecurity.in | +91 891 255 4910',
    applicationDeadline: '2026-11-25',
    postedDate: '2026-10-25',
    isActive: true
  },
  {
    id: 'vac-002',
    companyName: 'TransGlobal Supply Chain & Logistics Ltd',
    companyAddress: 'Tower B, Tech Park, Hinjawadi Phase 2, Pune, MH - 411057',
    industry: 'Supply Chain, Retail & Logistics',
    state: 'Maharashtra',
    district: 'Pune',
    jobPosition: 'HR & Administrative Operations Executive',
    jobCategory: 'Degree and Postgraduate Qualified Candidates',
    numberOfVacancies: 6,
    requiredQualification: 'Graduate / MBA / PGDM in HR or Management',
    requiredExperience: '1 - 4 Years',
    salaryRange: '₹32,000 - ₹42,000 / Month + Performance Bonus',
    jobDescription: 'Managing workforce recruitment, attendance, grievance handling, statutory compliance, and vendor coordination across 4 distribution hubs.',
    contactDetails: 'careers@transgloballogistics.com | +91 20 6689 3200',
    applicationDeadline: '2026-11-20',
    postedDate: '2026-10-28',
    isActive: true
  },
  {
    id: 'vac-003',
    companyName: 'Kota Mega Power & Infrastructure Projects',
    companyAddress: 'Industrial Area Phase 2, DCM Link Road, Kota, RJ - 324005',
    industry: 'Power Generation & Electrical Engineering',
    state: 'Rajasthan',
    district: 'Kota',
    jobPosition: 'Certified Electrician & Substation Technician',
    jobCategory: 'Electricians',
    numberOfVacancies: 18,
    requiredQualification: 'ITI / Diploma in Electrical Engineering',
    requiredExperience: '1 - 5 Years in LT/HT Installations',
    salaryRange: '₹20,000 - ₹28,000 / Month + Accommodation Support',
    jobDescription: 'Installation of power panels, transformer cabling, routine testing of industrial substations, and maintenance of construction site machinery.',
    contactDetails: 'recruitment@kotapowerinfra.org | +91 744 248 1190',
    applicationDeadline: '2026-11-30',
    postedDate: '2026-11-01',
    isActive: true
  }
];

