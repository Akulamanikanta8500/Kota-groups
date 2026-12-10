import React, { useMemo, useState } from 'react';
import { INDIAN_STATES } from '../../../data/indianStates';
import { useApp } from '../../../context/AppContext';
import { OurTeamGeoExplorer } from '../../common/OurTeamGeoExplorer';
import { MainNavTab } from '../MainNavbar';
import {
  MapPin,
  Search,
  Building2,
  Compass,
  ChevronRight,
  FileCheck
} from 'lucide-react';

interface StatesViewProps {
  onSelectTab: (tab: MainNavTab) => void;
  onOpenAdmin: () => void;
}

export const StatesView: React.FC<StatesViewProps> = ({ onSelectTab }) => {
  const { publicTeamMembers, allStatesData } = useApp();
  const statesList = allStatesData && allStatesData.length > 0 ? allStatesData : INDIAN_STATES;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStateCode, setSelectedStateCode] = useState<string>('AP');
  const [selectedConstituencyId, setSelectedConstituencyId] = useState<string>('');
  const [selectedAssembly, setSelectedAssembly] = useState<string>('');
  const [teamScopeMode, setTeamScopeMode] = useState<'state_selected' | 'all_india'>('state_selected');

  const currentState = statesList.find((s) => s.code === selectedStateCode) || statesList[0];

  const filteredStates = statesList.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentConstituency =
    currentState.parliamentaryConstituencies?.find((c) => c.id === selectedConstituencyId) ||
    currentState.parliamentaryConstituencies?.[0];

  const currentAssemblies = currentConstituency?.assemblyConstituencies || [];

  const handleStateClick = (code: string) => {
    setSelectedStateCode(code);
    setSelectedConstituencyId('');
    setSelectedAssembly('');
  };

  const stateScopedGeo = useMemo(() => {
    if (teamScopeMode === 'all_india') return undefined;
    return {
      state: currentState.name,
      parliamentaryConstituency: selectedConstituencyId ? currentConstituency?.name : '',
      assemblyConstituency: selectedAssembly || ''
    };
  }, [teamScopeMode, currentState.name, selectedConstituencyId, currentConstituency?.name, selectedAssembly]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Title */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 text-[#b45309] rounded-full text-xs font-bold border border-amber-200">
          <MapPin className="w-4 h-4 text-[#d97706]" />
          <span>India-Wide Geographical Network</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-display">
          All 28 States &amp; 8 Union Territories
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Explore Kota Group India’s nationwide commercial network and hierarchical grassroots coverage. Navigate through States, Districts, Talukas, Blocks, Mandals, Parliamentary Constituencies, and Assembly Segments.
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-md mx-auto relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search State or Union Territory..."
          className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#d97706] shadow-xs"
        />
      </div>

      {/* Two-Column Explorer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: States & UTs List (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-xs font-black uppercase text-slate-700 tracking-wider">
              States &amp; Territories ({filteredStates.length})
            </span>
            <span className="text-[10px] text-[#b45309] font-bold bg-amber-50 px-2 py-0.5 rounded">
              Official LGD Hierarchy
            </span>
          </div>

          <div className="max-h-[560px] overflow-y-auto space-y-1.5 pr-1 no-scrollbar">
            {filteredStates.map((state) => {
              const isSelected = state.code === selectedStateCode;
              return (
                <button
                  key={state.code}
                  onClick={() => handleStateClick(state.code)}
                  className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0a192f] text-white shadow-md'
                      : 'hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black uppercase shrink-0 ${
                        isSelected
                          ? 'bg-[#fbbf24] text-slate-950'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {state.code}
                    </span>
                    <span className="text-xs font-bold truncate">{state.name}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                        state.type === 'state'
                          ? isSelected ? 'bg-[#153457] text-[#fde68a]' : 'bg-slate-100 text-slate-600'
                          : isSelected ? 'bg-amber-400 text-slate-950 font-black' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {state.type === 'state' ? 'State' : 'UT'}
                    </span>
                    <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-[#fbbf24]' : 'text-slate-400'}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Cascading District & Mandal Inspector (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border-2 border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          {/* Selected State Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-900 text-[#fbbf24]">
                  {currentState.type === 'state' ? 'State of India' : 'Union Territory'}
                </span>
                <span className="text-xs text-slate-500 font-bold">Code: {currentState.code}</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 mt-1 font-display">
                {currentState.name}
              </h2>
            </div>

            <button
              onClick={() => onSelectTab('registrations')}
              className="px-4 py-2 bg-gradient-to-r from-[#d97706] to-[#b45309] text-slate-950 text-xs font-black rounded-xl shadow-xs hover:from-[#f59e0b] transition-colors cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>Apply for Committee in {currentState.code}</span>
            </button>
          </div>

          {/* Parliamentary Constituencies Selector */}
          {currentState.parliamentaryConstituencies && currentState.parliamentaryConstituencies.length > 0 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-2">
                  1. Select Parliamentary Constituency / District:
                </label>
                <div className="flex flex-wrap gap-2">
                  {currentState.parliamentaryConstituencies.map((constituency) => {
                    const isSelected = currentConstituency?.id === constituency.id;
                    return (
                      <button
                        key={constituency.id}
                        onClick={() => {
                          setSelectedConstituencyId(constituency.id);
                          setSelectedAssembly('');
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0a192f] text-[#fbbf24] border border-[#fbbf24]/50 shadow-xs'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        {constituency.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Assembly Constituencies */}
              {currentAssemblies.length > 0 && (
                <div className="pt-2">
                  <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-2">
                    2. Assembly Segments ({currentAssemblies.length}):
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {currentAssemblies.map((assembly) => {
                      const isSelected = selectedAssembly === assembly;
                      return (
                        <button
                          key={assembly}
                          onClick={() => setSelectedAssembly(assembly)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#d97706] text-slate-950 font-bold'
                              : 'bg-slate-50 hover:bg-slate-200 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {assembly}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Taluka / Mandal / Gram Panchayat Breakdown */}
              <div className="pt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#b45309]" />
                    <span>Jurisdiction Details: {currentConstituency?.name}</span>
                  </h4>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    District Operations Active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block mb-0.5">Assigned Districts:</span>
                    <span className="font-bold text-slate-900">
                      {currentConstituency?.districts?.join(', ') || currentConstituency?.name}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 block mb-0.5">Talukas, Blocks &amp; Mandals:</span>
                    <span className="font-bold text-slate-900">
                      {currentConstituency?.talukas?.slice(0, 5).join(', ') || 'Taluka Head Office'}
                      {currentConstituency?.talukas && currentConstituency.talukas.length > 5 ? '...' : ''}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3 border-t border-slate-200 text-xs">
                  <span className="text-slate-600">✓ Siona Pharmacy Circle (Approvals Subject to Verification)</span>
                  <span className="text-slate-600">✓ Victoria Global School Site Proposed</span>
                  <span className="text-slate-600">✓ Kota Travels Route Covered</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <Compass className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs text-slate-600">
                State committee formation is actively underway for <strong>{currentState.name}</strong>.
              </p>
              <button
                onClick={() => onSelectTab('registrations')}
                className="mt-2 px-4 py-2 bg-[#0a192f] text-[#fbbf24] text-xs font-bold rounded-lg cursor-pointer"
              >
                Register as State / District Coordinator
              </button>
            </div>
          )}

          {/* District Coordination Hub Box */}
          <div className="bg-[#0a192f] text-white p-5 rounded-xl border border-[#d97706]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-[#fbbf24] font-bold uppercase tracking-wider block">
                Regional Office &amp; Transparency
              </span>
              <h4 className="text-sm font-black text-white">
                Live Video Surveillance &amp; District Project Feeds
              </h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Authorized live camera streams are enabled for state coordinators and operations rooms.
              </p>
            </div>
            <button
              onClick={() => onSelectTab('office_live')}
              className="px-4 py-2 bg-gradient-to-r from-[#d97706] to-[#b45309] text-slate-950 font-black text-xs rounded-lg shrink-0 cursor-pointer shadow-xs"
            >
              View Live Stream Feeds
            </button>
          </div>
        </div>
      </div>

      {/* Approved Our Team Across State, District, Taluka, Block & Mandal Layouts */}
      <section className="pt-4 border-t border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setTeamScopeMode('state_selected')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
              teamScopeMode === 'state_selected'
                ? 'bg-[#0a192f] text-[#fbbf24]'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Selected State ({currentState.name})
          </button>
          <button
            type="button"
            onClick={() => setTeamScopeMode('all_india')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
              teamScopeMode === 'all_india'
                ? 'bg-[#0a192f] text-[#fbbf24]'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            All India ({publicTeamMembers.length} Members)
          </button>
        </div>

        <OurTeamGeoExplorer
          members={publicTeamMembers}
          variant="light"
          selectedGeography={stateScopedGeo}
          allowCircleFilter={true}
          defaultLayout="state"
          title={
            teamScopeMode === 'state_selected'
              ? `Our Team in ${currentState.name} — State, District, Taluka, Block & Mandal Layouts`
              : 'All-India Approved Our Team — State, District, Taluka, Block & Mandal Layouts'
          }
          subtitle="Verified and Admin-approved candidates across all Kota Group India circles organized by geographical level. Contact numbers and email IDs are strictly protected."
          emptyActionLabel={`Apply for ${currentState.name} Circle`}
          onEmptyAction={() => onSelectTab('registrations')}
        />
      </section>
    </div>
  );
};
