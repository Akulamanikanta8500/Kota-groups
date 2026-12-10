import React from 'react';
import { KECT_ALL_36_STATES_UT } from '../../data/kectStatesAndPcs';

export interface KectGeoValue {
  state: string;
  district: string;
  parliamentaryConstituency: string;
  assemblyConstituency: string;
  mandal: string;
  village: string;
}

interface KectGeographySelectorProps {
  value: KectGeoValue;
  onChange: (next: KectGeoValue) => void;
  visibleFields?: Array<keyof KectGeoValue>;
}

export const KectGeographySelector: React.FC<KectGeographySelectorProps> = ({
  value,
  onChange,
  visibleFields = ['state', 'district', 'parliamentaryConstituency', 'assemblyConstituency', 'mandal', 'village']
}) => {
  const selectedStateObj =
    KECT_ALL_36_STATES_UT.find((s) => s.name === value.state) || KECT_ALL_36_STATES_UT[0];

  const pcs = selectedStateObj.parliamentaryConstituencies;
  const selectedPcObj =
    pcs.find((p) => p.name === value.parliamentaryConstituency) || pcs[0];

  const districts = Array.from(
    new Set(pcs.flatMap((p) => p.districts))
  );
  const assemblies = selectedPcObj?.assemblyConstituencies || [];
  const mandals = selectedPcObj?.talukas || [];
  const villages = selectedPcObj?.villages || [];

  const handleStateChange = (newState: string) => {
    const st = KECT_ALL_36_STATES_UT.find((s) => s.name === newState) || KECT_ALL_36_STATES_UT[0];
    const firstPc = st.parliamentaryConstituencies[0];
    onChange({
      state: st.name,
      parliamentaryConstituency: firstPc?.name || '',
      district: firstPc?.districts[0] || '',
      assemblyConstituency: firstPc?.assemblyConstituencies[0] || '',
      mandal: firstPc?.talukas[0] || '',
      village: firstPc?.villages[0] || ''
    });
  };

  const handlePcChange = (newPc: string) => {
    const pc = pcs.find((p) => p.name === newPc) || pcs[0];
    onChange({
      ...value,
      parliamentaryConstituency: pc?.name || newPc,
      district: pc?.districts[0] || value.district,
      assemblyConstituency: pc?.assemblyConstituencies[0] || '',
      mandal: pc?.talukas[0] || '',
      village: pc?.villages[0] || ''
    });
  };

  const show = (f: keyof KectGeoValue) => visibleFields.includes(f);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
      {show('state') && (
        <div>
          <label className="block text-amber-300 font-medium mb-1">State / Union Territory *</label>
          <select
            value={value.state}
            onChange={(e) => handleStateChange(e.target.value)}
            className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
          >
            {KECT_ALL_36_STATES_UT.map((s) => (
              <option key={s.code} value={s.name}>
                {s.name} ({s.type})
              </option>
            ))}
          </select>
        </div>
      )}

      {show('district') && (
        <div>
          <label className="block text-amber-300 font-medium mb-1">District *</label>
          <select
            value={districts.includes(value.district) ? value.district : ''}
            onChange={(e) => onChange({ ...value, district: e.target.value })}
            className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
          >
            {!districts.includes(value.district) && value.district && (
              <option value={value.district}>{value.district}</option>
            )}
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      )}

      {show('parliamentaryConstituency') && (
        <div>
          <label className="block text-amber-300 font-medium mb-1">Parliamentary Constituency *</label>
          <select
            value={value.parliamentaryConstituency}
            onChange={(e) => handlePcChange(e.target.value)}
            className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
          >
            {pcs.map((pc) => (
              <option key={pc.code} value={pc.name}>
                {pc.number}. {pc.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {show('assemblyConstituency') && (
        <div>
          <label className="block text-amber-300 font-medium mb-1">Assembly Constituency *</label>
          <select
            value={value.assemblyConstituency}
            onChange={(e) => onChange({ ...value, assemblyConstituency: e.target.value })}
            className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
          >
            {assemblies.map((ac) => (
              <option key={ac} value={ac}>
                {ac}
              </option>
            ))}
          </select>
        </div>
      )}

      {show('mandal') && (
        <div>
          <label className="block text-amber-300 font-medium mb-1">Taluka / Block / Mandal *</label>
          <select
            value={value.mandal}
            onChange={(e) => onChange({ ...value, mandal: e.target.value })}
            className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
          >
            {!mandals.includes(value.mandal) && value.mandal && (
              <option value={value.mandal}>{value.mandal}</option>
            )}
            {mandals.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      )}

      {show('village') && (
        <div>
          <label className="block text-amber-300 font-medium mb-1">Village / Gram Panchayat *</label>
          <select
            value={villages.includes(value.village) ? value.village : '__custom__'}
            onChange={(e) => {
              if (e.target.value !== '__custom__') {
                onChange({ ...value, village: e.target.value });
              }
            }}
            className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
          >
            {villages.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
            <option value="__custom__">Enter Specific Village / Gram Panchayat...</option>
          </select>
          {(!villages.includes(value.village) || value.village === '') && (
            <input
              type="text"
              placeholder="Enter Village / Gram Panchayat name"
              value={value.village}
              onChange={(e) => onChange({ ...value, village: e.target.value })}
              className="mt-1.5 w-full min-h-[38px] px-3 py-1.5 bg-black/50 border border-amber-700/60 rounded-lg text-amber-100"
            />
          )}
        </div>
      )}
    </div>
  );
};
