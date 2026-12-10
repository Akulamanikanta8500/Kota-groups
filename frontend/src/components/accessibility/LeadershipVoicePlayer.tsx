import React from 'react';
import { Volume2, Pause, Play, Square, RotateCcw, Loader2, Languages, AlertCircle } from 'lucide-react';
import { useLanguageVoice } from '../../context/LanguageVoiceContext';
import { translatePhraseInstant } from '../../data/indianLanguages';

interface LeadershipVoicePlayerProps {
  id: string;
  speakerName?: string;
  speakerRole?: string;
  messageText: string;
  roleTone?: 'founder' | 'partner';
  variant?: 'editorial' | 'dark' | 'emerald' | 'amber' | 'light';
  className?: string;
}

export const LeadershipVoicePlayer: React.FC<LeadershipVoicePlayerProps> = ({
  id,
  speakerName,
  speakerRole,
  messageText,
  roleTone = 'founder',
  variant = 'editorial',
  className = ''
}) => {
  const {
    selectedLang,
    currentLanguage,
    isExcludedCircle,
    speechState,
    playSpeech,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    replaySpeech
  } = useLanguageVoice();

  if (isExcludedCircle || !messageText || !messageText.trim()) return null;

  const isThisActive = speechState.activeId === id;
  const isPlaying = isThisActive && speechState.status === 'playing';
  const isPaused = isThisActive && speechState.status === 'paused';
  const isLoading = isThisActive && speechState.status === 'loading';
  const isError = isThisActive && speechState.status === 'error';

  const listenLabel =
    translatePhraseInstant('Listen to Message', selectedLang) || 'Listen to Message';
  const originalLangLabel =
    translatePhraseInstant('Listen in Original Language', selectedLang) ||
    'Listen in Original Language';
  const pauseLabel = translatePhraseInstant('Pause', selectedLang) || 'Pause';
  const resumeLabel = translatePhraseInstant('Resume', selectedLang) || 'Resume';
  const stopLabel = translatePhraseInstant('Stop', selectedLang) || 'Stop';
  const replayLabel = translatePhraseInstant('Replay', selectedLang) || 'Replay';

  const containerStyles: Record<NonNullable<LeadershipVoicePlayerProps['variant']>, string> = {
    editorial:
      'bg-amber-50/90 border-amber-300 text-slate-900',
    dark:
      'bg-[#022c22]/90 border-amber-400/50 text-white',
    emerald:
      'bg-emerald-950/90 border-emerald-500/60 text-emerald-50',
    amber:
      'bg-amber-950/90 border-amber-500/60 text-amber-50',
    light:
      'bg-slate-100 border-slate-300 text-slate-900'
  };

  const handlePlaySelectedLanguage = () => {
    void playSpeech({
      id,
      text: messageText,
      targetLang: selectedLang,
      roleTone,
      autoTranslateBeforeSpeak: selectedLang !== 'en'
    });
  };

  const handlePlayOriginalEnglish = () => {
    void playSpeech({
      id,
      text: messageText,
      targetLang: 'en',
      roleTone,
      autoTranslateBeforeSpeak: false
    });
  };

  return (
    <div
      data-no-translate="true"
      className={`rounded-xl border px-3.5 py-2.5 shadow-sm ${containerStyles[variant]} ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Primary Listen Button */}
          {!isPlaying && !isPaused ? (
            <button
              type="button"
              onClick={handlePlaySelectedLanguage}
              disabled={isLoading}
              aria-label={`${listenLabel}${speakerName ? ` — ${speakerName}` : ''}`}
              className="min-h-[42px] px-3.5 py-1.5 rounded-lg bg-[#fbbf24] hover:bg-amber-400 text-[#022c22] font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow cursor-pointer transition-transform active:scale-95 disabled:opacity-70"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Volume2 className="w-4 h-4 shrink-0" />
              )}
              <span>{isLoading ? 'Preparing Audio...' : listenLabel}</span>
              {selectedLang !== 'en' && (
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#022c22]/15">
                  {currentLanguage.nativeName}
                </span>
              )}
            </button>
          ) : isPlaying ? (
            <button
              type="button"
              onClick={pauseSpeech}
              className="min-h-[42px] px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#022c22] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow cursor-pointer"
            >
              <Pause className="w-4 h-4 shrink-0" />
              <span>{pauseLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={resumeSpeech}
              className="min-h-[42px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow cursor-pointer"
            >
              <Play className="w-4 h-4 shrink-0" />
              <span>{resumeLabel}</span>
            </button>
          )}

          {/* Active playback Stop / Replay controls */}
          {(isPlaying || isPaused) && (
            <>
              <button
                type="button"
                onClick={stopSpeech}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                <span>{stopLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => void replaySpeech()}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{replayLabel}</span>
              </button>
            </>
          )}

          {/* Explicit Original Language button when visitor is browsing in a non-English language */}
          {selectedLang !== 'en' && (
            <button
              type="button"
              onClick={handlePlayOriginalEnglish}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-current/25 hover:bg-black/10 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              title="Listen in Original Language (English)"
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span>{originalLangLabel}</span>
            </button>
          )}
        </div>

        {(speakerName || speakerRole) && (
          <div className="text-[11px] font-semibold opacity-80">
            {speakerName}
            {speakerName && speakerRole ? ' • ' : ''}
            {speakerRole}
          </div>
        )}
      </div>

      {isError && speechState.errorMessage && (
        <div className="mt-2 flex items-start gap-2 rounded-lg bg-amber-950/80 border border-amber-500/50 text-amber-100 p-2 text-xs">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{speechState.errorMessage}</span>
        </div>
      )}
    </div>
  );
};
