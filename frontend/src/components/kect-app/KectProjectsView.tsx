import React, { useState } from 'react';
import {
  Briefcase,
  GraduationCap,
  Building2,
  ShoppingBag,
  Droplets,
  Sun,
  Home,
  HeartPulse,
  HeartHandshake,
  Sprout,
  ShieldAlert,
  Edit3,
  CheckCircle2,
  X,
  ExternalLink,
  ArrowRight
} from 'lucide-react';

import { useKect } from './KectContext';
import { KectProjectActivity } from '../../data/kectInitialData';

export const KectProjectsView: React.FC<{ onNavigateTab?: (tab: string) => void }> = ({ onNavigateTab }) => {
  const { projects: activities, updateProject } = useKect();
  const [selectedProject, setSelectedProject] = useState<KectProjectActivity | null>(null);
  const [editingProject, setEditingProject] = useState<KectProjectActivity | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(activities.map(a => a.category)))];

  const filtered = filterCategory === 'All'
    ? activities
    : activities.filter(a => a.category === filterCategory);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    updateProject(editingProject);
    setSelectedProject(editingProject);
    setEditingProject(null);
  };

  return (
    <div className="space-y-6 pb-20 text-[#fdf6ec]">
      {/* Title */}
      <div className="text-center space-y-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-[#fde047] bg-[#3d2318] px-3 py-1 rounded-full border border-[#ca8a04]/40">
          KECTINDIA Trust Humanitarian Operations · Reg. No. 176/2008
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-white font-display">
          {activities.length} Core Foundation Activity Projects
        </h1>
        <p className="text-xs text-amber-200/90 max-w-xl mx-auto">
          All {activities.length} KECTINDIA Trust projects are operated independently under Kota Education and Charitable Trust (kect_india.db) and remain separate from Business Circle company projects.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              filterCategory === cat
                ? 'bg-[#fde047] text-[#2b1810] shadow-sm'
                : 'bg-[#361e14] text-amber-200 hover:bg-[#4a2b1d] border border-[#ca8a04]/30'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 12 Activity Project Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-[#361e14] rounded-2xl border border-[#ca8a04]/40 overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
          >
            {/* Project Image */}
            <div className="relative aspect-16/10 bg-slate-950 overflow-hidden">
              <img
                src={item.image}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#23120b] via-black/20 to-transparent" />
              <div className="absolute top-2.5 left-2.5 bg-[#23120b]/90 text-[#fde047] font-black text-[10px] px-2 py-0.5 rounded border border-[#fde047]/40 shadow-xs">
                Activity #{item.id < 10 ? `0${item.id}` : item.id}
              </div>
              <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[10px]">
                <span className="text-[#fde047] font-bold uppercase tracking-wider">{item.category}</span>
                <span className="bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40 font-bold">
                  {item.progressStatus}
                </span>
              </div>
            </div>

            {/* Details */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-white group-hover:text-[#fde047] transition-colors leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-amber-100/80 line-clamp-2 leading-relaxed">
                  {item.shortDesc}
                </p>
                <div className="pt-2 text-[11px] text-amber-200/70 border-t border-[#ca8a04]/20 space-y-0.5">
                  <p><strong className="text-amber-100">Location:</strong> {item.targetLocation}</p>
                  <p><strong className="text-amber-100">Beneficiaries:</strong> {item.beneficiaries}</p>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={() => setSelectedProject(item)}
                  className="flex-1 py-1.5 bg-[#4a2b1d] hover:bg-[#5c3523] text-amber-200 text-xs font-bold rounded-lg transition-colors cursor-pointer text-center border border-[#ca8a04]/30"
                >
                  View Full Details
                </button>
                <button
                  onClick={() => onNavigateTab?.('registrations')}
                  className="px-3 py-1.5 bg-[#fde047] hover:bg-yellow-400 text-[#2b1810] text-xs font-black rounded-lg transition-colors cursor-pointer shrink-0 shadow-xs"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Project Details Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#361e14] rounded-2xl max-w-lg w-full p-5 space-y-4 border-2 border-[#ca8a04] shadow-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 text-[#fdf6ec]">
            <div className="flex items-center justify-between pb-2 border-b border-[#ca8a04]/30">
              <div>
                <span className="text-[10px] text-[#fde047] font-black uppercase tracking-wider block">
                  Activity #{selectedProject.id < 10 ? `0${selectedProject.id}` : selectedProject.id} · {selectedProject.category}
                </span>
                <h3 className="text-base font-black text-white">{selectedProject.title}</h3>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="w-8 h-8 rounded-lg bg-[#4a2b1d] text-amber-200 hover:text-white flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="aspect-16/9 rounded-xl overflow-hidden bg-slate-950 border border-[#ca8a04]/30">
              <img
                src={selectedProject.image}
                alt={selectedProject.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-3 text-xs text-amber-100/90 leading-relaxed">
              <div>
                <h4 className="font-bold text-[#fde047] text-xs uppercase mb-1">Project Framework & Objectives:</h4>
                <p className="whitespace-pre-line">{selectedProject.detailedDesc}</p>
              </div>

              <div className="bg-[#2e1910] p-3 rounded-xl border border-[#ca8a04]/30 space-y-1">
                <p><strong className="text-white">Target Beneficiaries:</strong> {selectedProject.beneficiaries}</p>
                <p><strong className="text-white">National Scope:</strong> {selectedProject.targetLocation}</p>
                <p><strong className="text-white">Current Status:</strong> <span className="text-emerald-400 font-bold">{selectedProject.progressStatus}</span></p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#ca8a04]/30">
              <button
                onClick={() => setEditingProject(selectedProject)}
                className="px-3 py-1.5 bg-[#4a2b1d] hover:bg-[#5c3523] text-amber-200 text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1 border border-[#ca8a04]/40"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Admin Edit</span>
              </button>
              <button
                onClick={() => {
                  setSelectedProject(null);
                  onNavigateTab?.('registrations');
                }}
                className="px-4 py-1.5 bg-[#fde047] hover:bg-yellow-400 text-[#2b1810] text-xs font-black rounded-lg cursor-pointer flex items-center gap-1 shadow-xs"
              >
                <span>Register for Project</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Edit Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-[#361e14] rounded-2xl max-w-lg w-full p-5 space-y-3 border-2 border-[#fde047] shadow-2xl text-[#fdf6ec]">
            <div className="flex items-center justify-between pb-2 border-b border-[#ca8a04]/40">
              <h3 className="font-black text-sm text-white">Main Admin Edit – {editingProject.title}</h3>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="w-7 h-7 rounded-lg bg-[#4a2b1d] text-amber-200 hover:text-white flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#fde047] mb-1">Project Title</label>
              <input
                type="text"
                value={editingProject.title}
                onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                className="w-full px-3 py-1.5 text-xs bg-[#2e1910] border border-[#ca8a04]/40 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#fde047] mb-1">Short Description</label>
              <textarea
                rows={2}
                value={editingProject.shortDesc}
                onChange={(e) => setEditingProject({ ...editingProject, shortDesc: e.target.value })}
                className="w-full px-3 py-1.5 text-xs bg-[#2e1910] border border-[#ca8a04]/40 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#fde047] mb-1">Detailed Description</label>
              <textarea
                rows={4}
                value={editingProject.detailedDesc}
                onChange={(e) => setEditingProject({ ...editingProject, detailedDesc: e.target.value })}
                className="w-full px-3 py-1.5 text-xs bg-[#2e1910] border border-[#ca8a04]/40 rounded-lg text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#fde047] mb-1">Status</label>
                <select
                  value={editingProject.progressStatus}
                  onChange={(e) => setEditingProject({ ...editingProject, progressStatus: e.target.value as any })}
                  className="w-full px-3 py-1.5 text-xs bg-[#2e1910] border border-[#ca8a04]/40 rounded-lg text-white"
                >
                  <option value="Active">Active</option>
                  <option value="Expanding">Expanding</option>
                  <option value="Upcoming">Upcoming</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#fde047] mb-1">Location Scope</label>
                <input
                  type="text"
                  value={editingProject.targetLocation}
                  onChange={(e) => setEditingProject({ ...editingProject, targetLocation: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-[#2e1910] border border-[#ca8a04]/40 rounded-lg text-white"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t border-[#ca8a04]/40">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="px-3 py-1.5 bg-[#4a2b1d] text-xs font-bold text-amber-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#fde047] text-[#2b1810] text-xs font-black rounded-lg cursor-pointer shadow-xs"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
