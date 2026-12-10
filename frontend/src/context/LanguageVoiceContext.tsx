import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  INDIAN_LANGUAGES,
  IndianLanguageOption,
  LANGUAGE_BY_CODE,
  translatePhraseInstant
} from '../data/indianLanguages';
import { apiUrl } from '../utils/apiConfig';
import { tryReadJsonResponse } from '../utils/safeJson';

const STORAGE_LANG_KEY = 'kota_group_selected_lang';

export interface VoiceCapabilities {
  geminiConfigured: boolean;
  aiTranslation: boolean;
  aiSpeechToText: boolean;
  aiTextToSpeech: boolean;
  aiVoiceUnderstanding: boolean;
}

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface SpeechPlaybackState {
  activeId: string | null;
  status: PlaybackStatus;
  langCode: string;
  errorMessage: string | null;
  usedDeviceVoice: boolean;
}

export interface PlaySpeechOptions {
  id: string;
  text: string;
  targetLang: string;
  roleTone?: 'founder' | 'partner' | 'assistant';
  autoTranslateBeforeSpeak?: boolean;
}

export interface VoiceNavigationTarget {
  type: 'main_tab' | 'kect_tab' | 'open_circle';
  target: string;
}

interface LanguageVoiceContextValue {
  languages: IndianLanguageOption[];
  selectedLang: string;
  currentLanguage: IndianLanguageOption;
  setSelectedLang: (code: string) => void;
  isExcludedCircle: boolean;
  capabilities: VoiceCapabilities;
  isTranslatingDom: boolean;
  translationNotice: string | null;
  translateTexts: (
    texts: string[],
    targetLang?: string
  ) => Promise<{ translations: Record<string, string>; aiUnavailable: boolean; error?: string }>;
  speechState: SpeechPlaybackState;
  playSpeech: (opts: PlaySpeechOptions) => Promise<void>;
  pauseSpeech: () => void;
  resumeSpeech: () => void;
  stopSpeech: () => void;
  replaySpeech: () => Promise<void>;
  isVoiceAssistantOpen: boolean;
  openVoiceAssistant: () => void;
  closeVoiceAssistant: () => void;
  activeAppArea: 'main' | 'kect' | 'circle';
  activePortalId: string | null;
  executeVoiceNavigation: (nav: VoiceNavigationTarget) => boolean;
  registerNavigateHandler: (
    area: 'main' | 'kect' | 'circle',
    handler: (target: string) => void
  ) => () => void;
}

const LanguageVoiceContext = createContext<LanguageVoiceContextValue | undefined>(undefined);

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'SVG',
  'CODE',
  'PRE',
  'TEXTAREA',
  'INPUT',
  'SELECT',
  'OPTION',
  'AUDIO',
  'VIDEO'
]);

function shouldTranslateString(raw: string): boolean {
  const s = raw.trim();
  if (!s || s.length < 2) return false;
  if (!/[A-Za-z\u0900-\u0DFF]/.test(s)) return false;
  if (/^https?:\/\//i.test(s)) return false;
  if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(s)) return false;
  if (/^\+?\d[\d\s\-()]{5,}$/.test(s)) return false;
  // Preserve generated Application / COD / Ticket IDs verbatim
  if (/^(KECT|KT|AIP|TECH|COMM|SUB|REG)-[A-Z0-9-]+$/i.test(s)) return false;
  return true;
}

function isInsideNoTranslate(node: Node | null): boolean {
  let curr: Node | null = node;
  while (curr && curr.nodeType !== Node.DOCUMENT_NODE) {
    if (curr.nodeType === Node.ELEMENT_NODE) {
      const el = curr as Element;
      if (SKIP_TAGS.has(el.tagName)) return true;
      if (el.getAttribute('data-no-translate') === 'true') return true;
      if (el.getAttribute('contenteditable') === 'true') return true;
    }
    curr = curr.parentNode;
  }
  return false;
}

export const LanguageVoiceProvider: React.FC<{
  activePortalId: string | null;
  onOpenPortal: (portalId: string) => void;
  children: React.ReactNode;
}> = ({ activePortalId, onOpenPortal, children }) => {
  const isExcludedCircle = activePortalId === 'indians_power';

  const activeAppArea: 'main' | 'kect' | 'circle' = !activePortalId
    ? 'main'
    : activePortalId === 'kota_education_and_charitable_trust'
    ? 'kect'
    : 'circle';

  const [selectedLang, setSelectedLangState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved && LANGUAGE_BY_CODE[saved]) return saved;
    } catch {
      // ignore storage access issues
    }
    return 'en';
  });

  const [capabilities, setCapabilities] = useState<VoiceCapabilities>({
    geminiConfigured: false,
    aiTranslation: false,
    aiSpeechToText: false,
    aiTextToSpeech: false,
    aiVoiceUnderstanding: false
  });

  const [isTranslatingDom, setIsTranslatingDom] = useState(false);
  const [translationNotice, setTranslationNotice] = useState<string | null>(null);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);

  // Audio playback state
  const [speechState, setSpeechState] = useState<SpeechPlaybackState>({
    activeId: null,
    status: 'idle',
    langCode: 'en',
    errorMessage: null,
    usedDeviceVoice: false
  });

  const currentLanguage = LANGUAGE_BY_CODE[selectedLang] || LANGUAGE_BY_CODE.en;

  // Navigation handler refs
  const navHandlersRef = useRef<Record<'main' | 'kect' | 'circle', ((target: string) => void) | null>>({
    main: null,
    kect: null,
    circle: null
  });

  // Translation caches & DOM preservation maps
  const translationCacheRef = useRef<Map<string, Map<string, string>>>(new Map());
  const attemptedTextsRef = useRef<Map<string, Set<string>>>(new Map());
  const origTextMapRef = useRef<WeakMap<Text, string>>(new WeakMap());
  const origAttrMapRef = useRef<WeakMap<Element, Record<string, string>>>(new WeakMap());
  const pendingTextsRef = useRef<Set<string>>(new Set());
  const pendingTimerRef = useRef<number | null>(null);
  const rafPassRef = useRef<number | null>(null);
  const isApplyingDomRef = useRef<boolean>(false);
  const aiUnavailableRef = useRef<boolean>(false);

  // Audio element & SpeechSynthesis refs
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const lastPlayOptsRef = useRef<PlaySpeechOptions | null>(null);

  const setSelectedLang = useCallback((code: string) => {
    if (!LANGUAGE_BY_CODE[code]) return;
    setSelectedLangState(code);
    setTranslationNotice(null);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, code);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Load backend voice/translation capabilities on mount
  useEffect(() => {
    let cancelled = false;
    fetch(apiUrl('/api/voice/capabilities'))
      .then((r) => (r.ok ? tryReadJsonResponse(r) : null))
      .then((data) => {
        if (!cancelled && data?.features) {
          const gem = Boolean(data.geminiConfigured);
          aiUnavailableRef.current = !gem;
          setCapabilities({
            geminiConfigured: gem,
            aiTranslation: Boolean(data.features.aiTranslation),
            aiSpeechToText: Boolean(data.features.aiSpeechToText),
            aiTextToSpeech: Boolean(data.features.aiTextToSpeech),
            aiVoiceUnderstanding: Boolean(data.features.aiVoiceUnderstanding)
          });
        }
      })
      .catch(() => {
        // offline mode keeps capabilities conservative
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync <html lang> and <html dir> while strictly keeping Indians Power unmodified
  useEffect(() => {
    if (isExcludedCircle) {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
      setIsVoiceAssistantOpen(false);
    } else {
      document.documentElement.lang = currentLanguage.bcp47 || currentLanguage.code;
      document.documentElement.dir = currentLanguage.dir;
    }
  }, [currentLanguage, isExcludedCircle]);

  const translateTexts = useCallback(
    async (texts: string[], overrideLang?: string) => {
      const targetLang = overrideLang || selectedLang;
      const result: Record<string, string> = {};

      if (targetLang === 'en') {
        for (const t of texts) result[t] = t;
        return { translations: result, aiUnavailable: false };
      }

      let langCache = translationCacheRef.current.get(targetLang);
      if (!langCache) {
        langCache = new Map();
        translationCacheRef.current.set(targetLang, langCache);
      }

      const missing: string[] = [];
      for (const raw of texts) {
        const trimmed = raw.trim();
        if (!trimmed) {
          result[raw] = raw;
          continue;
        }
        const instant = translatePhraseInstant(trimmed, targetLang);
        if (instant) {
          langCache.set(trimmed, instant);
          result[raw] = instant;
          continue;
        }
        const cached = langCache.get(trimmed);
        if (cached) {
          result[raw] = cached;
        } else if (!missing.includes(trimmed)) {
          missing.push(trimmed);
        }
      }

      if (missing.length === 0) {
        return { translations: result, aiUnavailable: false };
      }

      try {
        const resp = await fetch(apiUrl('/api/i18n/translate'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetLang, texts: missing.slice(0, 55) })
        });
        const data = (await tryReadJsonResponse<any>(resp)) || {};

        if (resp.status === 503 && data?.code === 'AI_SERVICE_UNAVAILABLE') {
          aiUnavailableRef.current = true;
          if (data?.translations) {
            for (const [k, v] of Object.entries(data.translations)) {
              if (typeof v === 'string') {
                langCache.set(k.trim(), v);
              }
            }
          }
          for (const raw of texts) {
            const trimmed = raw.trim();
            if (!result[raw] && langCache.has(trimmed)) {
              result[raw] = langCache.get(trimmed)!;
            }
          }
          return {
            translations: result,
            aiUnavailable: true,
            error: data.error
          };
        }

        if (!resp.ok) {
          return {
            translations: result,
            aiUnavailable: false,
            error: data?.error || 'Translation request failed.'
          };
        }

        if (data?.translations && typeof data.translations === 'object') {
          for (const [src, translated] of Object.entries(data.translations)) {
            if (typeof translated === 'string' && translated.trim()) {
              langCache.set(src.trim(), translated);
            }
          }
        }

        for (const raw of texts) {
          const trimmed = raw.trim();
          if (!result[raw]) {
            result[raw] = langCache.get(trimmed) || raw;
          }
        }
        return { translations: result, aiUnavailable: false };
      } catch {
        return {
          translations: result,
          aiUnavailable: true,
          error: 'Network unavailable for live translation.'
        };
      }
    },
    [selectedLang]
  );

  // Restore all DOM nodes back to unmodified originals
  const restoreDomOriginals = useCallback(() => {
    const root = document.getElementById('root');
    if (!root) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const textNode = node as Text;
      const orig = origTextMapRef.current.get(textNode);
      if (orig !== undefined && textNode.nodeValue !== orig) {
        textNode.nodeValue = orig;
      }
      node = walker.nextNode();
    }

    const elements = root.querySelectorAll('[placeholder],[title],[aria-label]');
    elements.forEach((el) => {
      const origAttrs = origAttrMapRef.current.get(el);
      if (!origAttrs) return;
      for (const [attr, val] of Object.entries(origAttrs)) {
        if (el.getAttribute(attr) !== val) {
          el.setAttribute(attr, val);
        }
      }
    });
  }, []);

  // Live DOM translator effect (disabled completely on Indians Power and when English is selected)
  useEffect(() => {
    if (isExcludedCircle || selectedLang === 'en') {
      isApplyingDomRef.current = true;
      try {
        restoreDomOriginals();
      } finally {
        isApplyingDomRef.current = false;
      }
      setIsTranslatingDom(false);
      return;
    }

    const root = document.getElementById('root');
    if (!root) return;

    let cancelled = false;
    pendingTextsRef.current.clear();

    const getAttemptedSet = () => {
      let set = attemptedTextsRef.current.get(selectedLang);
      if (!set) {
        set = new Set<string>();
        attemptedTextsRef.current.set(selectedLang, set);
      }
      return set;
    };

    const flushPendingBatch = async () => {
      if (cancelled || isExcludedCircle || selectedLang === 'en') return;
      const attempted = getAttemptedSet();
      const items = Array.from(pendingTextsRef.current).filter((s) => !attempted.has(s));
      pendingTextsRef.current.clear();
      if (items.length === 0) return;

      for (const item of items) {
        attempted.add(item);
      }

      setIsTranslatingDom(true);
      const chunks: string[][] = [];
      for (let i = 0; i < items.length; i += 40) {
        chunks.push(items.slice(i, i + 40));
      }

      for (const chunk of chunks) {
        if (cancelled) break;
        const { aiUnavailable } = await translateTexts(chunk, selectedLang);
        if (aiUnavailable && !cancelled) {
          const langObj = LANGUAGE_BY_CODE[selectedLang];
          setTranslationNotice(
            `Core buttons & navigation are shown in ${langObj?.nativeName || selectedLang}. Full paragraph AI translation requires GEMINI_API_KEY configured on the server; original English text is preserved where AI is offline.`
          );
          break;
        }
      }
      if (!cancelled) {
        applyDomPass();
        setIsTranslatingDom(false);
      }
    };

    const scheduleFlush = () => {
      if (pendingTimerRef.current !== null) return;
      pendingTimerRef.current = window.setTimeout(() => {
        pendingTimerRef.current = null;
        void flushPendingBatch();
      }, 160);
    };

    const applyDomPass = () => {
      if (cancelled || isExcludedCircle || selectedLang === 'en' || isApplyingDomRef.current) return;
      isApplyingDomRef.current = true;
      try {
        const langCache = translationCacheRef.current.get(selectedLang) || new Map<string, string>();
        translationCacheRef.current.set(selectedLang, langCache);
        const attempted = getAttemptedSet();

        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node) {
          const textNode = node as Text;
          if (!isInsideNoTranslate(textNode)) {
            let orig = origTextMapRef.current.get(textNode);
            if (orig === undefined) {
              orig = textNode.nodeValue || '';
              if (shouldTranslateString(orig)) {
                origTextMapRef.current.set(textNode, orig);
              } else {
                orig = undefined;
              }
            } else {
              // Handle React state update on an existing text node
              const currentVal = textNode.nodeValue || '';
              const expectedTranslated = langCache.get(orig.trim());
              const withWhitespace =
                expectedTranslated !== undefined
                  ? orig.replace(orig.trim(), expectedTranslated)
                  : orig;
              if (currentVal !== orig && currentVal !== withWhitespace && shouldTranslateString(currentVal)) {
                orig = currentVal;
                origTextMapRef.current.set(textNode, orig);
              }
            }

            if (orig !== undefined) {
              const trimmed = orig.trim();
              const instant = translatePhraseInstant(trimmed, selectedLang);
              const translated = instant || langCache.get(trimmed);
              if (translated) {
                if (instant && !langCache.has(trimmed)) {
                  langCache.set(trimmed, instant);
                }
                const nextVal = orig.replace(trimmed, translated);
                if (textNode.nodeValue !== nextVal) {
                  textNode.nodeValue = nextVal;
                }
              } else {
                if (textNode.nodeValue !== orig) {
                  textNode.nodeValue = orig;
                }
                if (!attempted.has(trimmed) && !aiUnavailableRef.current) {
                  pendingTextsRef.current.add(trimmed);
                }
              }
            }
          }
          node = walker.nextNode();
        }

        // Also translate accessible attributes (placeholder, title, aria-label)
        const attrEls = root.querySelectorAll('[placeholder],[title],[aria-label]');
        attrEls.forEach((el) => {
          if (isInsideNoTranslate(el)) return;
          let origRecord = origAttrMapRef.current.get(el);
          if (!origRecord) {
            origRecord = {};
            origAttrMapRef.current.set(el, origRecord);
          }

          for (const attr of ['placeholder', 'title', 'aria-label']) {
            const val = el.getAttribute(attr);
            if (!val) continue;
            if (origRecord[attr] === undefined && shouldTranslateString(val)) {
              origRecord[attr] = val;
            }
            const origAttr = origRecord[attr];
            if (!origAttr) continue;
            const trimmed = origAttr.trim();
            const translated = translatePhraseInstant(trimmed, selectedLang) || langCache.get(trimmed);
            if (translated) {
              if (el.getAttribute(attr) !== translated) {
                el.setAttribute(attr, translated);
              }
            } else if (!attempted.has(trimmed) && !aiUnavailableRef.current) {
              pendingTextsRef.current.add(trimmed);
            }
          }
        });

        if (pendingTextsRef.current.size > 0) {
          scheduleFlush();
        }
      } finally {
        isApplyingDomRef.current = false;
      }
    };

    applyDomPass();

    const observer = new MutationObserver(() => {
      if (cancelled || isApplyingDomRef.current) return;
      if (rafPassRef.current !== null) return;
      rafPassRef.current = window.requestAnimationFrame(() => {
        rafPassRef.current = null;
        if (!cancelled) {
          applyDomPass();
        }
      });
    });

    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      if (rafPassRef.current !== null) {
        window.cancelAnimationFrame(rafPassRef.current);
        rafPassRef.current = null;
      }
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
    };
  }, [selectedLang, isExcludedCircle, translateTexts, restoreDomOriginals]);

  // Unified Audio Playback Controls
  const stopSpeech = useCallback(() => {
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.currentTime = 0;
      } catch {
        // ignore audio teardown errors
      }
      audioElRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore speechSynthesis cancel error
      }
    }
    setSpeechState((prev) => ({
      ...prev,
      activeId: null,
      status: 'idle',
      errorMessage: null
    }));
  }, []);

  useEffect(() => {
    if (isExcludedCircle) {
      stopSpeech();
    }
  }, [isExcludedCircle, stopSpeech]);

  const playSpeech = useCallback(
    async (opts: PlaySpeechOptions) => {
      if (isExcludedCircle) return;
      stopSpeech();
      lastPlayOptsRef.current = opts;

      const langMeta = LANGUAGE_BY_CODE[opts.targetLang] || LANGUAGE_BY_CODE.en;
      setSpeechState({
        activeId: opts.id,
        status: 'loading',
        langCode: langMeta.code,
        errorMessage: null,
        usedDeviceVoice: false
      });

      let spokenText = opts.text.trim();
      if (opts.autoTranslateBeforeSpeak && langMeta.code !== 'en') {
        // Translate paragraphs if needed so the voice reads in the user's selected Indian language
        const chunks = spokenText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);
        if (chunks.length > 0) {
          const { translations } = await translateTexts(chunks, langMeta.code);
          spokenText = chunks.map((c) => translations[c] || c).join('\n\n');
        }
      }

      const clippedForAudio = spokenText.slice(0, 3400);

      // 1. Try Server Cloud TTS first when Gemini is configured (supports all 22 Indian languages + English cleanly)
      if (capabilities.aiTextToSpeech) {
        try {
          const resp = await fetch(apiUrl('/api/voice/tts'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: clippedForAudio,
              targetLang: langMeta.code,
              roleTone: opts.roleTone || 'assistant'
            })
          });
          if (resp.ok) {
            const data = await tryReadJsonResponse<any>(resp);
            if (data?.audioBase64) {
              const binary = atob(data.audioBase64);
              const bytes = new Uint8Array(binary.length);
              for (let i = 0; i < binary.length; i += 1) {
                bytes[i] = binary.charCodeAt(i);
              }
              const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
              const objUrl = URL.createObjectURL(blob);
              audioUrlRef.current = objUrl;
              const audio = new Audio(objUrl);
              audioElRef.current = audio;

              audio.onended = () => {
                setSpeechState({
                  activeId: null,
                  status: 'idle',
                  langCode: langMeta.code,
                  errorMessage: null,
                  usedDeviceVoice: false
                });
              };
              audio.onerror = () => {
                setSpeechState({
                  activeId: opts.id,
                  status: 'error',
                  langCode: langMeta.code,
                  errorMessage: 'Audio playback failed on this browser.',
                  usedDeviceVoice: false
                });
              };

              await audio.play();
              setSpeechState({
                activeId: opts.id,
                status: 'playing',
                langCode: langMeta.code,
                errorMessage: null,
                usedDeviceVoice: false
              });
              return;
            }
          }
        } catch {
          // fall through cleanly to native browser voice check
        }
      }

      // 2. Fallback to Genuine Device Web Speech Synthesis ONLY if an authentic voice exists for that language
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        let voices = window.speechSynthesis.getVoices();
        if (voices.length === 0) {
          await new Promise<void>((resolve) => {
            const t = window.setTimeout(resolve, 250);
            window.speechSynthesis.onvoiceschanged = () => {
              window.clearTimeout(t);
              resolve();
            };
          });
          voices = window.speechSynthesis.getVoices();
        }

        const langPrefix = langMeta.code.toLowerCase();
        const matchingVoice = voices.find((v) => {
          const vl = (v.lang || '').toLowerCase();
          return (
            vl === langMeta.bcp47.toLowerCase() ||
            vl.startsWith(`${langPrefix}-`) ||
            vl === langPrefix
          );
        });

        // For English, most devices have a default en-* voice even if not yet populated in getVoices()
        const isEnglishAllowed = langMeta.code === 'en' && (matchingVoice || voices.length === 0);

        if (matchingVoice || isEnglishAllowed) {
          const utterance = new SpeechSynthesisUtterance(clippedForAudio);
          utterance.lang = matchingVoice?.lang || langMeta.bcp47;
          if (matchingVoice) utterance.voice = matchingVoice;
          utterance.rate = 0.95;

          utterance.onend = () => {
            setSpeechState({
              activeId: null,
              status: 'idle',
              langCode: langMeta.code,
              errorMessage: null,
              usedDeviceVoice: true
            });
          };
          utterance.onerror = () => {
            setSpeechState({
              activeId: opts.id,
              status: 'error',
              langCode: langMeta.code,
              errorMessage: `Device voice playback could not start for ${langMeta.englishName}.`,
              usedDeviceVoice: true
            });
          };

          window.speechSynthesis.speak(utterance);
          setSpeechState({
            activeId: opts.id,
            status: 'playing',
            langCode: langMeta.code,
            errorMessage: null,
            usedDeviceVoice: true
          });
          return;
        }
      }

      // 3. Honest fallback message when neither cloud TTS nor matching device voice exists
      setSpeechState({
        activeId: opts.id,
        status: 'error',
        langCode: langMeta.code,
        errorMessage: `Audio voice for ${langMeta.englishName} (${langMeta.nativeName}) is not installed on this device and requires server cloud voice (GEMINI_API_KEY). You can listen in Original (English) or read the message on screen.`,
        usedDeviceVoice: false
      });
    },
    [capabilities.aiTextToSpeech, isExcludedCircle, stopSpeech, translateTexts]
  );

  const pauseSpeech = useCallback(() => {
    if (audioElRef.current && !audioElRef.current.paused) {
      audioElRef.current.pause();
      setSpeechState((prev) => ({ ...prev, status: 'paused' }));
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setSpeechState((prev) => ({ ...prev, status: 'paused' }));
    }
  }, []);

  const resumeSpeech = useCallback(() => {
    if (audioElRef.current && audioElRef.current.paused) {
      void audioElRef.current.play();
      setSpeechState((prev) => ({ ...prev, status: 'playing' }));
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setSpeechState((prev) => ({ ...prev, status: 'playing' }));
    }
  }, []);

  const replaySpeech = useCallback(async () => {
    if (lastPlayOptsRef.current) {
      await playSpeech(lastPlayOptsRef.current);
    }
  }, [playSpeech]);

  const registerNavigateHandler = useCallback(
    (area: 'main' | 'kect' | 'circle', handler: (target: string) => void) => {
      navHandlersRef.current[area] = handler;
      return () => {
        if (navHandlersRef.current[area] === handler) {
          navHandlersRef.current[area] = null;
        }
      };
    },
    []
  );

  const executeVoiceNavigation = useCallback(
    (nav: VoiceNavigationTarget) => {
      if (nav.type === 'open_circle') {
        if (nav.target === 'indians_power') return false;
        onOpenPortal(nav.target);
        return true;
      }
      if (nav.type === 'kect_tab') {
        const handler = navHandlersRef.current.kect;
        if (handler) {
          handler(nav.target);
          return true;
        }
        return false;
      }
      if (nav.type === 'main_tab') {
        const mainHandler = navHandlersRef.current.main;
        if (mainHandler) {
          mainHandler(nav.target);
          return true;
        }
        const circleHandler = navHandlersRef.current.circle;
        if (circleHandler) {
          circleHandler(nav.target);
          return true;
        }
        return false;
      }
      return false;
    },
    [onOpenPortal]
  );

  const value = useMemo<LanguageVoiceContextValue>(
    () => ({
      languages: INDIAN_LANGUAGES,
      selectedLang,
      currentLanguage,
      setSelectedLang,
      isExcludedCircle,
      capabilities,
      isTranslatingDom,
      translationNotice,
      translateTexts,
      speechState,
      playSpeech,
      pauseSpeech,
      resumeSpeech,
      stopSpeech,
      replaySpeech,
      isVoiceAssistantOpen,
      openVoiceAssistant: () => {
        if (!isExcludedCircle) setIsVoiceAssistantOpen(true);
      },
      closeVoiceAssistant: () => setIsVoiceAssistantOpen(false),
      activeAppArea,
      activePortalId,
      executeVoiceNavigation,
      registerNavigateHandler
    }),
    [
      selectedLang,
      currentLanguage,
      setSelectedLang,
      isExcludedCircle,
      capabilities,
      isTranslatingDom,
      translationNotice,
      translateTexts,
      speechState,
      playSpeech,
      pauseSpeech,
      resumeSpeech,
      stopSpeech,
      replaySpeech,
      isVoiceAssistantOpen,
      activeAppArea,
      activePortalId,
      executeVoiceNavigation,
      registerNavigateHandler
    ]
  );

  return (
    <LanguageVoiceContext.Provider value={value}>
      {children}
    </LanguageVoiceContext.Provider>
  );
};

export function useLanguageVoice(): LanguageVoiceContextValue {
  const ctx = useContext(LanguageVoiceContext);
  if (!ctx) {
    throw new Error('useLanguageVoice must be used inside LanguageVoiceProvider');
  }
  return ctx;
}
