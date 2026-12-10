import React, { useState } from 'react';
import { MainNavTab } from '../MainNavbar';
import { useApp } from '../../../context/AppContext';
import {
  Briefcase,
  ShoppingBag,
  Home,
  Factory,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

interface ProjectsViewProps {
  onSelectTab: (tab: MainNavTab) => void;
  onOpenAdmin: () => void;
}

interface ProjectItem {
  id: number;
  title: string;
  category: 'livelihood' | 'education' | 'healthcare' | 'infrastructure' | 'welfare';
  categoryLabel: string;
  image: string;
  shortDesc: string;
  fullDesc: string;
  beneficiaries: string;
  actionLabel: string;
  actionTab?: MainNavTab;
  subPortalId?: string;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({ onSelectTab }) => {
  const { openPortal } = useApp();
  const [activeFilter, setActiveFilter] = useState<'all' | 'livelihood' | 'education' | 'healthcare' | 'infrastructure' | 'welfare'>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const highlights = [
    {
      num: '01',
      title: 'Departmental Stores',
      icon: ShoppingBag,
      subPortalId: 'arian_trade_agency',
      desc: 'Operating mini departmental stores at village, mandal, and district levels to supply quality daily groceries at fair prices and foster local self-employment.',
      points: ['Village, Mandal & District Franchises', 'Direct Supply-Chain Support', 'Sustainable Local Retail Livelihoods']
    },
    {
      num: '02',
      title: 'Housing Projects',
      icon: Home,
      subPortalId: 'kota_construction_and_infra',
      desc: 'Planned affordable housing townships and safe home upgradation across rural and urban India under Kota Construction & Infrastructure initiatives.',
      points: ['Affordable Rural & Urban Dwellings', 'Land Sale & Joint Venture Collaboration', 'Reinforced Safe Living Standards']
    },
    {
      num: '03',
      title: 'Manufacturing Centres',
      icon: Factory,
      subPortalId: 'kota_manufacturing_units',
      desc: 'Establishing decentralized local manufacturing centres across 10 industrial divisions to create skilled jobs, reduce urban migration, and empower rural economies.',
      points: ['10 Industrial Production Divisions', 'Vocational Training & Unit Allocation', 'Entrepreneur & Youth Employment']
    }
  ];

  const projects: ProjectItem[] = [
    {
      id: 1,
      title: 'Departmental Stores (Village, Mandal & District)',
      category: 'livelihood',
      categoryLabel: 'Retail & Livelihood',
      image: './assets/aistudio/arian__2__2c1c8765.jpeg',
      shortDesc: 'Mini departmental stores across village, mandal, and district levels supplying fair-price essentials.',
      fullDesc: 'Empowering unemployed youth and entrepreneurs to operate local Mini Departmental Stores supported with bulk FMCG supply, POS billing, branding, and inventory guidance.',
      beneficiaries: 'Rural & semi-urban families, local store owners, youth',
      actionLabel: 'Open Mini Store Portal',
      subPortalId: 'arian_trade_agency'
    },
    {
      id: 2,
      title: 'Housing & Construction Projects',
      category: 'infrastructure',
      categoryLabel: 'Housing & Infra',
      image: './assets/aistudio/logo__constraction_81dd36b5.jpeg',
      shortDesc: 'Affordable housing development, land joint ventures, and structural home upgradation.',
      fullDesc: 'Delivering quality planned housing projects, infrastructure engineering, and safe permanent shelter upgrades across districts.',
      beneficiaries: 'Low-income families, landowners, rural communities',
      actionLabel: 'Open Construction Portal',
      subPortalId: 'kota_construction_and_infra'
    },
    {
      id: 3,
      title: 'Manufacturing Centres (10 Divisions)',
      category: 'livelihood',
      categoryLabel: 'Industry & Jobs',
      image: './assets/aistudio/kota-5_79651f4c.jpeg',
      shortDesc: 'Local industrial production hubs across 10 manufacturing categories in Mandals & Talukas.',
      fullDesc: 'Decentralized production clusters for textiles, footwear, fly-ash bricks, food processing, leather craft, and consumer goods creating direct local jobs.',
      beneficiaries: 'Artisans, technical graduates, industrial workers',
      actionLabel: 'Open Manufacturing Portal',
      subPortalId: 'kota_manufacturing_units'
    },
    {
      id: 4,
      title: 'Siona Pharmacy Medical Stores',
      category: 'healthcare',
      categoryLabel: 'Healthcare & Medicine',
      image: './assets/aistudio/siona_logo_7312c0b3.jpeg',
      shortDesc: 'Quality medicines at affordable rates with self-employment for D.Pharm & B.Pharm youth.',
      fullDesc: 'Community medical store chain empowering qualified pharmacists to establish affordable neighborhood pharmacies.',
      beneficiaries: 'Patients, D.Pharm/B.Pharm/M.Pharm graduates',
      actionLabel: 'Open Siona Pharmacy',
      subPortalId: 'siona_pharmacy'
    },
    {
      id: 5,
      title: 'Victoria Global School Network',
      category: 'education',
      categoryLabel: 'Quality Education',
      image: './assets/aistudio/kota_group_bharat_4abe77d2.jpg',
      shortDesc: 'Gram Panchayat English-medium education & teacher employment across India.',
      fullDesc: 'Bringing Nursery to Class 5 English-medium schooling directly to Gram Panchayat communities while creating dignified employment for rural educators.',
      beneficiaries: 'Rural children, qualified B.Ed/D.El.Ed teachers',
      actionLabel: 'Open School Portal',
      subPortalId: 'victoria_global_educational_society'
    },
    {
      id: 6,
      title: 'Kota Travels & Logistics Fleet',
      category: 'infrastructure',
      categoryLabel: 'Transport & Fleet',
      image: './assets/aistudio/kota_group-home_9da87e40.jpeg',
      shortDesc: 'Passenger and goods transport logistics supporting Kota enterprises and rural mobility.',
      fullDesc: 'Nationwide passenger, institutional, and freight logistics service connecting local vehicle owners with commercial enterprise demand.',
      beneficiaries: 'Vehicle owners, drivers, commercial enterprises',
      actionLabel: 'Open Travel Portal',
      subPortalId: 'kota_travel_agency'
    }
  ];

  const filteredProjects =
    activeFilter === 'all' ? projects : projects.filter((p) => p.category === activeFilter);

  const handleAction = (project: ProjectItem) => {
    if (project.subPortalId) {
      openPortal(project.subPortalId);
    } else if (project.actionTab) {
      onSelectTab(project.actionTab);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-14 space-y-10 text-[#ecfdf5]">
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#064e3b] text-[#fde68a] rounded-lg text-xs font-bold border border-[#fbbf24]/40">
          <Briefcase className="w-4 h-4 text-[#fbbf24]" />
          <span>KOTA GROUP INDIA · PROJECTS &amp; INITIATIVES</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-display">
          Business Circle Projects Highlight
        </h1>
        <p className="text-xs sm:text-sm text-[#d1fae5] leading-relaxed">
          Each Business Circle governs its own independent commercial projects, management, and registration across India, remaining separate from KECTINDIA Trust&apos;s 15 charitable projects.
        </p>
      </div>

      {/* Flagship 3 Core Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {highlights.map((h) => {
          const Icon = h.icon;
          return (
            <div
              key={h.num}
              className="bg-[#064e3b] rounded-2xl border-2 border-[#fbbf24]/50 p-6 flex flex-col justify-between space-y-4 shadow-xl"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#022c22] border border-[#fbbf24]/40 text-[#fbbf24] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-black text-[#022c22] bg-[#fbbf24] px-2.5 py-0.5 rounded">
                    Highlight #{h.num}
                  </span>
                </div>
                <h2 className="text-lg font-black text-white">{h.title}</h2>
                <p className="text-xs text-[#d1fae5] leading-relaxed">{h.desc}</p>
                <ul className="space-y-1.5 pt-2 border-t border-emerald-700/70">
                  {h.points.map((pt) => (
                    <li key={pt} className="text-xs text-[#fde68a] flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => openPortal(h.subPortalId)}
                className="w-full min-h-[44px] py-2.5 bg-[#fbbf24] hover:brightness-105 text-[#022c22] font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Open Division Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </section>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 p-2 bg-[#064e3b] border border-emerald-700 rounded-2xl max-w-3xl mx-auto">
        {[
          { id: 'all', label: 'All Projects' },
          { id: 'livelihood', label: 'Stores & Mfg' },
          { id: 'infrastructure', label: 'Housing & Fleet' },
          { id: 'healthcare', label: 'Healthcare' },
          { id: 'education', label: 'Education' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveFilter(tab.id as any)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeFilter === tab.id
                ? 'bg-[#fbbf24] text-[#022c22] shadow'
                : 'text-[#d1fae5] hover:bg-[#022c22]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="bg-[#064e3b] rounded-2xl border border-[#fbbf24]/40 overflow-hidden shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="h-44 bg-[#022c22] overflow-hidden relative">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 bg-[#022c22]/90 text-[#fbbf24] text-[10px] font-black px-2.5 py-1 rounded border border-[#fbbf24]/40">
                  {project.categoryLabel}
                </span>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-black text-base text-white">{project.title}</h3>
                <p className="text-xs text-[#d1fae5] leading-relaxed">{project.shortDesc}</p>
                <p className="text-[11px] text-[#fde68a]">
                  <strong>Beneficiaries:</strong> {project.beneficiaries}
                </p>
              </div>
            </div>
            <div className="p-4 pt-0 flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="flex-1 min-h-[42px] bg-[#022c22] hover:bg-[#047857] text-white text-xs font-bold rounded-xl border border-emerald-700 cursor-pointer"
              >
                Details
              </button>
              <button
                type="button"
                onClick={() => handleAction(project)}
                className="flex-1 min-h-[42px] bg-[#fbbf24] hover:brightness-105 text-[#022c22] text-xs font-black rounded-xl cursor-pointer flex items-center justify-center gap-1"
              >
                <span>{project.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#022c22] border-2 border-[#fbbf24] rounded-2xl max-w-lg w-full p-6 space-y-4 text-white">
            <div className="flex items-center justify-between border-b border-emerald-800 pb-3">
              <h3 className="text-lg font-black text-[#fbbf24]">{selectedProject.title}</h3>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="w-9 h-9 rounded-lg bg-[#064e3b] text-white font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#ecfdf5] leading-relaxed">{selectedProject.fullDesc}</p>
            <p className="text-xs text-[#fde68a] bg-[#064e3b] p-3 rounded-xl">
              <strong>Beneficiaries:</strong> {selectedProject.beneficiaries}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 bg-[#064e3b] text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = selectedProject;
                  setSelectedProject(null);
                  handleAction(p);
                }}
                className="px-5 py-2 bg-[#fbbf24] text-[#022c22] text-xs font-black rounded-xl cursor-pointer"
              >
                {selectedProject.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
