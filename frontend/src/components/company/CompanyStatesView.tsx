import React, { useState, useMemo, useEffect } from 'react';
import { GeoLayoutLevel, SubCompanyConfig } from '../../types';
import { INDIAN_STATES } from '../../data/indianStates';
import { useApp } from '../../context/AppContext';
import { filterPublicTeamMembers, getGeoValueForLayout } from '../../utils/publicOurTeam';
import { OurTeamProfileCard } from '../common/OurTeamProfileCard';
import { MapPin, Users, Search, Sparkles, Layers } from 'lucide-react';

interface CompanyStatesViewProps {
  company: SubCompanyConfig;
}

export const CompanyStatesView: React.FC<CompanyStatesViewProps> = ({ company }) => {
  const { publicTeamMembers, allStatesData, selectedGeography, setSelectedGeography } = useApp();
  const statesList = allStatesData && allStatesData.length > 0 ? allStatesData : INDIAN_STATES;

  const [stateTypeFilter, setStateTypeFilter] = useState<'all' | 'state' | 'ut'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [geoLayout, setGeoLayout] = useState<GeoLayoutLevel>('state');

  const [selectedStateName, setSelectedStateName] = useState<string>(() => {
    if (selectedGeography?.state) {
      const match = statesList.find((s) => s.name.toLowerCase() === selectedGeography.state.toLowerCase());
      if (match) return match.name;
    }
    return statesList[0]?.name || 'Andhra Pradesh';
  });

  // Keep in sync if selectedGeography changes from the common menu bar
  useEffect(() => {
    if (selectedGeography?.state) {
      const match = statesList.find((s) => s.name.toLowerCase() === selectedGeography.state.toLowerCase());
      if (match && match.name !== selectedStateName) {
        setSelectedStateName(match.name);
      }
    }
  }, [selectedGeography?.state, statesList]);

  const selectedState = statesList.find((s) => s.name === selectedStateName) || statesList[0];

  const [selectedPCId, setSelectedPCId] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedAssembly, setSelectedAssembly] = useState<string>('all');
  const [selectedTaluka, setSelectedTaluka] = useState<string>('all');

  // Filtered states list for switcher
  const filteredStates = useMemo(() => {
    return statesList.filter((st) => {
      if (stateTypeFilter === 'state' && st.type === 'ut') return false;
      if (stateTypeFilter === 'ut' && st.type !== 'ut') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = st.name.toLowerCase().includes(q);
        const matchesCode = st.code.toLowerCase().includes(q);
        const matchesCapital = st.capital?.toLowerCase().includes(q);
        return matchesName || matchesCode || matchesCapital;
      }
      return true;
    });
  }, [statesList, stateTypeFilter, searchQuery]);

  // Active Parliamentary Constituency object if selected
  const activePC = selectedPCId !== 'all' ? selectedState.parliamentaryConstituencies.find((pc) => pc.id === selectedPCId) : null;

  // Available districts for chosen state / PC
  const availableDistricts = activePC
    ? activePC.districts
    : Array.from(new Set(selectedState.parliamentaryConstituencies.flatMap((pc) => pc.districts)));

  // Available assembly constituencies
  const availableAssemblies = activePC
    ? activePC.assemblyConstituencies
    : Array.from(new Set(selectedState.parliamentaryConstituencies.flatMap((pc) => pc.assemblyConstituencies)));

  // Available talukas
  const availableTalukas = activePC && activePC.talukas
    ? activePC.talukas
    : Array.from(new Set(selectedState.parliamentaryConstituencies.flatMap((pc) => pc.talukas || [])));

  // State-specific theme styling
  const stateThemeColor = selectedState.themeColor || '#0284c7';

  // Find approved team members matching this circle, state, and active layout/filters
  const stateMembers = useMemo(() => {
    const base = filterPublicTeamMembers(publicTeamMembers, {
      circleId: company.id,
      companyName: company.name,
      layoutLevel: geoLayout,
      stateFilter: selectedState.name,
      districtFilter: selectedDistrict !== 'all' ? selectedDistrict : undefined,
      selectedGeography: {
        parliamentaryConstituency: selectedPCId !== 'all' && activePC ? activePC.name : undefined,
        assemblyConstituency: selectedAssembly !== 'all' ? selectedAssembly : undefined,
        taluka: selectedTaluka !== 'all' ? selectedTaluka : undefined
      }
    });
    return base;
  }, [
    publicTeamMembers,
    company.id,
    company.name,
    geoLayout,
    selectedState.name,
    selectedDistrict,
    selectedPCId,
    activePC,
    selectedAssembly,
    selectedTaluka
  ]);

  const groupedByGeo = useMemo(() => {
    if (geoLayout === 'all' || geoLayout === 'state') {
      return [{ label: '', items: stateMembers }];
    }
    const groups = new Map<string, typeof stateMembers>();
    for (const m of stateMembers) {
      const key = getGeoValueForLayout(m, geoLayout) || selectedState.name;
      const list = groups.get(key) || [];
      list.push(m);
      groups.set(key, list);
    }
    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, items]) => ({ label, items }));
  }, [stateMembers, geoLayout, selectedState.name]);

  const handleSyncToGlobal = () => {
    setSelectedGeography({
      state: selectedState.name,
      parliamentaryConstituency: activePC ? activePC.name : '',
      assemblyConstituency: selectedAssembly !== 'all' ? selectedAssembly : '',
      taluka: selectedTaluka !== 'all' ? selectedTaluka : ''
    });
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Title */}
      <div className="text-center mb-8">
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 ${company.themeColor.badge}`}>
          Constituency & Territory Directory
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title">
          India-Wide Geographical Master Directory
        </h2>
        <p className="mt-2 text-sm text-slate-600 max-w-2xl mx-auto">
          Explore all 28 States and 8 Union Territories of India, parliamentary constituencies, assembly constituencies, and assigned grassroots partners across {company.name}.
        </p>
      </div>

      {/* State Switcher Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Select Indian State / Union Territory ({filteredStates.length} shown)
            </label>
            <p className="text-[11px] text-slate-500">Official 28 States & 8 Union Territories database</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Pills */}
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setStateTypeFilter('all')}
                className={`px-2.5 py-1 rounded-md transition ${
                  stateTypeFilter === 'all' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All (36)
              </button>
              <button
                type="button"
                onClick={() => setStateTypeFilter('state')}
                className={`px-2.5 py-1 rounded-md transition ${
                  stateTypeFilter === 'state' ? 'bg-white text-blue-700 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                28 States
              </button>
              <button
                type="button"
                onClick={() => setStateTypeFilter('ut')}
                className={`px-2.5 py-1 rounded-md transition ${
                  stateTypeFilter === 'ut' ? 'bg-white text-purple-700 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                8 UTs
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search state/UT..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 w-36 sm:w-44 bg-slate-50 focus:bg-white"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto pr-1">
          {filteredStates.map((st) => {
            const isSelected = selectedState.name === st.name;
            return (
              <button
                key={st.code}
                onClick={() => {
                  setSelectedStateName(st.name);
                  setSelectedPCId('all');
                  setSelectedDistrict('all');
                  setSelectedAssembly('all');
                  setSelectedTaluka('all');
                }}
                style={{
                  borderColor: isSelected ? st.themeColor : undefined,
                  backgroundColor: isSelected ? `${st.themeColor}15` : undefined,
                  color: isSelected ? st.themeColor : undefined
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition flex items-center gap-1.5 ${
                  isSelected
                    ? 'border-2 shadow-xs'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{st.name}</span>
                <span className={`text-[10px] px-1 py-0.2 rounded font-mono ${st.type === 'ut' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'}`}>
                  {st.code}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Sub-filters based on selected state */}
      <div
        className="rounded-2xl border-2 p-6 sm:p-8 mb-10 transition-colors shadow-xs"
        style={{
          borderColor: `${stateThemeColor}40`,
          backgroundColor: `${stateThemeColor}05`
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded text-white"
                style={{ backgroundColor: stateThemeColor }}
              >
                {selectedState.type === 'ut' ? 'Union Territory' : 'State Layout'}: {selectedState.name}
              </span>
              {selectedState.capital && (
                <span className="text-xs text-slate-600 font-medium">
                  Capital: {selectedState.capital}
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900 mt-2 font-serif-title">
              Constituency Drill-Down & Verification
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Total Parliamentary Seats Mapped:</span>
              <span className="text-sm font-bold text-slate-900 font-mono">
                {selectedState.parliamentaryConstituencies.length} Constituencies
              </span>
            </div>
            <button
              type="button"
              onClick={handleSyncToGlobal}
              className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition"
              title="Set this selection as active in the common menu bar"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apply to Common Bar</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Parliamentary Constituency Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              1. Parliamentary Constituency:
            </label>
            <select
              value={selectedPCId}
              onChange={(e) => {
                setSelectedPCId(e.target.value);
                setSelectedDistrict('all');
                setSelectedAssembly('all');
                setSelectedTaluka('all');
              }}
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="all">All Parliamentary Constituencies</option>
              {selectedState.parliamentaryConstituencies.map((pc) => (
                <option key={pc.id} value={pc.id}>
                  {pc.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Districts Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              2. Relevant District:
            </label>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="all">All Districts</option>
              {availableDistricts.map((dst) => (
                <option key={dst} value={dst}>
                  {dst}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Assembly Constituency Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              3. Assembly Constituency:
            </label>
            <select
              value={selectedAssembly}
              onChange={(e) => setSelectedAssembly(e.target.value)}
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="all">All Assembly Constituencies</option>
              {availableAssemblies.map((asmb) => (
                <option key={asmb} value={asmb}>
                  {asmb}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Taluka / Mandal Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              4. Taluka / Mandal:
            </label>
            <select
              value={selectedTaluka}
              onChange={(e) => setSelectedTaluka(e.target.value)}
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="all">All Talukas / Mandals</option>
              {availableTalukas.map((tlk) => (
                <option key={tlk} value={tlk}>
                  {tlk}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Corresponding Approved Our Team Information across State / District / Taluka / Block / Mandal Layouts */}
      <div className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h4 className="text-lg font-bold text-slate-900 font-serif-title flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span>Approved Our Team in {selectedState.name}</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {stateMembers.length} verified member(s) organized by geographical layout
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-500 px-1.5 inline-flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              <span>View:</span>
            </span>
            {(
              [
                { id: 'state', label: 'State Layout' },
                { id: 'district', label: 'District Layout' },
                { id: 'taluka', label: 'Taluka Layout' },
                { id: 'block', label: 'Block Layout' },
                { id: 'mandal', label: 'Mandal Layout' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGeoLayout(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  geoLayout === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {stateMembers.length > 0 ? (
          <div className="space-y-6">
            {groupedByGeo.map((group) => (
              <div key={group.label || 'state'} className="space-y-3">
                {group.label && (
                  <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-900">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" />
                      <span>
                        {geoLayout.charAt(0).toUpperCase() + geoLayout.slice(1)}: {group.label}
                      </span>
                    </span>
                    <span className="text-[11px] font-bold text-slate-600">
                      {group.items.length} Approved
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {group.items.map((member) => (
                    <OurTeamProfileCard
                      key={member.id}
                      member={member}
                      variant="light"
                      accentColor={stateThemeColor}
                      showCircleBadge={false}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center max-w-lg mx-auto">
            <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <h5 className="text-sm font-semibold text-slate-800">
              No Approved Team Member currently listed for this geographical layout
            </h5>
            <p className="text-xs text-slate-500 mt-1">
              Applicants from {selectedState.name} may apply via Registrations. Upon Main Admin approval, verified appointments appear here automatically without contact number exposure.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
