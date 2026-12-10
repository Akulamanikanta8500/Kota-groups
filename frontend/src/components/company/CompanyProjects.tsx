import React, { useState } from 'react';
import { SubCompanyConfig } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  Briefcase,
  CheckCircle2,
  MapPin,
  ArrowRight,
  ShieldCheck,
  FileText,
  Users,
  Building2,
  Sparkles,
  ExternalLink,
  Phone,
  Mail,
  ChevronRight,
  Award,
  Layers,
  Search
} from 'lucide-react';

// Specialized views integration where applicable
import { MiniDepartmentalStoreSection } from './views/MiniDepartmentalStoreSection';
import { LandInformationSection } from '../land/LandInformationSection';
import { LandRegistrationModal } from '../land/LandRegistrationModal';
import { LandComplaintModal } from '../land/LandComplaintModal';
import { LandProposalType } from '../../types';

interface CompanyProjectsProps {
  company: SubCompanyConfig;
  onNavigateTab: (tabId: string) => void;
}

export const CompanyProjects: React.FC<CompanyProjectsProps> = ({ company, onNavigateTab }) => {
  const { setSelectedRegistrationCategory } = useApp();

  // Land modals state for Construction and Nava Nidhi
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [applyModalProposalType, setApplyModalProposalType] = useState<LandProposalType>('sale');
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);

  // If Arian Trade Agency, show the dedicated Mini Departmental Store Section
  if (company.id === 'arian_trade_agency') {
    return (
      <div className="py-6">
        <MiniDepartmentalStoreSection
          company={company}
          onNavigateToRegistration={() => {
            setSelectedRegistrationCategory('mini_departmental_store');
            onNavigateTab('registrations');
          }}
        />
      </div>
    );
  }

  // If Construction and Development Infra, render Infrastructure Projects & Land Proposals
  if (company.id === 'kota_construction_and_infra') {
    return (
      <div className="py-6 space-y-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-amber-500/30">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-400/40 rounded-full text-xs font-bold uppercase tracking-wider">
                  Civil Engineering & Infrastructure
                </span>
                <h2 className="text-2xl sm:text-3xl font-black font-serif-title">
                  Civil Works, Township Layouts & Land Joint Ventures
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                  Executing residential layouts, commercial complexes, rural road connectivity, and facilitating direct land purchase and joint ventures with farmers and property owners across India.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                <button
                  onClick={() => {
                    setApplyModalProposalType('sale');
                    setIsApplyModalOpen(true);
                  }}
                  className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition cursor-pointer"
                >
                  🌾 Submit Land for Sale
                </button>
                <button
                  onClick={() => {
                    setApplyModalProposalType('joint_venture');
                    setIsApplyModalOpen(true);
                  }}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-md transition cursor-pointer"
                >
                  🤝 Joint Venture Proposal
                </button>
              </div>
            </div>
          </div>
        </div>

        <LandInformationSection
          onOpenApplyModal={(type) => {
            setApplyModalProposalType(type);
            setIsApplyModalOpen(true);
          }}
          onOpenComplaintModal={() => setIsComplaintModalOpen(true)}
        />

        <LandRegistrationModal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          defaultProposalType={applyModalProposalType}
        />

        <LandComplaintModal
          isOpen={isComplaintModalOpen}
          onClose={() => setIsComplaintModalOpen(false)}
        />
      </div>
    );
  }

  // Company Specific Project Profiles
  const getProjectDetails = () => {
    switch (company.id) {
      case 'siona_pharmacy':
        return {
          badge: 'National Medical Stores Project',
          title: 'Community Medical Stores & Generic Medicine Distribution',
          subtitle: 'Empowering qualified pharmacists with store infrastructure, drug supply linkages, and working capital guidance.',
          pillars: [
            {
              title: 'Mandal & Taluk Outlets',
              desc: 'Establishing retail pharmacy project counters with proper storage and billing support (licences subject to verification).',
              icon: '🏥'
            },
            {
              title: 'Quality Essential Medicines',
              desc: 'Direct manufacturer procurement ensuring genuine medicines at reasonable, affordable public pricing.',
              icon: '💊'
            },
            {
              title: 'Pharmacist Self-Employment',
              desc: 'Providing turnkey assistance to unemployed D.Pharm, B.Pharm, and M.Pharm graduates across all States.',
              icon: '👨‍⚕️'
            },
            {
              title: '11-Language Rural Reach',
              desc: 'Dedicated multilingual public healthcare awareness and rural prescription guidance.',
              icon: '🌐'
            }
          ]
        };

      case 'kota_technology':
        return {
          badge: 'IT & Digital Innovation Wing',
          title: 'Enterprise Software, Cloud Systems & Tech Skill Training',
          subtitle: 'Engineering robust digital infrastructure, mobile portals, and database engines for all Kota Group initiatives.',
          pillars: [
            {
              title: 'Enterprise Cloud Architecture',
              desc: 'Scalable cloud databases, API microservices, and high-security multi-tenant governance.',
              icon: '☁️'
            },
            {
              title: 'Citizen Mobile Portals',
              desc: 'Fast, responsive Progressive Web Apps and Android ecosystems for pan-India public access.',
              icon: '📱'
            },
            {
              title: 'Grassroots IT Skill Centres',
              desc: 'Software coding, web engineering, and digital literacy bootcamps for rural youth.',
              icon: '💻'
            },
            {
              title: 'Real-time Verification Systems',
              desc: 'Automated partner accreditation, constituency tracking, and agreement audit trails.',
              icon: '🔒'
            }
          ]
        };

      case 'kota_fashion_design':
        return {
          badge: 'Garment & Tailoring Self-Employment',
          title: 'Boutique Establishment & Sewing Machine Assistance Program',
          subtitle: 'Supporting trained fashion designers, tailors, and women entrepreneurs in starting independent clothing units.',
          pillars: [
            {
              title: 'Turnkey Tailoring Units',
              desc: 'Complete guidance on shop location, interior layout, and commercial sewing machinery setup.',
              icon: '✂️'
            },
            {
              title: 'Fabric Supply Chain',
              desc: 'Direct linkages with textile mills for bulk procurement of high-grade fabrics at wholesale rates.',
              icon: '🧵'
            },
            {
              title: 'Designer Skill Enhancement',
              desc: 'Masterclasses in contemporary pattern cutting, bridal embroidery, and readymade apparel design.',
              icon: '👗'
            },
            {
              title: 'Retail & Bulk Uniform Orders',
              desc: 'Routing corporate and school uniform stitching contracts directly to registered beneficiary units.',
              icon: '🏷️'
            }
          ]
        };

      case 'kota_gems_and_jewellery':
        return {
          badge: 'Precious Jewels & Mandal Business',
          title: 'Gems & Jewellery Showrooms with 90% Net Profit Social Model',
          subtitle: 'Establishing gold, silver, and gemstone retail counters at Mandal Headquarters across India.',
          pillars: [
            {
              title: '90% Net Profit Allocation',
              desc: '90% of all net earnings are reinvested directly into self-employment programs for unemployed youth.',
              icon: '💎'
            },
            {
              title: 'Quality & Purity Standards',
              desc: 'Gold, silver, and gemstone collections subject to applicable hallmarking and verification standards.',
              icon: '✨'
            },
            {
              title: 'Mandal Headquarters Units',
              desc: 'Local entrepreneur retail counters requiring reduced initial investment with full brand backing.',
              icon: '🏛️'
            },
            {
              title: 'Artisan Goldsmith Support',
              desc: 'Revitalizing traditional Indian goldsmith craftsmanship and ethical bullion procurement.',
              icon: '🛡️'
            }
          ]
        };

      case 'kota_leather_and_footwear':
        return {
          badge: 'Manufacturing & Footwear Retail',
          title: 'Footwear Manufacturing Centres & Branded Retail Outlets',
          subtitle: 'Establishing local production factories and shoe shops to replace imported goods with high-quality Indian leather wear.',
          pillars: [
            {
              title: 'Footwear Manufacturing Units',
              desc: 'Commercial sole molding, upper stitching, and assembly machinery for formal and casual footwear.',
              icon: '👞'
            },
            {
              title: 'Retail Footwear Stores',
              desc: 'Standardized shoe retail stores at Mandal and Assembly headquarters with full stock support.',
              icon: '🏪'
            },
            {
              title: 'Genuine Leather Accessories',
              desc: 'Handcrafted genuine leather belts, wallets, travel bags, and industrial safety footwear.',
              icon: '🎒'
            },
            {
              title: 'Youth Craftsmanship Training',
              desc: 'Free vocational training in shoe pattern making, cutting, and durable Goodyear welt stitching.',
              icon: '🔨'
            }
          ]
        };

      case 'kota_food_court':
        return {
          badge: 'Culinary Entrepreneurship Project',
          title: 'Hygienic Multi-Cuisine Food Courts at Mandal Headquarters',
          subtitle: 'Creating modern, sanitized dining destinations and stall franchises operated by local food entrepreneurs.',
          pillars: [
            {
              title: 'Standardized Food Courts',
              desc: 'Clean, family-friendly food court layouts with centralized seating and individual culinary stalls.',
              icon: '🍲'
            },
            {
              title: 'Food Safety & Hygiene Standards',
              desc: 'Food safety training, clean water filtration, and hygienic kitchen management (registrations subject to verification).',
              icon: '🥗'
            },
            {
              title: 'Micro-Franchise Stalls',
              desc: 'Low-capital stalls for South Indian tiffin, North Indian meals, fresh juices, and bakery snacks.',
              icon: '☕'
            },
            {
              title: 'Centralized Recipe Support',
              desc: 'Consistent taste, verified spice mixes, and cost-controlled ingredient supply linkages.',
              icon: '👨‍🍳'
            }
          ]
        };

      case 'kota_movie_creations':
        return {
          badge: 'Cinema & Cultural Production',
          title: 'Values-Based Cinema, Feature Film Production & Digital Booking',
          subtitle: 'Producing socially meaningful films that inspire communities while generating career opportunities for artists and technicians.',
          pillars: [
            {
              title: 'Inspirational Cinema',
              desc: 'Producing quality feature films highlighting human triumph, rural realities, and cultural heritage.',
              icon: '🎬'
            },
            {
              title: 'Talent Discovery Network',
              desc: 'Auditioning actors, writers, composers, and cinematographers from rural and semi-urban backgrounds.',
              icon: '🎭'
            },
            {
              title: 'Digital Ticket Platform',
              desc: 'Transparent showtime scheduling, verified theatre bookings, and regional cinema promotions.',
              icon: '🎟️'
            },
            {
              title: 'Documentary & Social Film Wing',
              desc: 'Short films documenting rural welfare breakthroughs and youth entrepreneur success stories.',
              icon: '🎥'
            }
          ]
        };

      case 'brick_industries':
        return {
          badge: 'Industrial Manufacturing & Kilns',
          title: 'Eco-Friendly Fly Ash Brick Plants & Concrete Block Yards',
          subtitle: 'Pioneering pollution-free building material production units supplying government, commercial, and township housing.',
          pillars: [
            {
              title: 'Hydraulic Fly Ash Brick Units',
              desc: 'High-compaction automated brick presses producing crack-resistant, uniform building bricks.',
              icon: '🧱'
            },
            {
              title: 'Township Bulk Supply Linkages',
              desc: 'Direct supply contracts for Kota Township residential developments and regional infrastructure.',
              icon: '🏗️'
            },
            {
              title: '8 Jobs Per Industrial Unit',
              desc: 'Creating direct machine operator, loader, quality inspector, and transport driver employment.',
              icon: '👷'
            },
            {
              title: 'Mandal Yard Dealerships',
              desc: 'Exclusive regional stockyards ensuring reliable supply to local builders and village panchayats.',
              icon: '🚛'
            }
          ]
        };

      case 'kota_travel_agency':
        return {
          badge: 'Fleet Logistics & Passenger Transport',
          title: 'Public & Private Transport Requirement Booking & Fleet Network',
          subtitle: 'Serving Kota Group companies, private corporations, and individual passengers with verified, tracked vehicles.',
          pillars: [
            {
              title: 'On-Demand Passenger Vehicles',
              desc: 'Sedans, premium SUVs, 7-seater MPVs, and tempo travellers for family, corporate, and pilgrimage trips.',
              icon: '🚗'
            },
            {
              title: 'Freight & Cargo Vehicles',
              desc: 'Mini pick-ups, 14-ft container trucks, and heavy multi-axle lorries for business logistics.',
              icon: '🚚'
            },
            {
              title: 'Owner-Driver Onboarding',
              desc: 'Enrolling independent commercial vehicle owners with guaranteed corporate booking contracts.',
              icon: '🤝'
            },
            {
              title: 'Live 11-Stage Transit Tracker',
              desc: 'Transparent digital milestone tracking, driver verification, and instant booking quotes.',
              icon: '📍'
            }
          ]
        };

      case 'kota_courier_service':
        return {
          badge: 'Express Logistics & Postal Network',
          title: 'Same-Day & Express Document, Parcel & E-Commerce Logistics',
          subtitle: 'Connecting pin codes across urban cities, mandal towns, and interior villages with secure barcoded tracking.',
          pillars: [
            {
              title: 'Universal Pin Code Reach',
              desc: 'Serving every district and block with dedicated delivery riders and local franchise counters.',
              icon: '📦'
            },
            {
              title: '6-Stage Consignment Tracking',
              desc: 'Real-time booking, transit hub scanning, out-for-delivery alerts, and digital signature proof.',
              icon: '📲'
            },
            {
              title: 'Franchisee Hub Model',
              desc: 'Self-employment franchise opportunities for youth to manage local courier booking & delivery offices.',
              icon: '🏢'
            },
            {
              title: 'Corporate Cargo Contracts',
              desc: 'Handling bulk document transit, medical sample logistics, and skill centre product shipments.',
              icon: '✈️'
            }
          ]
        };

      case 'kota_manpower_and_security':
        return {
          badge: 'Workforce Solutions & Armed Security',
          title: '15 Employment Categories, Corporate Staffing & Security Guard Services',
          subtitle: 'Providing 100% free placement assistance for eligible candidates and reliable workforce support across India.',
          pillars: [
            {
              title: '15 Workforce Categories',
              desc: 'Security guards, supervisors, administrative staff, drivers, housekeeping, technical trades, and factory staff.',
              icon: '🛡️'
            },
            {
              title: 'Rigorous Physical Training',
              desc: 'Structured training in fire safety, access control, emergency response, and courteous public handling.',
              icon: '🎖️'
            },
            {
              title: '100% Free Candidate Placement',
              desc: 'Zero registration fee collected from job-seekers, ensuring ethical and transparent recruitment.',
              icon: '💼'
            },
            {
              title: 'Client Corporate Hiring',
              desc: 'Custom staffing contracts for hospitals, banks, educational institutions, and industrial plants.',
              icon: '🏢'
            }
          ]
        };

      case 'victoria_global_educational_society':
        return {
          badge: 'English Medium Rural Education Project',
          title: 'Victoria Global School – English Medium Gram Panchayat Schools',
          subtitle: 'Establishing English-medium rural schools and creating dignified teaching opportunities (approvals subject to verification).',
          pillars: [
            {
              title: 'Gram Panchayat English Schools',
              desc: 'Modern English-medium schools with smart classrooms, science kits, and digital libraries for rural children.',
              icon: '🏫'
            },
            {
              title: 'Teacher & Staff Recruitment',
              desc: 'Onboarding support for qualified educators and 17 categories of school support staff.',
              icon: '👩‍🏫'
            },
            {
              title: 'Free Student Education Support',
              desc: 'Full fee concessions, free uniforms, school shoes, and textbooks for underprivileged students.',
              icon: '📚'
            },
            {
              title: 'Holistic Child Development',
              desc: 'Integrating moral values, environmental awareness, computer education, and sports from Nursery to Class 5.',
              icon: '🌱'
            }
          ]
        };

      case 'kota_institute_of_health_and_medical_sciences':
        return {
          badge: 'Healthcare & Medical Research Initiative',
          title: 'Planned Health Care, Rural Health Camps & Medical Outreach',
          subtitle: 'Proposed patient care, rural health outreach, and medical awareness initiatives (statutory approvals subject to verification).',
          pillars: [
            {
              title: 'Planned Health Care Facilities',
              desc: 'Proposed outpatient and community health support services subject to statutory clinical approvals.',
              icon: '🏥'
            },
            {
              title: 'Rural Health Outreach Camps',
              desc: 'Community outreach for general health check-ups, eye screenings, and wellness awareness.',
              icon: '🩺'
            },
            {
              title: 'Paramedic & Nursing Support',
              desc: 'Skill orientation and support opportunities for lab technicians, nurses, and healthcare workers.',
              icon: '🔬'
            },
            {
              title: 'Community Blood & Wellness Registry',
              desc: 'Voluntary blood donor networks and public health education for disease prevention in rural mandals.',
              icon: '❤️'
            }
          ]
        };

      case 'kota_manufacturing_units':
        return {
          badge: '10 Industrial Divisions & Production',
          title: 'Consumer Goods Production Units & Self-Employment Franchisees',
          subtitle: '10 specialized manufacturing divisions providing high-quality domestic products and technical employment.',
          pillars: [
            {
              title: '10 Industrial Product Divisions',
              desc: 'Manufacturing soaps, detergents, paper plates, notebooks, packaging materials, and consumer goods.',
              icon: '⚙️'
            },
            {
              title: 'Turnkey Machine Supply',
              desc: 'Supplying industrial machinery with on-site installation, trial runs, and raw material procurement.',
              icon: '🏭'
            },
            {
              title: 'Quality Testing Standards',
              desc: 'Standardized batch testing, ISI compliance, and eco-friendly manufacturing protocols.',
              icon: '🔬'
            },
            {
              title: 'Buy-Back & Marketing Support',
              desc: 'Linking production units with Kota Group retail distribution networks for guaranteed revenue.',
              icon: '📈'
            }
          ]
        };

      case 'nava_nidhi_multipurpose_ltd':
        return {
          badge: 'Non-Banking Financial Services',
          title: 'Rural Credit, Self-Help Group Microfinance & Land Joint Ventures',
          subtitle: 'Providing financial empowerment, micro-enterprise loans, and land development capital across India.',
          pillars: [
            {
              title: 'Micro-Enterprise Business Loans',
              desc: 'Affordable credit facilities for small shopkeepers, artisans, and women self-help entrepreneur groups.',
              icon: '💰'
            },
            {
              title: 'Agriculture & Livestock Credit',
              desc: 'Tailored loans for dairy cattle, farming implements, drip irrigation, and harvest support.',
              icon: '🌾'
            },
            {
              title: 'Land Investment & Joint Ventures',
              desc: 'Capital backing for strategic real estate development and joint ventures with verified landowners.',
              icon: '🏛️'
            },
            {
              title: 'Financial Literacy Programs',
              desc: 'Educating rural families on savings schemes, debt management, and digital banking security.',
              icon: '📊'
            }
          ]
        };

      default:
        return {
          badge: company.categoryTag,
          title: `${company.name} Core Initiatives`,
          subtitle: company.projectBackground,
          pillars: company.objectives.map((obj, i) => ({
            title: `Operational Objective ${i + 1}`,
            desc: obj,
            icon: '📌'
          }))
        };
    }
  };

  const projectInfo = getProjectDetails();

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-10">
      {/* Hero Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-amber-300 border border-amber-400/30">
              {projectInfo.badge}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-serif-title leading-tight">
              {projectInfo.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {projectInfo.subtitle}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
            <button
              onClick={() => onNavigateTab('registrations')}
              className="px-6 py-3 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>Apply for Project Partnership</span>
            </button>
            <button
              onClick={() => onNavigateTab('team')}
              className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Users className="w-4 h-4 text-blue-400" />
              <span>Project Leadership</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Pillars of the Project */}
      <div>
        <div className="text-center mb-8">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title">
            Key Project Dimensions & Deliverables
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Engineered to create self-employment and sustainable grassroots socio-economic growth
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projectInfo.pillars.map((pillar, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl shrink-0 border border-slate-200">
                {pillar.icon}
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-slate-900">{pillar.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{pillar.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Independent Entity Objectives & Operating Principles */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="mb-4">
          <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>{company.name} · Independent Entity Objectives &amp; Operating Principles</span>
          </h4>
          <p className="text-xs text-slate-600 mt-1">
            These business circle company projects are governed independently by {company.name} and remain separate from KECTINDIA Trust&apos;s 15 charitable projects.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {company.objectives.map((obj, i) => (
            <div key={i} className="flex items-start gap-2.5 bg-white p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{obj}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Call to Action Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
        <div className="space-y-1 text-center md:text-left">
          <h4 className="text-lg font-black font-serif-title">Ready to Participate in {company.name}?</h4>
          <p className="text-xs text-slate-300">
            Submit your partner registration, check your status, or explore state-wise coordinator directories.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={() => onNavigateTab('registrations')}
            className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition cursor-pointer"
          >
            Go to Registrations
          </button>
          <button
            onClick={() => onNavigateTab('states')}
            className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition cursor-pointer"
          >
            Explore States
          </button>
          <button
            onClick={() => onNavigateTab('contact')}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition cursor-pointer"
          >
            Contact Office
          </button>
        </div>
      </div>
    </div>
  );
};
