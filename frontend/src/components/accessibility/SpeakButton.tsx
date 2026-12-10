import React from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { useLanguageVoice } from '../../context/LanguageVoiceContext';

interface SpeakButtonProps {
  variant?: 'gold' | 'emerald' | 'light' | 'dark' | 'kect';
  compact?: boolean;
  className?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  variant = 'gold',
  compact = false,
  className = ''
}) => {
  const { openVoiceAssistant, isExcludedCircle, speechState } = useLanguageVoice();

  if (isExcludedCircle) return null;

  const isActiveAudio = speechState.status === 'playing' || speechState.status === 'loading';

  const variantClasses: Record<NonNullable<SpeakButtonProps['variant']>, string> = {
    gold:
      'bg-[#fbbf24] hover:bg-[#f59e0b] text-[#022c22] border border-[#f59e0b] shadow-md',
    emerald:
      'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/50 shadow-md',
    light:
      'bg-amber-500 hover:bg-amber-600 text-slate-950 border border-amber-600 shadow-sm',
    dark:
      'bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-300 shadow-md',
    kect:
      'bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-emerald-950 border border-amber-200 shadow-md'
  };

  return (
    <button
      type="button"
      data-no-translate="true"
      onClick={openVoiceAssistant}
      aria-label="Speak / మాట్లాడండి — Open Voice Assistant"
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-extrabold tracking-wide transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
        compact ? 'min-h-[38px] px-2.5 py-1 text-xs' : 'min-h-[44px] px-3.5 py-2 text-xs sm:text-sm'
      } ${variantClasses[variant]} ${className}`}
    >
      {isActiveAudio ? (
        <Volume2 className="w-4 h-4 shrink-0 animate-pulse" aria-hidden="true" />
      ) : (
        <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      <span>Speak / మాట్లాడండి</span>
    </button>
  );
};
