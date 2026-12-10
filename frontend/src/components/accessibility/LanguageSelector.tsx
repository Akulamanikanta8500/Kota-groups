import React from 'react';
import { Globe, Loader2 } from 'lucide-react';
import { useLanguageVoice } from '../../context/LanguageVoiceContext';

interface LanguageSelectorProps {
  variant?: 'emerald' | 'light' | 'dark' | 'kect';
  compact?: boolean;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'emerald',
  compact = false,
  className = ''
}) => {
  const {
    languages,
    selectedLang,
    currentLanguage,
    setSelectedLang,
    isExcludedCircle,
    isTranslatingDom
  } = useLanguageVoice();

  if (isExcludedCircle) return null;

  const variantClasses: Record<NonNullable<LanguageSelectorProps['variant']>, string> = {
    emerald:
      'bg-[#064e3b] hover:bg-[#065f46] text-[#fefce8] border-[#10b981]/50 focus:ring-[#fbbf24]',
    light:
      'bg-white hover:bg-slate-50 text-slate-900 border-slate-300 shadow-sm focus:ring-emerald-600',
    dark:
      'bg-slate-900 hover:bg-slate-800 text-white border-amber-400/50 focus:ring-amber-400',
    kect:
      'bg-[#0a3622] hover:bg-[#0f4c30] text-amber-50 border-amber-400/50 focus:ring-amber-400'
  };

  const optionClasses =
    variant === 'light'
      ? 'bg-white text-slate-900'
      : 'bg-[#022c22] text-white';

  return (
    <div
      data-no-translate="true"
      className={`inline-flex items-center gap-1.5 relative ${className}`}
    >
      <label className="sr-only" htmlFor={`lang-select-${variant}-${compact ? 'sm' : 'lg'}`}>
        Select Indian Language or English
      </label>
      <div
        className={`relative inline-flex items-center rounded-lg border transition-colors ${
          compact ? 'min-h-[38px] px-2 py-1 text-xs' : 'min-h-[44px] px-2.5 py-1.5 text-xs sm:text-sm'
        } ${variantClasses[variant]}`}
      >
        {isTranslatingDom ? (
          <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin text-amber-400 mr-1.5" aria-hidden="true" />
        ) : (
          <Globe className="w-3.5 h-3.5 shrink-0 text-amber-400 mr-1.5" aria-hidden="true" />
        )}

        <select
          id={`lang-select-${variant}-${compact ? 'sm' : 'lg'}`}
          value={selectedLang}
          onChange={(e) => setSelectedLang(e.target.value)}
          aria-label={`Select language (current: ${currentLanguage.englishName})`}
          className={`bg-transparent font-bold tracking-tight cursor-pointer focus:outline-none appearance-none pr-5 ${
            compact ? 'max-w-[125px] sm:max-w-[165px]' : 'max-w-[160px] sm:max-w-[210px]'
          }`}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code} className={optionClasses}>
              {lang.nativeName} ({lang.englishName})
            </option>
          ))}
        </select>

        <span
          className="pointer-events-none absolute right-2 text-[10px] opacity-80"
          aria-hidden="true"
        >
          ▾
        </span>
      </div>
    </div>
  );
};
