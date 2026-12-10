import React, { useState } from 'react';
import { PublicTeamMember } from '../../types';
import { ShieldCheck, MapPin, Building2, MessageSquareQuote, Edit3 } from 'lucide-react';

interface OurTeamProfileCardProps {
  member: PublicTeamMember;
  variant?: 'light' | 'dark';
  accentColor?: string;
  showCircleBadge?: boolean;
  isAdminLoggedIn?: boolean;
  onEdit?: () => void;
}

const FALLBACK_AVATAR = './assets/aistudio/kg_log_5b02f426.jpeg';

export const OurTeamProfileCard: React.FC<OurTeamProfileCardProps> = ({
  member,
  variant = 'light',
  accentColor,
  showCircleBadge = true,
  isAdminLoggedIn = false,
  onEdit
}) => {
  const [imgSrc, setImgSrc] = useState<string>(member.photoUrl || FALLBACK_AVATAR);

  const isDark = variant === 'dark';

  const geoItems: { label: string; value: string }[] = [];
  if (member.state) geoItems.push({ label: 'State', value: member.state });
  if (member.district) geoItems.push({ label: 'District', value: member.district });
  if (member.taluka) geoItems.push({ label: 'Taluka', value: member.taluka });
  if (member.block && member.block !== member.taluka) {
    geoItems.push({ label: 'Block', value: member.block });
  }
  if (member.mandal && member.mandal !== member.taluka && member.mandal !== member.block) {
    geoItems.push({ label: 'Mandal', value: member.mandal });
  }

  return (
    <article
      className={`rounded-2xl overflow-hidden transition-all flex flex-col justify-between ${
        isDark
          ? 'bg-[#022c22] border border-[#fbbf24]/40 shadow-lg hover:border-[#fbbf24]'
          : 'bg-white border border-slate-200 shadow-xs hover:shadow-md'
      }`}
    >
      {/* Top Status Bar (Non-PII ID & Approval Verification Only) */}
      <div
        className={`px-4 py-2 flex items-center justify-between gap-2 text-[11px] ${
          isDark
            ? 'bg-[#064e3b] text-[#fde68a] border-b border-emerald-800/80'
            : 'bg-slate-900 text-white'
        }`}
        style={!isDark && accentColor ? { backgroundColor: accentColor } : undefined}
      >
        <span className="font-mono font-bold truncate opacity-90">{member.recordCode}</span>
        <span
          className={`inline-flex items-center gap-1 font-bold shrink-0 ${
            isDark ? 'text-emerald-300' : 'text-emerald-300'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{member.badgeLabel}</span>
        </span>
      </div>

      {/* Main Content: Photo Left | Name, Designation & Optional Intro Right */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-start gap-3.5 sm:gap-4">
          {/* Candidate Photo on the Left */}
          <div
            className={`w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden shrink-0 border-2 ${
              isDark ? 'border-[#fbbf24] bg-[#064e3b]' : 'border-slate-200 bg-slate-100'
            }`}
          >
            <img
              src={imgSrc}
              alt={member.fullName}
              onError={() => {
                if (imgSrc !== FALLBACK_AVATAR) setImgSrc(FALLBACK_AVATAR);
              }}
              className="w-full h-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Candidate Details on the Right */}
          <div className="flex-1 min-w-0 space-y-1.5">
            <h3
              className={`text-sm sm:text-base font-black leading-snug break-words ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {member.fullName}
            </h3>

            <p
              className={`text-xs font-bold leading-snug ${
                isDark ? 'text-[#fde68a]' : 'text-blue-700'
              }`}
            >
              {member.designation}
            </p>

            {showCircleBadge && (
              <div
                className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md max-w-full ${
                  isDark
                    ? 'bg-[#064e3b] text-[#a7f3d0] border border-emerald-700/70'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                <Building2 className="w-3 h-3 shrink-0" />
                <span className="truncate">{member.circleName}</span>
              </div>
            )}

            {member.message && (
              <div
                className={`mt-1.5 pt-1.5 border-t text-[11px] leading-relaxed flex items-start gap-1.5 ${
                  isDark
                    ? 'border-emerald-800/70 text-[#ecfdf5]/90'
                    : 'border-slate-100 text-slate-600'
                }`}
              >
                <MessageSquareQuote
                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                    isDark ? 'text-[#fbbf24]' : 'text-slate-400'
                  }`}
                />
                <p className="line-clamp-3 break-words">{member.message}</p>
              </div>
            )}
          </div>
        </div>

        {/* Geographical Organization Strip (State / District / Taluka / Block / Mandal) */}
        <div
          className={`rounded-xl p-2.5 text-[11px] ${
            isDark
              ? 'bg-[#064e3b]/60 border border-emerald-800/80 text-[#a7f3d0]'
              : 'bg-slate-50 border border-slate-100 text-slate-600'
          }`}
        >
          <div className="flex items-start gap-1.5">
            <MapPin
              className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                isDark ? 'text-[#fbbf24]' : 'text-slate-400'
              }`}
            />
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {geoItems.map((item) => (
                <span key={`${item.label}-${item.value}`} className="inline-flex items-center gap-1">
                  <span className="opacity-75">{item.label}:</span>
                  <strong className={isDark ? 'text-white' : 'text-slate-800'}>
                    {item.value}
                  </strong>
                </span>
              ))}
              {member.parliamentaryConstituency && (
                <span className="inline-flex items-center gap-1">
                  <span className="opacity-75">PC:</span>
                  <strong className={isDark ? 'text-white' : 'text-slate-800'}>
                    {member.parliamentaryConstituency}
                  </strong>
                </span>
              )}
              {member.assemblyConstituency && (
                <span className="inline-flex items-center gap-1">
                  <span className="opacity-75">AC:</span>
                  <strong className={isDark ? 'text-white' : 'text-slate-800'}>
                    {member.assemblyConstituency}
                  </strong>
                </span>
              )}
            </div>
          </div>

          {isAdminLoggedIn && onEdit && (
            <div className="mt-2 pt-2 border-t border-emerald-800/40 flex justify-end">
              <button
                type="button"
                onClick={onEdit}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                  isDark
                    ? 'bg-[#022c22] text-[#fbbf24] border border-[#fbbf24]/40 hover:bg-emerald-950'
                    : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Edit3 className="w-3 h-3" />
                <span>Admin Edit</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
