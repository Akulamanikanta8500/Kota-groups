import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { getTalukasForAssembly } from '../../data/indianStates';
import {
  MapPin,
  ChevronDown,
  X,
  Search,
  Check,
  Building,
  Vote,
  Compass,
  RotateCcw,
  Sparkles,
  Layers,
  Map,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

interface GeographicalDropdownBarProps {
  /** Visual variant:
   * - 'navbar': Fits directly into company menu bars as a dedicated [STATE] button and quick selector
   * - 'compact': A pill button that opens a popup/drawer
   * - 'banner': Full horizontal cascading bar
   * - 'embedded': Inline card for registration forms
   */
  variant?: 'navbar' | 'compact' | 'banner' | 'embedded';
  companyThemeColor?: string;
  onLocationSelected?: (geo: {
    state: string;
    parliamentaryConstituency: string;
    assemblyConstituency: string;
    taluka: string;
  }) => void;
  className?: string;
}

export const GeographicalDropdownBar: React.FC<GeographicalDropdownBarProps> = ({
  variant = 'navbar',
  companyThemeColor,
  onLocationSelected,
  className = ''
}) => {
  const { selectedGeography, setSelectedGeography, clearGeography, allStatesData } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [stateSearch, setStateSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'state' | 'ut'>('all');
  const [activeTabTier, setActiveTabTier] = useState<'state' | 'pc' | 'ac' | 'taluka'>('state');
  const [showAppliedToast, setShowAppliedToast] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click when in popup mode
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        if (variant !== 'embedded' && variant !== 'banner') {
          setIsOpen(false);
        }
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, variant]);

  // Derived current state object
  const currentStateObj = useMemo(() => {
    if (!selectedGeography.state) return null;
    return allStatesData.find(
      (s) => s.name.toLowerCase() === selectedGeography.state.toLowerCase()
    ) || null;
  }, [allStatesData, selectedGeography.state]);

  // Derived PCs in current state
  const availablePCs = useMemo(() => {
    if (!currentStateObj) return [];
    return currentStateObj.parliamentaryConstituencies || [];
  }, [currentStateObj]);

  // Derived current PC object
  const currentPCObj = useMemo(() => {
    if (!selectedGeography.parliamentaryConstituency || !currentStateObj) return null;
    return (
      availablePCs.find(
        (p) =>
          p.name.toLowerCase() === selectedGeography.parliamentaryConstituency.toLowerCase() ||
          p.id.toLowerCase() === selectedGeography.parliamentaryConstituency.toLowerCase()
      ) || null
    );
  }, [availablePCs, currentStateObj, selectedGeography.parliamentaryConstituency]);

  // Derived ACs in current PC
  const availableACs = useMemo(() => {
    if (!currentPCObj) return [];
    return currentPCObj.assemblyConstituencies || [];
  }, [currentPCObj]);

  // Derived Talukas / Blocks / Mandals in current AC
  const availableTalukas = useMemo(() => {
    if (!selectedGeography.state || !selectedGeography.parliamentaryConstituency || !selectedGeography.assemblyConstituency) {
      return [];
    }
    return getTalukasForAssembly(
      selectedGeography.state,
      selectedGeography.parliamentaryConstituency,
      selectedGeography.assemblyConstituency
    );
  }, [
    selectedGeography.state,
    selectedGeography.parliamentaryConstituency,
    selectedGeography.assemblyConstituency
  ]);

  // Filtered States/UTs for search
  const filteredStates = useMemo(() => {
    return allStatesData.filter((item) => {
      // Type filter
      if (filterType === 'state' && item.type === 'ut') return false;
      if (filterType === 'ut' && item.type !== 'ut') return false;

      // Text search
      if (!stateSearch.trim()) return true;
      const q = stateSearch.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchCode = item.code.toLowerCase().includes(q);
      const matchPC = item.parliamentaryConstituencies.some((pc) =>
        pc.name.toLowerCase().includes(q)
      );
      return matchName || matchCode || matchPC;
    });
  }, [allStatesData, filterType, stateSearch]);

  // Selection handlers with strict cascading reset logic
  const handleSelectState = (stateName: string) => {
    setSelectedGeography({
      state: stateName,
      parliamentaryConstituency: '',
      assemblyConstituency: '',
      taluka: ''
    });
    setActiveTabTier('pc');
    triggerSelectionCallback({
      state: stateName,
      parliamentaryConstituency: '',
      assemblyConstituency: '',
      taluka: ''
    });
    // Ensure that each State menu item navigates to the correct State-specific projects and company page
    window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: 'states' }));
  };

  const handleSelectPC = (pcName: string) => {
    setSelectedGeography({
      parliamentaryConstituency: pcName,
      assemblyConstituency: '',
      taluka: ''
    });
    setActiveTabTier('ac');
    triggerSelectionCallback({
      state: selectedGeography.state,
      parliamentaryConstituency: pcName,
      assemblyConstituency: '',
      taluka: ''
    });
  };

  const handleSelectAC = (acName: string) => {
    setSelectedGeography({
      assemblyConstituency: acName,
      taluka: ''
    });
    setActiveTabTier('taluka');
    triggerSelectionCallback({
      state: selectedGeography.state,
      parliamentaryConstituency: selectedGeography.parliamentaryConstituency,
      assemblyConstituency: acName,
      taluka: ''
    });
  };

  const handleSelectTaluka = (talukaName: string) => {
    setSelectedGeography({
      taluka: talukaName
    });
    triggerSelectionCallback({
      state: selectedGeography.state,
      parliamentaryConstituency: selectedGeography.parliamentaryConstituency,
      assemblyConstituency: selectedGeography.assemblyConstituency,
      taluka: talukaName
    });
    setShowAppliedToast(true);
    setTimeout(() => setShowAppliedToast(false), 3000);
  };

  const triggerSelectionCallback = (geo: {
    state: string;
    parliamentaryConstituency: string;
    assemblyConstituency: string;
    taluka: string;
  }) => {
    if (onLocationSelected) {
      onLocationSelected(geo);
    }
  };

  const handleClearAll = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    clearGeography();
    setActiveTabTier('state');
    if (onLocationSelected) {
      onLocationSelected({
        state: '',
        parliamentaryConstituency: '',
        assemblyConstituency: '',
        taluka: ''
      });
    }
  };

  const hasAnySelection = Boolean(
    selectedGeography.state ||
    selectedGeography.parliamentaryConstituency ||
    selectedGeography.assemblyConstituency ||
    selectedGeography.taluka
  );

  const isComplete = Boolean(
    selectedGeography.state &&
    selectedGeography.parliamentaryConstituency &&
    selectedGeography.assemblyConstituency &&
    selectedGeography.taluka
  );

  // =========================================================================
  // RENDER: EMBEDDED OR BANNER (Full horizontal bar or card)
  // =========================================================================
  if (variant === 'banner' || variant === 'embedded') {
    return (
      <div
        className={`w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-4 text-white shadow-xl ${className}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Compass className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                National Geographical Dropdown Selection
              </h4>
              <p className="text-[11px] text-slate-400">
                All 28 Indian States & 8 Union Territories · Interconnected Cascading Dropdowns
              </p>
            </div>
          </div>

          {hasAnySelection && (
            <button
              onClick={handleClearAll}
              className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1 transition px-2 py-1 rounded bg-slate-800/80 hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Location</span>
            </button>
          )}
        </div>

        {/* 4 Cascading Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-3">
          {/* 1. STATE / UT */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 flex items-center justify-between">
              <span>1. STATE / UT</span>
              <span className="text-[9px] text-amber-400">28 States + 8 UTs</span>
            </label>
            <select
              value={selectedGeography.state}
              onChange={(e) => handleSelectState(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 hover:border-amber-500 focus:border-amber-400 text-xs text-white rounded-xl px-3 py-2 focus:outline-hidden transition"
            >
              <option value="">-- Select State / UT --</option>
              <optgroup label="Indian States (28)">
                {allStatesData
                  .filter((s) => s.type !== 'ut')
                  .map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name} ({s.code})
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Union Territories (8)">
                {allStatesData
                  .filter((s) => s.type === 'ut')
                  .map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name} (UT)
                    </option>
                  ))}
              </optgroup>
            </select>
          </div>

          {/* 2. PARLIAMENTARY CONSTITUENCY */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 flex items-center justify-between">
              <span>2. PARLIAMENTARY CONSTITUENCY</span>
              {availablePCs.length > 0 && (
                <span className="text-[9px] text-cyan-400">{availablePCs.length} Available</span>
              )}
            </label>
            <select
              value={selectedGeography.parliamentaryConstituency}
              onChange={(e) => handleSelectPC(e.target.value)}
              disabled={!selectedGeography.state}
              className={`w-full bg-slate-950 border text-xs text-white rounded-xl px-3 py-2 focus:outline-hidden transition ${
                !selectedGeography.state
                  ? 'border-slate-800 text-slate-600 cursor-not-allowed opacity-60'
                  : 'border-slate-700 hover:border-cyan-500 focus:border-cyan-400'
              }`}
            >
              <option value="">
                {!selectedGeography.state ? 'First Select State...' : '-- Select Parliamentary Constituency --'}
              </option>
              {availablePCs.map((pc) => (
                <option key={pc.id || pc.name} value={pc.name}>
                  {pc.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3. ASSEMBLY CONSTITUENCY */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 flex items-center justify-between">
              <span>3. ASSEMBLY CONSTITUENCY</span>
              {availableACs.length > 0 && (
                <span className="text-[9px] text-emerald-400">{availableACs.length} Available</span>
              )}
            </label>
            <select
              value={selectedGeography.assemblyConstituency}
              onChange={(e) => handleSelectAC(e.target.value)}
              disabled={!selectedGeography.parliamentaryConstituency}
              className={`w-full bg-slate-950 border text-xs text-white rounded-xl px-3 py-2 focus:outline-hidden transition ${
                !selectedGeography.parliamentaryConstituency
                  ? 'border-slate-800 text-slate-600 cursor-not-allowed opacity-60'
                  : 'border-slate-700 hover:border-emerald-500 focus:border-emerald-400'
              }`}
            >
              <option value="">
                {!selectedGeography.parliamentaryConstituency
                  ? 'First Select Parliamentary...'
                  : '-- Select Assembly Constituency --'}
              </option>
              {availableACs.map((ac) => (
                <option key={ac} value={ac}>
                  {ac}
                </option>
              ))}
            </select>
          </div>

          {/* 4. TALUKA / BLOCK / MANDAL */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 flex items-center justify-between">
              <span>4. TALUKA / BLOCK / MANDAL</span>
              {availableTalukas.length > 0 && (
                <span className="text-[9px] text-amber-400">{availableTalukas.length} Areas</span>
              )}
            </label>
            <select
              value={selectedGeography.taluka}
              onChange={(e) => handleSelectTaluka(e.target.value)}
              disabled={!selectedGeography.assemblyConstituency}
              className={`w-full bg-slate-950 border text-xs text-white rounded-xl px-3 py-2 focus:outline-hidden transition ${
                !selectedGeography.assemblyConstituency
                  ? 'border-slate-800 text-slate-600 cursor-not-allowed opacity-60'
                  : 'border-slate-700 hover:border-amber-500 focus:border-amber-400'
              }`}
            >
              <option value="">
                {!selectedGeography.assemblyConstituency
                  ? 'First Select Assembly...'
                  : '-- Select Taluka / Block / Mandal --'}
              </option>
              {availableTalukas.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Hierarchy Breadcrumb */}
        {hasAnySelection && (
          <div className="mt-3 pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 text-slate-300 font-medium">
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>Selected:</span>
              </span>
              {selectedGeography.state && (
                <span className="px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 font-semibold border border-slate-700">
                  {selectedGeography.state}
                </span>
              )}
              {selectedGeography.parliamentaryConstituency && (
                <>
                  <ChevronRight className="w-3 h-3 text-slate-600" />
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 font-semibold border border-slate-700">
                    {selectedGeography.parliamentaryConstituency} (PC)
                  </span>
                </>
              )}
              {selectedGeography.assemblyConstituency && (
                <>
                  <ChevronRight className="w-3 h-3 text-slate-600" />
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-emerald-300 font-semibold border border-slate-700">
                    {selectedGeography.assemblyConstituency} (AC)
                  </span>
                </>
              )}
              {selectedGeography.taluka && (
                <>
                  <ChevronRight className="w-3 h-3 text-slate-600" />
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold">
                    {selectedGeography.taluka}
                  </span>
                </>
              )}
            </div>

            {isComplete && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800">
                <Check className="w-3 h-3" />
                <span>Hierarchy Complete</span>
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER: NAVBAR / COMPACT (Standard Corporate & Circle Menu Bar Dropdown)
  // =========================================================================
  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* Dedicated STATE Menu Bar Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer select-none ${
          selectedGeography.state
            ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 ring-2 ring-amber-300 shadow-md font-black hover:brightness-105'
            : 'bg-slate-900 hover:bg-slate-800 text-amber-400 border border-amber-500/40 hover:border-amber-400 shadow-xs'
        }`}
        title="India-Wide Geographical Dropdown System: Click to select State, Parliamentary, Assembly, and Taluka/Mandal"
      >
        <span className="text-sm">🗺️</span>
        <span className="tracking-wide">STATE</span>
        {selectedGeography.state ? (
          <span className="hidden sm:inline-block max-w-[120px] truncate font-extrabold text-[11px] bg-slate-950/20 px-1.5 py-0.5 rounded text-slate-950 border border-slate-950/20">
            {selectedGeography.state}
          </span>
        ) : (
          <span className="text-[10px] text-amber-300/80 font-normal hidden lg:inline">
            (28 States + 8 UTs)
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Interactive Dropdown Panel (Responsive Modal / Floating Menu) */}
      {isOpen && (
        <div
          className="fixed inset-x-2 top-16 sm:absolute sm:inset-auto sm:left-0 sm:top-full sm:mt-2 w-auto sm:w-[480px] md:w-[620px] max-w-[95vw] bg-slate-950 border border-amber-500/50 rounded-2xl shadow-2xl z-50 overflow-hidden text-slate-100 flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150 font-sans"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-yellow-950 px-4 py-3 border-b border-amber-800/50 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-amber-500 text-slate-950 font-bold">
                <MapPin className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <span>INDIA GEOGRAPHICAL SYSTEM</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold">
                    28 States + 8 UTs
                  </span>
                </h3>
                <p className="text-[11px] text-slate-300">
                  Select State → Parliamentary → Assembly → Taluka / Mandal
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {hasAnySelection && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-2 py-1 text-[11px] text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition flex items-center gap-1 cursor-pointer"
                  title="Clear all geographical selections"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Hierarchy Breadcrumb Bar */}
          <div className="bg-slate-900/90 px-3 py-2 border-b border-slate-800 flex flex-wrap items-center gap-1 text-[11px] shrink-0">
            <span className="text-slate-400 font-semibold flex items-center gap-1">
              <Compass className="w-3 h-3 text-amber-400" />
              <span>Location:</span>
            </span>

            {/* State Badge */}
            <button
              type="button"
              onClick={() => setActiveTabTier('state')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer transition ${
                selectedGeography.state
                  ? activeTabTier === 'state'
                    ? 'bg-amber-500 text-slate-950 ring-1 ring-amber-300'
                    : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                  : 'text-slate-500 italic'
              }`}
            >
              {selectedGeography.state || '1. State'}
            </button>

            <span className="text-slate-600">›</span>

            {/* PC Badge */}
            <button
              type="button"
              disabled={!selectedGeography.state}
              onClick={() => setActiveTabTier('pc')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition ${
                selectedGeography.parliamentaryConstituency
                  ? activeTabTier === 'pc'
                    ? 'bg-cyan-500 text-slate-950 ring-1 ring-cyan-300 cursor-pointer'
                    : 'bg-slate-800 text-cyan-300 hover:bg-slate-700 cursor-pointer'
                  : selectedGeography.state
                  ? 'text-cyan-400/70 hover:text-cyan-300 cursor-pointer'
                  : 'text-slate-600 cursor-not-allowed italic'
              }`}
            >
              {selectedGeography.parliamentaryConstituency || '2. Parliamentary'}
            </button>

            <span className="text-slate-600">›</span>

            {/* AC Badge */}
            <button
              type="button"
              disabled={!selectedGeography.parliamentaryConstituency}
              onClick={() => setActiveTabTier('ac')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition ${
                selectedGeography.assemblyConstituency
                  ? activeTabTier === 'ac'
                    ? 'bg-emerald-500 text-slate-950 ring-1 ring-emerald-300 cursor-pointer'
                    : 'bg-slate-800 text-emerald-300 hover:bg-slate-700 cursor-pointer'
                  : selectedGeography.parliamentaryConstituency
                  ? 'text-emerald-400/70 hover:text-emerald-300 cursor-pointer'
                  : 'text-slate-600 cursor-not-allowed italic'
              }`}
            >
              {selectedGeography.assemblyConstituency || '3. Assembly'}
            </button>

            <span className="text-slate-600">›</span>

            {/* Taluka Badge */}
            <button
              type="button"
              disabled={!selectedGeography.assemblyConstituency}
              onClick={() => setActiveTabTier('taluka')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition ${
                selectedGeography.taluka
                  ? activeTabTier === 'taluka'
                    ? 'bg-yellow-400 text-slate-950 ring-1 ring-yellow-200 cursor-pointer'
                    : 'bg-slate-800 text-yellow-300 hover:bg-slate-700 cursor-pointer'
                  : selectedGeography.assemblyConstituency
                  ? 'text-yellow-400/70 hover:text-yellow-300 cursor-pointer'
                  : 'text-slate-600 cursor-not-allowed italic'
              }`}
            >
              {selectedGeography.taluka || '4. Taluka/Mandal'}
            </button>
          </div>

          {/* Tier Navigation Tabs */}
          <div className="flex border-b border-slate-800 bg-slate-950 text-xs shrink-0">
            <button
              type="button"
              onClick={() => setActiveTabTier('state')}
              className={`flex-1 py-2 text-center font-bold border-b-2 transition flex items-center justify-center gap-1 cursor-pointer ${
                activeTabTier === 'state'
                  ? 'border-amber-400 text-amber-300 bg-amber-950/20'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>1. State / UT</span>
              <span className="text-[10px] px-1 rounded bg-slate-800 text-slate-300">
                {allStatesData.length}
              </span>
            </button>

            <button
              type="button"
              disabled={!selectedGeography.state}
              onClick={() => setActiveTabTier('pc')}
              className={`flex-1 py-2 text-center font-bold border-b-2 transition flex items-center justify-center gap-1 ${
                !selectedGeography.state
                  ? 'border-transparent text-slate-600 cursor-not-allowed'
                  : activeTabTier === 'pc'
                  ? 'border-cyan-400 text-cyan-300 bg-cyan-950/20 cursor-pointer'
                  : 'border-transparent text-slate-400 hover:text-slate-200 cursor-pointer'
              }`}
            >
              <span>2. Parliamentary</span>
              {availablePCs.length > 0 && (
                <span className="text-[10px] px-1 rounded bg-slate-800 text-slate-300">
                  {availablePCs.length}
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={!selectedGeography.parliamentaryConstituency}
              onClick={() => setActiveTabTier('ac')}
              className={`flex-1 py-2 text-center font-bold border-b-2 transition flex items-center justify-center gap-1 ${
                !selectedGeography.parliamentaryConstituency
                  ? 'border-transparent text-slate-600 cursor-not-allowed'
                  : activeTabTier === 'ac'
                  ? 'border-emerald-400 text-emerald-300 bg-emerald-950/20 cursor-pointer'
                  : 'border-transparent text-slate-400 hover:text-slate-200 cursor-pointer'
              }`}
            >
              <span>3. Assembly</span>
              {availableACs.length > 0 && (
                <span className="text-[10px] px-1 rounded bg-slate-800 text-slate-300">
                  {availableACs.length}
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={!selectedGeography.assemblyConstituency}
              onClick={() => setActiveTabTier('taluka')}
              className={`flex-1 py-2 text-center font-bold border-b-2 transition flex items-center justify-center gap-1 ${
                !selectedGeography.assemblyConstituency
                  ? 'border-transparent text-slate-600 cursor-not-allowed'
                  : activeTabTier === 'taluka'
                  ? 'border-yellow-400 text-yellow-300 bg-yellow-950/20 cursor-pointer'
                  : 'border-transparent text-slate-400 hover:text-slate-200 cursor-pointer'
              }`}
            >
              <span>4. Mandal / Taluk</span>
              {availableTalukas.length > 0 && (
                <span className="text-[10px] px-1 rounded bg-slate-800 text-slate-300">
                  {availableTalukas.length}
                </span>
              )}
            </button>
          </div>

          {/* Tier Content Body */}
          <div className="p-3 overflow-y-auto flex-1 min-h-[220px] max-h-[360px] space-y-3">
            {/* TIER 1: STATE / UT */}
            {activeTabTier === 'state' && (
              <div className="space-y-3">
                {/* Search & Filter pills */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={stateSearch}
                      onChange={(e) => setStateSearch(e.target.value)}
                      placeholder="Search State or UT name..."
                      className="w-full bg-slate-900 border border-slate-700 text-xs text-white pl-8 pr-3 py-1.5 rounded-xl focus:outline-hidden focus:border-amber-400 transition"
                    />
                    {stateSearch && (
                      <button
                        onClick={() => setStateSearch('')}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-xl border border-slate-800 text-[11px] shrink-0">
                    <button
                      type="button"
                      onClick={() => setFilterType('all')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                        filterType === 'all'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      All (36)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterType('state')}
                      className={`px-2 py-1 rounded-lg font-bold transition cursor-pointer ${
                        filterType === 'state'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      28 States
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterType('ut')}
                      className={`px-2 py-1 rounded-lg font-bold transition cursor-pointer ${
                        filterType === 'ut'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      8 UTs
                    </button>
                  </div>
                </div>

                {/* State Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[250px] overflow-y-auto pr-1">
                  {filteredStates.map((st) => {
                    const isSelected = selectedGeography.state.toLowerCase() === st.name.toLowerCase();
                    return (
                      <button
                        key={st.code}
                        type="button"
                        onClick={() => handleSelectState(st.name)}
                        className={`text-left p-2 rounded-xl text-xs font-semibold transition border flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300 ring-1 ring-amber-400'
                            : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-850'
                        }`}
                      >
                        <div className="truncate pr-1">
                          <div className="font-bold truncate text-[11px] sm:text-xs text-white">
                            {st.name}
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1">
                            <span className="uppercase font-mono text-[9px] px-1 rounded bg-slate-800">
                              {st.code}
                            </span>
                            <span>{st.type === 'ut' ? 'UT' : 'State'}</span>
                          </div>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TIER 2: PARLIAMENTARY CONSTITUENCY */}
            {activeTabTier === 'pc' && (
              <div className="space-y-3">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span>
                    Select Parliamentary Constituency for{' '}
                    <strong className="text-amber-300">{selectedGeography.state}</strong>:
                  </span>
                  <span className="text-cyan-400 font-bold">{availablePCs.length} Available</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-1">
                  {availablePCs.map((pc) => {
                    const isSelected =
                      selectedGeography.parliamentaryConstituency.toLowerCase() === pc.name.toLowerCase();
                    return (
                      <button
                        key={pc.id || pc.name}
                        type="button"
                        onClick={() => handleSelectPC(pc.name)}
                        className={`text-left p-2.5 rounded-xl text-xs font-semibold transition border flex items-start justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-950/40 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400'
                            : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-850'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-white text-xs">{pc.name}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {pc.assemblyConstituencies.length} Assembly Constituencies
                          </div>
                          {pc.districts && pc.districts.length > 0 && (
                            <div className="text-[9px] text-slate-500 truncate max-w-[180px]">
                              Districts: {pc.districts.join(', ')}
                            </div>
                          )}
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TIER 3: ASSEMBLY CONSTITUENCY */}
            {activeTabTier === 'ac' && (
              <div className="space-y-3">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span>
                    Select Assembly Constituency in{' '}
                    <strong className="text-cyan-300">
                      {selectedGeography.parliamentaryConstituency}
                    </strong>
                    :
                  </span>
                  <span className="text-emerald-400 font-bold">{availableACs.length} Available</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-1">
                  {availableACs.map((ac) => {
                    const isSelected =
                      selectedGeography.assemblyConstituency.toLowerCase() === ac.toLowerCase();
                    return (
                      <button
                        key={ac}
                        type="button"
                        onClick={() => handleSelectAC(ac)}
                        className={`text-left p-2.5 rounded-xl text-xs font-semibold transition border flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-950/40 border-emerald-400 text-emerald-300 ring-1 ring-emerald-400'
                            : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-850'
                        }`}
                      >
                        <span className="font-bold text-white text-xs truncate pr-1">{ac}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TIER 4: TALUKA / BLOCK / MANDAL */}
            {activeTabTier === 'taluka' && (
              <div className="space-y-3">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span>
                    Select Taluka / Block / Mandal for{' '}
                    <strong className="text-emerald-300">
                      {selectedGeography.assemblyConstituency}
                    </strong>
                    :
                  </span>
                  <span className="text-yellow-400 font-bold">
                    {availableTalukas.length} Administrative Units
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-1">
                  {availableTalukas.map((taluka) => {
                    const isSelected =
                      selectedGeography.taluka.toLowerCase() === taluka.toLowerCase();
                    return (
                      <button
                        key={taluka}
                        type="button"
                        onClick={() => handleSelectTaluka(taluka)}
                        className={`text-left p-2.5 rounded-xl text-xs font-semibold transition border flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-yellow-400/20 border-yellow-400 text-yellow-300 ring-1 ring-yellow-400'
                            : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-850'
                        }`}
                      >
                        <span className="font-bold text-white text-xs truncate pr-1">{taluka}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-yellow-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="bg-slate-900 px-4 py-2.5 border-t border-slate-800 flex items-center justify-between shrink-0 text-xs">
            {showAppliedToast ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1.5 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Geographical Hierarchy Saved & Applied!</span>
              </span>
            ) : isComplete ? (
              <span className="text-slate-300 text-[11px] font-semibold">
                ✓ Full 4-Tier Geographical Selection Active
              </span>
            ) : (
              <span className="text-slate-400 text-[11px]">
                Click each tier above to refine your location.
              </span>
            )}

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition cursor-pointer shadow-sm"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
