import React, { useMemo, useState } from 'react';
import { GeoLayoutLevel, PublicTeamMember, SelectedGeography } from '../../types';
import { filterPublicTeamMembers, getGeoValueForLayout } from '../../utils/publicOurTeam';
import { OurTeamProfileCard } from './OurTeamProfileCard';
import { Layers, MapPin, Search, ShieldCheck, Users } from 'lucide-react';

interface OurTeamGeoExplorerProps {
  members: PublicTeamMember[];
  variant?: 'light' | 'dark';
  accentColor?: string;
  companyId?: string;
  companyName?: string;
  selectedGeography?: Partial<SelectedGeography>;
  allowCircleFilter?: boolean;
  defaultLayout?: GeoLayoutLevel;
  showHeader?: boolean;
  title?: string;
  subtitle?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
}

const GEO_LAYOUT_TABS: { id: GeoLayoutLevel; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'All Team Members', shortLabel: 'All' },
  { id: 'state', label: 'State Layout', shortLabel: 'State' },
  { id: 'district', label: 'District Layout', shortLabel: 'District' },
  { id: 'taluka', label: 'Taluka Layout', shortLabel: 'Taluka' },
  { id: 'block', label: 'Block Layout', shortLabel: 'Block' },
  { id: 'mandal', label: 'Mandal Layout', shortLabel: 'Mandal' }
];

export const OurTeamGeoExplorer: React.FC<OurTeamGeoExplorerProps> = ({
  members,
  variant = 'light',
  accentColor,
  companyId,
  companyName,
  selectedGeography,
  allowCircleFilter = false,
  defaultLayout = 'all',
  showHeader = true,
  title = 'Approved Our Team — Circle & Geographical Directory',
  subtitle = 'Displaying only Admin-approved candidates organized automatically by circle, state, district, taluka, block, and mandal.',
  emptyActionLabel,
  onEmptyAction
}) => {
  const isDark = variant === 'dark';

  const [activeLayout, setActiveLayout] = useState<GeoLayoutLevel>(defaultLayout);
  const [circleFilter, setCircleFilter] = useState<string>(companyId || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGeoValue, setSelectedGeoValue] = useState<string>('all');

  // Unique circles available in dataset
  const circleOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of members) {
      if (!map.has(m.circleId)) {
        map.set(m.circleId, m.circleName);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [members]);

  // Base filtered members by circle + global selectedGeography + search query (before geo-value drilldown)
  const layoutCandidates = useMemo(() => {
    return filterPublicTeamMembers(members, {
      circleId: companyId || (allowCircleFilter ? circleFilter : 'all'),
      companyName: companyId ? companyName : undefined,
      layoutLevel: activeLayout,
      selectedGeography,
      searchQuery
    });
  }, [members, companyId, companyName, allowCircleFilter, circleFilter, activeLayout, selectedGeography, searchQuery]);

  // Extract distinct geo values for active layout tab
  const geoValues = useMemo(() => {
    if (activeLayout === 'all') return [];
    const set = new Set<string>();
    for (const m of layoutCandidates) {
      const val = getGeoValueForLayout(m, activeLayout);
      if (val) set.add(val);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [layoutCandidates, activeLayout]);

  // Apply specific geo pill selection if chosen
  const finalMembers = useMemo(() => {
    if (activeLayout === 'all' || selectedGeoValue === 'all') {
      return layoutCandidates;
    }
    return layoutCandidates.filter(
      (m) => getGeoValueForLayout(m, activeLayout).toLowerCase() === selectedGeoValue.toLowerCase()
    );
  }, [layoutCandidates, activeLayout, selectedGeoValue]);

  // Grouped view when a specific layout tab (State / District / Taluka / Block / Mandal) is selected
  const groupedSections = useMemo(() => {
    if (activeLayout === 'all') {
      return [{ groupTitle: '', items: finalMembers }];
    }
    const groups = new Map<string, PublicTeamMember[]>();
    for (const m of finalMembers) {
      const key = getGeoValueForLayout(m, activeLayout) || 'Other Jurisdictions';
      const existing = groups.get(key) || [];
      existing.push(m);
      groups.set(key, existing);
    }
    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([groupTitle, items]) => ({ groupTitle, items }));
  }, [finalMembers, activeLayout]);

  const handleLayoutChange = (layout: GeoLayoutLevel) => {
    setActiveLayout(layout);
    setSelectedGeoValue('all');
  };

  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-1.5 ${
                isDark
                  ? 'bg-[#064e3b] text-[#fbbf24] border border-[#fbbf24]/40'
                  : 'bg-blue-50 text-blue-800 border border-blue-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified &amp; Approved Directory</span>
            </span>
            <h3
              className={`text-xl sm:text-2xl font-black font-display ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {title}
            </h3>
            <p className={`text-xs mt-1 ${isDark ? 'text-[#a7f3d0]' : 'text-slate-600'}`}>
              {subtitle}
            </p>
          </div>
          <div
            className={`self-start sm:self-auto px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 ${
              isDark
                ? 'bg-[#064e3b] text-[#fde68a] border border-[#fbbf24]/40'
                : 'bg-slate-100 text-slate-800 border border-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>
              {finalMembers.length} Approved Member{finalMembers.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
      )}

      {/* Geographical 5-Layout Switcher + Search + Circle Selector */}
      <div
        className={`rounded-2xl p-4 space-y-4 ${
          isDark
            ? 'bg-[#064e3b] border border-[#fbbf24]/40 shadow-lg'
            : 'bg-white border border-slate-200 shadow-xs'
        }`}
      >
        {/* Layout Tabs: All | State | District | Taluka | Block | Mandal */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`text-[11px] font-bold uppercase tracking-wider mr-1 inline-flex items-center gap-1 ${
              isDark ? 'text-[#fbbf24]' : 'text-slate-500'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Layout:</span>
          </span>
          {GEO_LAYOUT_TABS.map((tab) => {
            const isActive = activeLayout === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleLayoutChange(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? isDark
                      ? 'bg-[#fbbf24] text-[#022c22] shadow-xs'
                      : 'bg-slate-900 text-white shadow-xs'
                    : isDark
                    ? 'bg-[#022c22] text-[#ecfdf5] border border-emerald-700 hover:border-[#fbbf24]/60'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Search + Optional Circle Filter */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${
                isDark ? 'text-[#fbbf24]' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search approved candidate by name, designation, state, district, taluka, block, or mandal..."
              className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-hidden focus:ring-2 ${
                isDark
                  ? 'bg-[#022c22] border border-emerald-700 text-white placeholder-emerald-300/60 focus:ring-[#fbbf24]'
                  : 'bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white focus:ring-blue-500'
              }`}
            />
          </div>

          {allowCircleFilter && !companyId && (
            <select
              value={circleFilter}
              onChange={(e) => {
                setCircleFilter(e.target.value);
                setSelectedGeoValue('all');
              }}
              aria-label="Filter by Kota Group Circle"
              className={`px-3 py-2 text-xs font-semibold rounded-xl focus:outline-hidden focus:ring-2 md:w-72 ${
                isDark
                  ? 'bg-[#022c22] border border-emerald-700 text-white focus:ring-[#fbbf24]'
                  : 'bg-slate-50 border border-slate-200 text-slate-800 focus:ring-blue-500'
              }`}
            >
              <option value="all">All Kota Group Circles ({circleOptions.length})</option>
              {circleOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Sub-jurisdiction quick chips when viewing State / District / Taluka / Block / Mandal Layout */}
        {activeLayout !== 'all' && geoValues.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedGeoValue('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer transition ${
                selectedGeoValue === 'all'
                  ? isDark
                    ? 'bg-[#fbbf24] text-[#022c22]'
                    : 'bg-blue-700 text-white'
                  : isDark
                  ? 'bg-[#022c22] text-[#a7f3d0] border border-emerald-800 hover:border-[#fbbf24]/50'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All ({geoValues.length})
            </button>
            {geoValues.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setSelectedGeoValue(val)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer transition ${
                  selectedGeoValue === val
                    ? isDark
                      ? 'bg-[#fbbf24] text-[#022c22]'
                      : 'bg-blue-700 text-white'
                    : isDark
                    ? 'bg-[#022c22] text-[#ecfdf5] border border-emerald-800 hover:border-[#fbbf24]/50'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Area */}
      {finalMembers.length === 0 ? (
        <div
          className={`rounded-2xl p-8 sm:p-10 text-center space-y-3 ${
            isDark
              ? 'bg-[#064e3b]/60 border-2 border-dashed border-[#fbbf24]/40 text-white'
              : 'bg-white border border-slate-200 text-slate-800'
          }`}
        >
          <MapPin
            className={`w-9 h-9 mx-auto ${isDark ? 'text-[#fbbf24]' : 'text-slate-300'}`}
          />
          <h4 className="text-base font-bold">
            No Approved Candidates Found for Current Selection
          </h4>
          <p
            className={`text-xs max-w-lg mx-auto leading-relaxed ${
              isDark ? 'text-[#a7f3d0]' : 'text-slate-500'
            }`}
          >
            Only Admin-approved candidates are displayed in Our Team and geographical layouts. Once an application is approved by the Main Admin, the member profile appears here automatically.
          </p>
          {emptyActionLabel && onEmptyAction && (
            <button
              type="button"
              onClick={onEmptyAction}
              className={`mt-2 px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition ${
                isDark
                  ? 'bg-[#fbbf24] text-[#022c22] hover:brightness-105'
                  : 'bg-blue-700 text-white hover:bg-blue-800'
              }`}
            >
              {emptyActionLabel}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSections.map((group) => (
            <div key={group.groupTitle || 'all'} className="space-y-3">
              {group.groupTitle && (
                <div
                  className={`flex items-center justify-between px-4 py-2.5 rounded-xl border ${
                    isDark
                      ? 'bg-[#064e3b]/80 border-[#fbbf24]/30 text-[#fbbf24]'
                      : 'bg-slate-100 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-black">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>
                      {activeLayout.charAt(0).toUpperCase() + activeLayout.slice(1)}: {group.groupTitle}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      isDark
                        ? 'bg-[#022c22] text-[#fde68a] border border-[#fbbf24]/30'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {group.items.length} Approved
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {group.items.map((member) => (
                  <OurTeamProfileCard
                    key={member.id}
                    member={member}
                    variant={variant}
                    accentColor={accentColor}
                    showCircleBadge={!companyId}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
