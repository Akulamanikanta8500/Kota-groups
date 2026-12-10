import React, { useMemo, useState } from 'react';
import { GeoLayoutLevel, PartnerCategory, SubCompanyConfig } from '../../types';
import { useApp } from '../../context/AppContext';
import { filterPublicTeamMembers, getGeoValueForLayout } from '../../utils/publicOurTeam';
import { OurTeamProfileCard } from '../common/OurTeamProfileCard';
import { Award, Layers, MapPin, Search, ShieldCheck } from 'lucide-react';

interface CompanyOurTeamProps {
  company: SubCompanyConfig;
}

const GEO_LAYOUTS: { id: GeoLayoutLevel; label: string }[] = [
  { id: 'all', label: 'All Approved' },
  { id: 'state', label: 'State Layout' },
  { id: 'district', label: 'District Layout' },
  { id: 'taluka', label: 'Taluka Layout' },
  { id: 'block', label: 'Block Layout' },
  { id: 'mandal', label: 'Mandal Layout' }
];

export const CompanyOurTeam: React.FC<CompanyOurTeamProps> = ({ company }) => {
  const { publicTeamMembers, selectedGeography } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | PartnerCategory>('all');
  const [layoutLevel, setLayoutLevel] = useState<GeoLayoutLevel>('all');
  const [selectedGeoValue, setSelectedGeoValue] = useState<string>('all');

  // Approved members belonging to this circle across all approval workflows
  const circleMembers = useMemo(() => {
    const base = filterPublicTeamMembers(publicTeamMembers, {
      circleId: company.id,
      companyName: company.name,
      layoutLevel,
      selectedGeography,
      searchQuery
    });
    if (categoryFilter === 'all') return base;
    return base.filter((m) => m.partnerCategory === categoryFilter);
  }, [publicTeamMembers, company.id, company.name, layoutLevel, selectedGeography, searchQuery, categoryFilter]);

  const geoValues = useMemo(() => {
    if (layoutLevel === 'all') return [];
    const values = new Set<string>();
    for (const m of circleMembers) {
      const val = getGeoValueForLayout(m, layoutLevel);
      if (val) values.add(val);
    }
    return Array.from(values).sort((a, b) => a.localeCompare(b));
  }, [circleMembers, layoutLevel]);

  const displayedMembers = useMemo(() => {
    if (layoutLevel === 'all' || selectedGeoValue === 'all') return circleMembers;
    return circleMembers.filter(
      (m) => getGeoValueForLayout(m, layoutLevel).toLowerCase() === selectedGeoValue.toLowerCase()
    );
  }, [circleMembers, layoutLevel, selectedGeoValue]);

  const groupedSections = useMemo(() => {
    if (layoutLevel === 'all') {
      return [{ groupTitle: '', items: displayedMembers }];
    }
    const groups = new Map<string, typeof displayedMembers>();
    for (const m of displayedMembers) {
      const key = getGeoValueForLayout(m, layoutLevel) || 'Assigned Circle';
      const list = groups.get(key) || [];
      list.push(m);
      groups.set(key, list);
    }
    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([groupTitle, items]) => ({ groupTitle, items }));
  }, [displayedMembers, layoutLevel]);

  return (
    <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white p-1 flex items-center justify-center">
          <img
            src={company.logoImage || '/assets/aistudio/logo__constraction_81dd36b5.jpeg'}
            alt={`${company.name} Logo`}
            className="w-full h-full object-contain"
          />
        </div>
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 ${company.themeColor.badge}`}>
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Accredited Leadership &amp; Approved Team</span>
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-serif-title">
          Our Approved Partners &amp; Team — {company.shortName || company.name}
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto">
          Only candidates vetted and approved by the Main Admin are displayed here, organized across State, District, Taluka, Block, and Mandal layouts.
        </p>
      </div>

      {/* Geographical Layout Switcher + Category Filter + Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs mb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1 inline-flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Geographical Layout:</span>
          </span>
          {GEO_LAYOUTS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setLayoutLevel(tab.id);
                setSelectedGeoValue('all');
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg whitespace-nowrap transition cursor-pointer ${
                layoutLevel === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, designation, state, district, block, or mandal..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Partner Level Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'All Levels' },
              { id: 'state', label: 'State' },
              { id: 'parliamentary', label: 'Parliamentary' },
              { id: 'assembly', label: 'Assembly' },
              { id: 'taluka', label: 'Taluka / Mandal' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id as 'all' | PartnerCategory)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition cursor-pointer ${
                  categoryFilter === tab.id
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {layoutLevel !== 'all' && geoValues.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
            <button
              type="button"
              onClick={() => setSelectedGeoValue('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                selectedGeoValue === 'all'
                  ? 'bg-blue-700 text-white'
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
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                  selectedGeoValue === val
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Approved Team Cards Grid */}
      {displayedMembers.length > 0 ? (
        <div className="space-y-6">
          {groupedSections.map((group) => (
            <div key={group.groupTitle || 'all'} className="space-y-3">
              {group.groupTitle && (
                <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-900">
                  <span className="text-xs sm:text-sm font-bold flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-blue-700" />
                    <span>
                      {layoutLevel.charAt(0).toUpperCase() + layoutLevel.slice(1)}: {group.groupTitle}
                    </span>
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200">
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
                    showCircleBadge={false}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
          <Award className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-base font-semibold text-slate-800">No Approved Team Members in this View Yet</h4>
          <p className="text-xs text-slate-500 mt-1">
            Applications are reviewed by the Main Admin. Once approved, team members will appear here automatically.
          </p>
        </div>
      )}
    </div>
  );
};
