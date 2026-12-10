import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Mic,
  MicOff,
  Volume2,
  Pause,
  Play,
  Square,
  RotateCcw,
  Send,
  Building2,
  Briefcase,
  FileCheck2,
  HelpCircle,
  Info,
  AlertTriangle,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { useLanguageVoice, VoiceNavigationTarget } from '../../context/LanguageVoiceContext';
import { LanguageSelector } from './LanguageSelector';
import { translatePhraseInstant } from '../../data/indianLanguages';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse } from '../../utils/safeJson';

interface UnderstandResponse {
  intent: 'navigate_tab' | 'open_circle' | 'explain' | 'help';
  targetTab?: string;
  targetCircleId?: string;
  answerText: string;
  requiresUserConfirmation?: boolean;
  aiFallbackUsed?: boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  }
}

export const VoiceAssistantModal: React.FC = () => {
  const {
    isVoiceAssistantOpen,
    closeVoiceAssistant,
    isExcludedCircle,
    selectedLang,
    currentLanguage,
    capabilities,
    activeAppArea,
    activePortalId,
    executeVoiceNavigation,
    speechState,
    playSpeech,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    replaySpeech
  } = useLanguageVoice();

  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [navNote, setNavNote] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [aiFallbackUsed, setAiFallbackUsed] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const cleanupRecording = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop failure
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore stop failure
      }
    }
    mediaRecorderRef.current = null;
    setIsListening(false);
  }, []);

  useEffect(() => {
    if (!isVoiceAssistantOpen || isExcludedCircle) {
      cleanupRecording();
    }
  }, [isVoiceAssistantOpen, isExcludedCircle, cleanupRecording]);

  if (!isVoiceAssistantOpen || isExcludedCircle) return null;

  const isPlayingAssistant = speechState.activeId === 'assistant-reply';

  const processQuery = async (queryText: string) => {
    const cleaned = queryText.trim();
    if (!cleaned) return;
    setTranscript(cleaned);
    setManualInput(cleaned);
    setStatusError(null);
    setNavNote(null);
    setIsProcessing(true);

    try {
      const resp = await fetch(apiUrl('/api/voice/understand'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: cleaned,
          targetLang: selectedLang,
          context: { appArea: activeAppArea, portalId: activePortalId }
        })
      });

      const data = await readJsonResponse<UnderstandResponse>(
        resp,
        'Could not process your request right now. Please try a topic button below.'
      );
      if (!resp.ok) {
        setStatusError('Could not process your request right now. Please try a topic button below.');
        setIsProcessing(false);
        return;
      }

      setAnswerText(data.answerText);
      setAiFallbackUsed(Boolean(data.aiFallbackUsed));

      let navigated = false;
      if (data.intent === 'open_circle' && data.targetCircleId && data.targetCircleId !== 'indians_power') {
        const nav: VoiceNavigationTarget = { type: 'open_circle', target: data.targetCircleId };
        navigated = executeVoiceNavigation(nav);
        if (navigated) {
          setNavNote(`Opened circle section.`);
        }
      } else if ((data.intent === 'navigate_tab' || data.intent === 'help') && data.targetTab) {
        const mappedTarget =
          activeAppArea === 'kect' && data.targetTab === 'technical_wing'
            ? 'chat'
            : data.targetTab;
        const nav: VoiceNavigationTarget = {
          type: activeAppArea === 'kect' ? 'kect_tab' : 'main_tab',
          target: mappedTarget
        };
        navigated = executeVoiceNavigation(nav);
        if (navigated) {
          setNavNote(`Navigated to: ${mappedTarget.replace(/_/g, ' ')}`);
        }
      }

      setIsProcessing(false);

      // Speak response aloud in visitor's selected language
      await playSpeech({
        id: 'assistant-reply',
        text: data.answerText,
        targetLang: selectedLang,
        roleTone: 'assistant'
      });
    } catch {
      setIsProcessing(false);
      setStatusError('Network connection unavailable. Please tap a topic button or dial +91 82472 14979.');
    }
  };

  const startMediaRecorderFallback = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatusError('Microphone voice capture is not supported in this browser. Please type your question or tap one of the quick topic buttons.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setIsListening(false);
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 400) return;

        setIsProcessing(true);
        try {
          const reader = new FileReader();
          const base64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => {
              const str = String(reader.result || '');
              resolve(str.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('File read error'));
            reader.readAsDataURL(blob);
          });

          const resp = await fetch(apiUrl('/api/voice/transcribe'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
              targetLang: selectedLang
            })
          });
          const data = await readJsonResponse(
            resp,
            'Server speech transcription is unavailable. Please type your request or tap a topic button below.'
          );
          if (!resp.ok) {
            setStatusError(
              data?.error ||
                'Server speech transcription is unavailable. Please type your request or tap a topic button below.'
            );
            setIsProcessing(false);
            return;
          }
          if (data?.transcript) {
            await processQuery(data.transcript);
          } else {
            setStatusError('No speech detected. Please speak clearly or tap a topic button.');
            setIsProcessing(false);
          }
        } catch {
          setStatusError('Unable to transcribe audio recording. Please try again or tap a topic button.');
          setIsProcessing(false);
        }
      };

      recorder.start();
      setIsListening(true);
      setStatusError(null);
    } catch {
      setStatusError('Microphone permission was denied or unavailable. Please allow microphone access or use the topic buttons.');
    }
  };

  const handleToggleMic = async () => {
    if (isListening) {
      cleanupRecording();
      return;
    }

    stopSpeech();
    setStatusError(null);

    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognitionCtor) {
      try {
        const rec = new SpeechRecognitionCtor();
        rec.lang = currentLanguage.bcp47 || 'en-IN';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        recognitionRef.current = rec;

        let gotResult = false;
        rec.onresult = (event) => {
          gotResult = true;
          const spoken = event.results?.[0]?.[0]?.transcript || '';
          setIsListening(false);
          if (spoken.trim()) {
            void processQuery(spoken);
          }
        };

        rec.onerror = (ev) => {
          setIsListening(false);
          if (!gotResult) {
            if (ev?.error === 'not-allowed') {
              setStatusError('Microphone access was blocked. Please allow microphone permission or tap a topic button below.');
            } else if (capabilities.aiSpeechToText) {
              void startMediaRecorderFallback();
            } else {
              setStatusError('Voice recognition could not hear clearly. Please try again or tap a topic button below.');
            }
          }
        };

        rec.onend = () => {
          setIsListening(false);
        };

        rec.start();
        setIsListening(true);
        return;
      } catch {
        // Fall through to MediaRecorder fallback
      }
    }

    await startMediaRecorderFallback();
  };

  const handleQuickTopic = async (topicKey: string, queryPrompt: string) => {
    if (topicKey === 'circles') {
      const summary =
        selectedLang === 'te'
          ? 'కోటా గ్రూప్ ఇండియా KECT ట్రస్ట్, ఏరియన్ ట్రేడ్ ఏజెన్సీ, సియోనా ఫార్మసీ, తయారీ కేంద్రాలు మరియు 18 వ్యాపార విభాగాలను నిర్వహిస్తుంది.'
          : selectedLang === 'hi'
          ? 'कोटा ग्रुप इंडिया KECT ट्रस्ट, एरियन ट्रेड एजेंसी, सियोना फार्मेसी, विनिर्माण इकाइयों सहित 18 व्यावसायिक क्षेत्रों का संचालन करता है।'
          : 'Kota Group India operates KECT India, Arian Trade Agency, Siona Pharmacy, Manufacturing Units, Construction, Travel, Food Court, and 18 enterprise circles across India.';
      setTranscript('Enterprise Circles');
      setAnswerText(summary);
      await playSpeech({
        id: 'assistant-reply',
        text: summary,
        targetLang: selectedLang,
        roleTone: 'assistant',
        autoTranslateBeforeSpeak: true
      });
      return;
    }
    await processQuery(queryPrompt);
  };

  const quickTopics = [
    {
      key: 'about',
      label: translatePhraseInstant('About Us', selectedLang) || 'About Organization',
      sub: 'Who we are & Founder',
      query: 'Tell me about Kota Group India and its Founder',
      icon: <Info className="w-6 h-6 text-amber-300" />
    },
    {
      key: 'projects',
      label: translatePhraseInstant('Projects', selectedLang) || 'Projects',
      sub: 'Stores, Housing & Industry',
      query: 'Open projects and explain initiatives',
      icon: <Briefcase className="w-6 h-6 text-emerald-300" />
    },
    {
      key: 'registrations',
      label: translatePhraseInstant('Registrations', selectedLang) || 'Registrations Guide',
      sub: 'Partner & NGO guide',
      query: 'Open registrations and explain how to apply',
      icon: <FileCheck2 className="w-6 h-6 text-sky-300" />
    },
    {
      key: 'circles',
      label: 'Enterprise Circles',
      sub: '18 Business Portals',
      query: 'Tell me about enterprise business circles',
      icon: <Building2 className="w-6 h-6 text-purple-300" />
    },
    {
      key: 'help',
      label: translatePhraseInstant('TECHNICAL WING', selectedLang) || 'Help & Support',
      sub: '24/7 Helpline +91 8247214979',
      query: 'Open technical wing help and contact support',
      icon: <HelpCircle className="w-6 h-6 text-rose-300" />
    }
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Speak / మాట్లాడండి — Voice Accessibility Assistant"
      data-no-translate="true"
      className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[#022c22] border-2 border-[#fbbf24] rounded-2xl shadow-2xl overflow-hidden text-white my-auto">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 bg-[#064e3b] border-b border-emerald-700">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#fbbf24] text-[#022c22] flex items-center justify-center shadow">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#fefce8] leading-tight">
                Speak / మాట్లాడండి
              </h2>
              <p className="text-[11px] sm:text-xs text-emerald-200 font-medium">
                Voice Guide • {currentLanguage.nativeName} ({currentLanguage.englishName})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSelector variant="dark" compact />
            <button
              type="button"
              onClick={() => {
                cleanupRecording();
                closeVoiceAssistant();
              }}
              aria-label="Close Voice Assistant"
              className="min-h-[42px] min-w-[42px] rounded-xl bg-emerald-900 hover:bg-rose-700 text-white border border-emerald-600 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Primary Big Mic Button for Easy Touch Accessibility */}
          <div className="flex flex-col items-center text-center bg-[#064e3b]/60 border border-emerald-700/80 rounded-2xl p-5">
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={isProcessing}
              aria-label={isListening ? 'Stop Listening' : 'Tap to Speak'}
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center shadow-2xl transition-all cursor-pointer border-4 ${
                isListening
                  ? 'bg-rose-600 hover:bg-rose-500 border-rose-200 animate-pulse scale-105'
                  : 'bg-[#fbbf24] hover:bg-amber-300 border-amber-100 text-[#022c22] active:scale-95'
              }`}
            >
              {isProcessing ? (
                <Loader2 className="w-9 h-9 animate-spin" />
              ) : isListening ? (
                <MicOff className="w-9 h-9 text-white" />
              ) : (
                <Mic className="w-10 h-10 text-[#022c22]" />
              )}
            </button>

            <p className="mt-3 text-sm sm:text-base font-bold text-[#fefce8]">
              {isListening
                ? `Listening in ${currentLanguage.nativeName}... Tap again to stop`
                : isProcessing
                ? 'Understanding your request...'
                : `Tap the microphone and speak in ${currentLanguage.nativeName}`}
            </p>
            <p className="mt-1 text-xs text-emerald-200/90 max-w-md">
              Example: “{currentLanguage.samplePrompt}”
            </p>

            {/* Typed fallback bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void processQuery(manualInput);
              }}
              className="mt-4 w-full flex gap-2"
            >
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder={`Type or ask in ${currentLanguage.nativeName} / English...`}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#022c22] border border-emerald-600 text-white placeholder-emerald-400 text-sm focus:outline-none focus:border-[#fbbf24]"
              />
              <button
                type="submit"
                disabled={isProcessing || !manualInput.trim()}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Ask</span>
              </button>
            </form>
          </div>

          {/* Honest Notice / Error Area */}
          {statusError && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-950/70 border border-amber-500/60 text-amber-100 text-xs sm:text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>{statusError}</div>
            </div>
          )}

          {/* Voice Response + Audio Controls */}
          {(transcript || answerText) && (
            <div className="rounded-2xl bg-[#043b2e] border border-emerald-500/50 p-4 space-y-3">
              {transcript && (
                <div className="text-xs text-emerald-300 font-semibold">
                  You asked: <span className="text-white">“{transcript}”</span>
                </div>
              )}

              {answerText && (
                <p className="text-sm sm:text-base text-[#fefce8] leading-relaxed font-medium">
                  {answerText}
                </p>
              )}

              {navNote && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-800/80 text-emerald-100 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  <span>{navNote}</span>
                </div>
              )}

              {answerText && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {isPlayingAssistant && speechState.status === 'playing' ? (
                    <button
                      type="button"
                      onClick={pauseSpeech}
                      className="min-h-[40px] px-3.5 rounded-lg bg-amber-400 text-[#022c22] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pause className="w-4 h-4" />
                      <span>{translatePhraseInstant('Pause', selectedLang) || 'Pause'}</span>
                    </button>
                  ) : isPlayingAssistant && speechState.status === 'paused' ? (
                    <button
                      type="button"
                      onClick={resumeSpeech}
                      className="min-h-[40px] px-3.5 rounded-lg bg-emerald-500 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>{translatePhraseInstant('Resume', selectedLang) || 'Resume'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        playSpeech({
                          id: 'assistant-reply',
                          text: answerText,
                          targetLang: selectedLang,
                          roleTone: 'assistant'
                        })
                      }
                      className="min-h-[40px] px-3.5 rounded-lg bg-[#fbbf24] text-[#022c22] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{translatePhraseInstant('Listen to Message', selectedLang) || 'Listen'}</span>
                    </button>
                  )}

                  {isPlayingAssistant && (
                    <>
                      <button
                        type="button"
                        onClick={stopSpeech}
                        className="min-h-[40px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" />
                        <span>{translatePhraseInstant('Stop', selectedLang) || 'Stop'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void replaySpeech()}
                        className="min-h-[40px] px-3 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{translatePhraseInstant('Replay', selectedLang) || 'Replay'}</span>
                      </button>
                    </>
                  )}
                </div>
              )}

              {isPlayingAssistant && speechState.status === 'error' && speechState.errorMessage && (
                <p className="text-xs text-amber-200 bg-amber-950/60 border border-amber-500/40 rounded-lg p-2.5">
                  {speechState.errorMessage}
                </p>
              )}

              {aiFallbackUsed && (
                <p className="text-[11px] text-emerald-300/80">
                  Offline smart guide mode active (voice intent matched locally without cloud API).
                </p>
              )}
            </div>
          )}

          {/* High-Contrast Quick Tap Topic Cards (Zero-reading accessibility) */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-200 mb-2.5">
              One-Tap Voice & Navigation Guide
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quickTopics.map((topic) => (
                <button
                  key={topic.key}
                  type="button"
                  onClick={() => void handleQuickTopic(topic.key, topic.query)}
                  className="flex items-center gap-3 text-left p-3.5 rounded-xl bg-[#064e3b] hover:bg-[#065f46] border border-emerald-600/70 transition-colors cursor-pointer min-h-[60px]"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#022c22] flex items-center justify-center shrink-0">
                    {topic.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white truncate">{topic.label}</div>
                    <div className="text-xs text-emerald-200 truncate">{topic.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Privacy & Safety Notice */}
          <p className="text-[11px] text-emerald-300/80 text-center">
            Audio is processed in real time only and is never stored. Registrations and official forms always require your manual confirmation.
          </p>
        </div>
      </div>
    </div>
  );
};
