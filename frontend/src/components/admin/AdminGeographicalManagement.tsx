import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { IndianStateData, ParliamentaryConstituencyData } from '../../types';
import { getTalukasForAssembly } from '../../data/indianStates';
import {
  MapPin,
  Search,
  Plus,
  Edit2,
  Trash2,
  RotateCcw,
  Download,
  Check,
  X,
  Building,
  Vote,
  Compass,
  Layers,
  ChevronRight,
  AlertCircle,
  FileText,
  Save,
  CheckCircle2
} from 'lucide-react';

export const AdminGeographicalManagement: React.FC = () => {
  const {
    allStatesData,
    updateGeographyRecord,
    addGeographyRecord,
    deleteGeographyRecord,
    resetGeographyToMaster,
    selectedGeography,
    setSelectedGeography
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'state' | 'ut'>('all');
  const [selectedStateCode, setSelectedStateCode] = useState<string>('KA');
  const [selectedPCId, setSelectedPCId] = useState<string>('');
  const [selectedACName, setSelectedACName] = useState<string>('');

  // Modals / Editing states
  const [editingState, setEditingState] = useState<IndianStateData | null>(null);
  const [editingPC, setEditingPC] = useState<{ stateCode: string; pc: ParliamentaryConstituencyData } | null>(null);
  const [editingAC, setEditingAC] = useState<{ stateCode: string; pcId: string; oldName: string; newName: string } | null>(null);
  const [editingTaluka, setEditingTaluka] = useState<{ stateCode: string; pcId: string; acName: string; talukas: string[] } | null>(null);
  const [newTalukaInput, setNewTalukaInput] = useState('');

  // New Record Forms
  const [showAddPCModal, setShowAddPCModal] = useState(false);
  const [newPCName, setNewPCName] = useState('');
  const [newPCDistricts, setNewPCDistricts] = useState('');
  const [newPCAssemblies, setNewPCAssemblies] = useState('');
  const [newPCTalukas, setNewPCTalukas] = useState('');

  const [showAddACModal, setShowAddACModal] = useState(false);
  const [newACName, setNewACName] = useState('');
  const [newACTalukas, setNewACTalukas] = useState('');

  // Flash message
  const [flashMessage, setFlashMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setFlashMessage(msg);
    setTimeout(() => setFlashMessage(null), 4000);
  };

  // Summary Metrics
  const metrics = useMemo(() => {
    const statesCount = allStatesData.filter((s) => s.type !== 'ut').length;
    const utsCount = allStatesData.filter((s) => s.type === 'ut').length;
    const totalPCs = allStatesData.reduce((acc, s) => acc + s.parliamentaryConstituencies.length, 0);
    const totalACs = allStatesData.reduce(
      (acc, s) =>
        acc +
        s.parliamentaryConstituencies.reduce((pAcc, p) => pAcc + p.assemblyConstituencies.length, 0),
      0
    );
    return { statesCount, utsCount, totalPCs, totalACs };
  }, [allStatesData]);

  // Active selected state object
  const activeState = useMemo(() => {
    return allStatesData.find((s) => s.code === selectedStateCode) || allStatesData[0];
  }, [allStatesData, selectedStateCode]);

  // Active selected PC object
  const activePC = useMemo(() => {
    if (!activeState) return null;
    return (
      activeState.parliamentaryConstituencies.find(
        (p) => p.id === selectedPCId || p.name === selectedPCId
      ) || activeState.parliamentaryConstituencies[0] || null
    );
  }, [activeState, selectedPCId]);

  // Active AC talukas list
  const activeACTalukas = useMemo(() => {
    if (!activeState || !activePC || !selectedACName) return [];
    return getTalukasForAssembly(activeState.name, activePC.name, selectedACName);
  }, [activeState, activePC, selectedACName]);

  // Filtered States list based on search and type
  const filteredStates = useMemo(() => {
    return allStatesData.filter((item) => {
      if (filterType === 'state' && item.type === 'ut') return false;
      if (filterType === 'ut' && item.type !== 'ut') return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchState = item.name.toLowerCase().includes(q) || item.code.toLowerCase().includes(q);
      const matchPC = item.parliamentaryConstituencies.some((pc) =>
        pc.name.toLowerCase().includes(q)
      );
      const matchAC = item.parliamentaryConstituencies.some((pc) =>
        pc.assemblyConstituencies.some((ac) => ac.toLowerCase().includes(q))
      );
      return matchState || matchPC || matchAC;
    });
  }, [allStatesData, filterType, searchQuery]);

  // Export database to JSON
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(allStatesData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `kota_india_geography_master_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    notify('Complete 28 States + 8 UTs geographical master database exported!');
  };

  // Add new PC handler
  const handleSaveNewPC = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeState || !newPCName.trim()) {
      alert('Please enter a Parliamentary Constituency name.');
      return;
    }
    const pcId = `${activeState.code}-${String(activeState.parliamentaryConstituencies.length + 1).padStart(2, '0')}`;
    const districts = newPCDistricts
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);
    const assemblyConstituencies = newPCAssemblies
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);
    const talukas = newPCTalukas
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const newPC: ParliamentaryConstituencyData = {
      id: pcId,
      name: newPCName.trim(),
      districts: districts.length > 0 ? districts : [activeState.name],
      assemblyConstituencies: assemblyConstituencies.length > 0 ? assemblyConstituencies : [`${newPCName} Assembly`],
      talukas: talukas.length > 0 ? talukas : [`${newPCName} Mandal`]
    };

    const updatedState: IndianStateData = {
      ...activeState,
      parliamentaryConstituencies: [...activeState.parliamentaryConstituencies, newPC]
    };

    updateGeographyRecord(updatedState);
    setSelectedPCId(pcId);
    setShowAddPCModal(false);
    setNewPCName('');
    setNewPCDistricts('');
    setNewPCAssemblies('');
    setNewPCTalukas('');
    notify(`Parliamentary Constituency "${newPC.name}" successfully added to ${activeState.name}!`);
  };

  // Add new AC handler
  const handleSaveNewAC = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeState || !activePC || !newACName.trim()) {
      alert('Please enter an Assembly Constituency name.');
      return;
    }

    const talukaList = newACTalukas
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const updatedMapping = {
      ...(activePC.assemblyMapping || {}),
      [newACName.trim()]: talukaList.length > 0 ? talukaList : [`${newACName.trim()} Mandal`]
    };

    const updatedPCs = activeState.parliamentaryConstituencies.map((pc) => {
      if (pc.id === activePC.id || pc.name === activePC.name) {
        return {
          ...pc,
          assemblyConstituencies: Array.from(new Set([...pc.assemblyConstituencies, newACName.trim()])),
          assemblyMapping: updatedMapping
        };
      }
      return pc;
    });

    updateGeographyRecord({
      ...activeState,
      parliamentaryConstituencies: updatedPCs
    });

    setSelectedACName(newACName.trim());
    setShowAddACModal(false);
    setNewACName('');
    setNewACTalukas('');
    notify(`Assembly Constituency "${newACName.trim()}" added to ${activePC.name}!`);
  };

  // Edit PC details
  const handleSaveEditPC = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPC) return;

    const updatedPCs = activeState.parliamentaryConstituencies.map((pc) => {
      if (pc.id === editingPC.pc.id) {
        return editingPC.pc;
      }
      return pc;
    });

    updateGeographyRecord({
      ...activeState,
      parliamentaryConstituencies: updatedPCs
    });

    setEditingPC(null);
    notify(`Parliamentary Constituency "${editingPC.pc.name}" updated successfully!`);
  };

  // Save AC Talukas edit
  const handleSaveTalukaList = () => {
    if (!editingTaluka || !activeState || !activePC) return;

    const updatedMapping = {
      ...(activePC.assemblyMapping || {}),
      [editingTaluka.acName]: editingTaluka.talukas
    };

    const updatedPCs = activeState.parliamentaryConstituencies.map((pc) => {
      if (pc.id === activePC.id || pc.name === activePC.name) {
        return {
          ...pc,
          assemblyMapping: updatedMapping
        };
      }
      return pc;
    });

    updateGeographyRecord({
      ...activeState,
      parliamentaryConstituencies: updatedPCs
    });

    setEditingTaluka(null);
    notify(`Taluka / Mandal mapping for "${editingTaluka.acName}" updated successfully!`);
  };

  const handleAddTalukaTag = () => {
    if (!newTalukaInput.trim() || !editingTaluka) return;
    setEditingTaluka({
      ...editingTaluka,
      talukas: Array.from(new Set([...editingTaluka.talukas, newTalukaInput.trim()]))
    });
    setNewTalukaInput('');
  };

  const handleRemoveTalukaTag = (tagToRemove: string) => {
    if (!editingTaluka) return;
    setEditingTaluka({
      ...editingTaluka,
      talukas: editingTaluka.talukas.filter((t) => t !== tagToRemove)
    });
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner & Quick Metrics */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Compass className="w-5 h-5" />
              </span>
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                Main Admin Control Panel
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
              INDIA-WIDE GEOGRAPHICAL MASTER MANAGEMENT
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Official centralized geographical hierarchy for ALL Kota Group India company circles.
              Manage all 28 States and 8 Union Territories, Parliamentary Constituencies, Assembly
              Constituencies, and mapped Talukas / Blocks / Mandals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold border border-slate-700 transition cursor-pointer"
              title="Export complete database to JSON"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={() => {
                if (
                  confirm(
                    'Are you sure you want to reset all geographical records to the official master dataset? Any custom edits will be reverted.'
                  )
                ) {
                  resetGeographyToMaster();
                  notify('Geographical database restored to official 28 States + 8 UTs master standards.');
                }
              }}
              className="flex items-center gap-1.5 px-3 py-2 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/60 rounded-xl text-xs font-bold transition cursor-pointer"
              title="Reset to official baseline"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset to Master</span>
            </button>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-800/80">
          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <div className="text-[10px] font-bold uppercase text-slate-400">Indian States</div>
            <div className="text-xl sm:text-2xl font-black text-amber-400 mt-0.5">
              {metrics.statesCount} <span className="text-xs text-slate-400 font-normal">/ 28</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">All 28 Official States</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <div className="text-[10px] font-bold uppercase text-slate-400">Union Territories</div>
            <div className="text-xl sm:text-2xl font-black text-cyan-400 mt-0.5">
              {metrics.utsCount} <span className="text-xs text-slate-400 font-normal">/ 8</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">All 8 Official UTs</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <div className="text-[10px] font-bold uppercase text-slate-400">Parliamentary (PCs)</div>
            <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-0.5">
              {metrics.totalPCs}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Mapped Constituencies</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <div className="text-[10px] font-bold uppercase text-slate-400">Assembly (ACs)</div>
            <div className="text-xl sm:text-2xl font-black text-purple-400 mt-0.5">
              {metrics.totalACs}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">With Talukas & Mandals</div>
          </div>
        </div>
      </div>

      {/* Flash Message */}
      {flashMessage && (
        <div className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{flashMessage}</span>
        </div>
      )}

      {/* Main 3-Column Hierarchical Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* =========================================================================
            COLUMN 1: STATES & UNION TERRITORIES (3 Cols on desktop)
            ========================================================================= */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col h-[680px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <span>1. STATES & UTS</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 font-bold">
                  {filteredStates.length}
                </span>
              </h3>
              <p className="text-[11px] text-slate-500">Select to inspect or edit hierarchy</p>
            </div>
          </div>

          {/* Search & Filter pills */}
          <div className="py-2.5 space-y-2 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search state, PC, AC..."
                className="w-full text-xs pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-slate-50"
              />
            </div>

            <div className="flex items-center gap-1 text-[11px]">
              <button
                onClick={() => setFilterType('all')}
                className={`flex-1 py-1 rounded-lg font-bold text-center transition cursor-pointer ${
                  filterType === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All (36)
              </button>
              <button
                onClick={() => setFilterType('state')}
                className={`flex-1 py-1 rounded-lg font-bold text-center transition cursor-pointer ${
                  filterType === 'state'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                States (28)
              </button>
              <button
                onClick={() => setFilterType('ut')}
                className={`flex-1 py-1 rounded-lg font-bold text-center transition cursor-pointer ${
                  filterType === 'ut'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                UTs (8)
              </button>
            </div>
          </div>

          {/* List of States */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {filteredStates.map((st) => {
              const isSelected = st.code === selectedStateCode;
              return (
                <button
                  key={st.code}
                  onClick={() => {
                    setSelectedStateCode(st.code);
                    setSelectedPCId('');
                    setSelectedACName('');
                  }}
                  className={`w-full text-left p-2.5 rounded-xl text-xs font-medium transition border flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-400 text-slate-900 ring-2 ring-amber-300 font-bold'
                      : 'border-slate-100 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="truncate">
                    <div className="text-xs text-slate-900 font-bold truncate">{st.name}</div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span className="font-mono bg-slate-100 px-1 rounded text-slate-700 text-[9px] font-bold">
                        {st.code}
                      </span>
                      <span>{st.type === 'ut' ? 'Union Territory' : 'State'}</span>
                      <span>·</span>
                      <span>{st.parliamentaryConstituencies.length} PCs</span>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? 'text-amber-600 translate-x-0.5' : 'text-slate-300'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            COLUMN 2: PARLIAMENTARY CONSTITUENCIES (PCs) (4 Cols on desktop)
            ========================================================================= */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col h-[680px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <span>2. PARLIAMENTARY (PCs)</span>
                {activeState && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-cyan-100 text-cyan-800 font-bold">
                    {activeState.name}
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-500">
                {activeState?.parliamentaryConstituencies.length || 0} Constituencies recorded
              </p>
            </div>

            <button
              onClick={() => setShowAddPCModal(true)}
              className="flex items-center gap-1 px-2.5 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-bold transition cursor-pointer shadow-xs"
              title="Add a new Parliamentary Constituency"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add PC</span>
            </button>
          </div>

          {/* PC Cards List */}
          <div className="flex-1 overflow-y-auto space-y-2 mt-3 pr-1">
            {activeState?.parliamentaryConstituencies.map((pc) => {
              const isSelected = activePC && (activePC.id === pc.id || activePC.name === pc.name);
              return (
                <div
                  key={pc.id || pc.name}
                  onClick={() => {
                    setSelectedPCId(pc.id || pc.name);
                    setSelectedACName('');
                  }}
                  className={`p-3 rounded-xl border text-xs transition cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-50/60 border-cyan-400 ring-2 ring-cyan-200 font-medium'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                        <span>{pc.name}</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 font-mono text-slate-600">
                          {pc.id}
                        </span>
                      </div>
                      <div className="text-[10px] text-cyan-700 font-semibold mt-1">
                        {pc.assemblyConstituencies.length} Assembly Constituencies
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPC({ stateCode: activeState.code, pc: { ...pc } });
                        }}
                        className="p-1 text-slate-400 hover:text-cyan-700 rounded hover:bg-slate-100 transition"
                        title="Edit PC details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {pc.districts && pc.districts.length > 0 && (
                    <div className="text-[10px] text-slate-500 mt-2 pt-1.5 border-t border-slate-100 truncate">
                      <strong>Districts:</strong> {pc.districts.join(', ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            COLUMN 3: ASSEMBLY CONSTITUENCIES & TALUKA MAPPING (5 Cols on desktop)
            ========================================================================= */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col h-[680px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <span>3. ASSEMBLY & TALUKAS</span>
                {activePC && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold truncate max-w-[120px]">
                    {activePC.name}
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-500">
                {activePC?.assemblyConstituencies.length || 0} ACs · Mandals mapped
              </p>
            </div>

            {activePC && (
              <button
                onClick={() => setShowAddACModal(true)}
                className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition cursor-pointer shadow-xs"
                title="Add a new Assembly Constituency"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add AC</span>
              </button>
            )}
          </div>

          {/* AC List */}
          <div className="flex-1 overflow-y-auto space-y-2 mt-3 pr-1">
            {!activePC ? (
              <div className="text-center py-12 text-slate-400 text-xs italic">
                Select a Parliamentary Constituency to view its Assembly Constituencies.
              </div>
            ) : (
              activePC.assemblyConstituencies.map((ac) => {
                const talukasForThisAC = getTalukasForAssembly(activeState.name, activePC.name, ac);
                const isSelected = selectedACName === ac;

                return (
                  <div
                    key={ac}
                    className={`p-3 rounded-xl border text-xs transition ${
                      isSelected
                        ? 'bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-200'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-slate-900 text-xs sm:text-sm">{ac}</span>
                      <button
                        onClick={() => {
                          setSelectedACName(ac);
                          setEditingTaluka({
                            stateCode: activeState.code,
                            pcId: activePC.id,
                            acName: ac,
                            talukas: [...talukasForThisAC]
                          });
                        }}
                        className="px-2 py-0.5 rounded-md bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                        title="Edit mapped Talukas / Mandals for this Assembly Constituency"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit Mandals</span>
                      </button>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-100">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Mapped Talukas / Mandals ({talukasForThisAC.length}):
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {talukasForThisAC.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          MODAL 1: ADD NEW PARLIAMENTARY CONSTITUENCY
          ========================================================================= */}
      {showAddPCModal && activeState && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-900">
                Add Parliamentary Constituency to {activeState.name}
              </h3>
              <button
                onClick={() => setShowAddPCModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewPC} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Constituency Name (Official):
                </label>
                <input
                  type="text"
                  required
                  value={newPCName}
                  onChange={(e) => setNewPCName(e.target.value)}
                  placeholder="e.g. Bangalore South"
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Districts Covered (comma-separated):
                </label>
                <input
                  type="text"
                  value={newPCDistricts}
                  onChange={(e) => setNewPCDistricts(e.target.value)}
                  placeholder="e.g. Bengaluru Urban, Ramanagara"
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Assembly Constituencies (comma-separated):
                </label>
                <textarea
                  rows={2}
                  value={newPCAssemblies}
                  onChange={(e) => setNewPCAssemblies(e.target.value)}
                  placeholder="e.g. Jayanagar, Basavanagudi, Padmanabha Nagar"
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Default Talukas / Mandals (comma-separated):
                </label>
                <input
                  type="text"
                  value={newPCTalukas}
                  onChange={(e) => setNewPCTalukas(e.target.value)}
                  placeholder="e.g. Bangalore South Taluk, Anekal"
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddPCModal(false)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-black shadow-xs"
                >
                  Save Constituency
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: ADD NEW ASSEMBLY CONSTITUENCY
          ========================================================================= */}
      {showAddACModal && activePC && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-900">
                Add Assembly Constituency to {activePC.name}
              </h3>
              <button
                onClick={() => setShowAddACModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewAC} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Assembly Constituency Name:
                </label>
                <input
                  type="text"
                  required
                  value={newACName}
                  onChange={(e) => setNewACName(e.target.value)}
                  placeholder="e.g. Jayanagar"
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Mapped Talukas / Mandals (comma-separated):
                </label>
                <textarea
                  rows={3}
                  value={newACTalukas}
                  onChange={(e) => setNewACTalukas(e.target.value)}
                  placeholder="e.g. Jayanagar 4th Block Circle, JP Nagar Ward, Tilak Nagar"
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddACModal(false)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-xs"
                >
                  Save Assembly Constituency
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: EDIT TALUKA / MANDAL MAPPING FOR AN AC
          ========================================================================= */}
      {editingTaluka && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Manage Mandals / Talukas for:
                </h3>
                <p className="text-xs text-emerald-700 font-bold">{editingTaluka.acName}</p>
              </div>
              <button
                onClick={() => setEditingTaluka(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              {/* Add Taluka Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTalukaInput}
                  onChange={(e) => setNewTalukaInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTalukaTag();
                    }
                  }}
                  placeholder="Type new Taluka / Mandal name and press Add..."
                  className="flex-1 p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={handleAddTalukaTag}
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  Add
                </button>
              </div>

              {/* Tag List */}
              <div className="border border-slate-200 rounded-xl p-3 max-h-[220px] overflow-y-auto space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Current Mapped Units ({editingTaluka.talukas.length}):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {editingTaluka.talukas.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
                    >
                      <span>{t}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTalukaTag(t)}
                        className="text-slate-400 hover:text-rose-600 p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTaluka(null)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveTalukaList}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 4: EDIT PARLIAMENTARY CONSTITUENCY (PC)
          ========================================================================= */}
      {editingPC && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-900">
                Edit Parliamentary Constituency: {editingPC.pc.name}
              </h3>
              <button
                onClick={() => setEditingPC(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditPC} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Constituency Name:</label>
                <input
                  type="text"
                  required
                  value={editingPC.pc.name}
                  onChange={(e) =>
                    setEditingPC({
                      ...editingPC,
                      pc: { ...editingPC.pc, name: e.target.value }
                    })
                  }
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Districts (comma-separated):
                </label>
                <input
                  type="text"
                  value={editingPC.pc.districts.join(', ')}
                  onChange={(e) =>
                    setEditingPC({
                      ...editingPC,
                      pc: {
                        ...editingPC.pc,
                        districts: e.target.value.split(',').map((d) => d.trim()).filter(Boolean)
                      }
                    })
                  }
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingPC(null)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-black shadow-xs"
                >
                  Update PC
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
