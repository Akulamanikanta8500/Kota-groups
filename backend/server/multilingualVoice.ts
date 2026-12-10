import type express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

interface ScheduledLanguageMeta {
  code: string;
  englishName: string;
  nativeName: string;
  bcp47: string;
  script: string;
  dir: 'ltr' | 'rtl';
}

export const SERVER_INDIAN_LANGUAGES: ScheduledLanguageMeta[] = [
  { code: 'en', englishName: 'English', nativeName: 'English', bcp47: 'en-IN', script: 'Latin', dir: 'ltr' },
  { code: 'as', englishName: 'Assamese', nativeName: 'অসমীয়া', bcp47: 'as-IN', script: 'Bengali-Assamese', dir: 'ltr' },
  { code: 'bn', englishName: 'Bengali', nativeName: 'বাংলা', bcp47: 'bn-IN', script: 'Bengali', dir: 'ltr' },
  { code: 'brx', englishName: 'Bodo', nativeName: "बर'", bcp47: 'brx-IN', script: 'Devanagari', dir: 'ltr' },
  { code: 'doi', englishName: 'Dogri', nativeName: 'डोगरी', bcp47: 'doi-IN', script: 'Devanagari', dir: 'ltr' },
  { code: 'gu', englishName: 'Gujarati', nativeName: 'ગુજરાતી', bcp47: 'gu-IN', script: 'Gujarati', dir: 'ltr' },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN', script: 'Devanagari', dir: 'ltr' },
  { code: 'kn', englishName: 'Kannada', nativeName: 'ಕನ್ನಡ', bcp47: 'kn-IN', script: 'Kannada', dir: 'ltr' },
  { code: 'ks', englishName: 'Kashmiri', nativeName: 'कॉशुर / کٲشُر', bcp47: 'ks-IN', script: 'Devanagari / Perso-Arabic', dir: 'ltr' },
  { code: 'kok', englishName: 'Konkani', nativeName: 'कोंकणी', bcp47: 'kok-IN', script: 'Devanagari', dir: 'ltr' },
  { code: 'mai', englishName: 'Maithili', nativeName: 'मैथिली', bcp47: 'mai-IN', script: 'Devanagari', dir: 'ltr' },
  { code: 'ml', englishName: 'Malayalam', nativeName: 'മലയാളം', bcp47: 'ml-IN', script: 'Malayalam', dir: 'ltr' },
  { code: 'mni', englishName: 'Manipuri (Meitei)', nativeName: 'মৈতৈলোন্ / ꯃꯩꯇꯩꯂꯣꯟ', bcp47: 'mni-IN', script: 'Meitei Mayek / Bengali', dir: 'ltr' },
  { code: 'mr', englishName: 'Marathi', nativeName: 'मराठी', bcp47: 'mr-IN', script: 'Devanagari', dir: 'ltr' },
  { code: 'ne', englishName: 'Nepali', nativeName: 'नेपाली', bcp47: 'ne-NP', script: 'Devanagari', dir: 'ltr' },
  { code: 'or', englishName: 'Odia', nativeName: 'ଓଡ଼ିଆ', bcp47: 'or-IN', script: 'Odia', dir: 'ltr' },
  { code: 'pa', englishName: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', bcp47: 'pa-IN', script: 'Gurmukhi', dir: 'ltr' },
  { code: 'sa', englishName: 'Sanskrit', nativeName: 'संस्कृतम्', bcp47: 'sa-IN', script: 'Devanagari', dir: 'ltr' },
  { code: 'sat', englishName: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', bcp47: 'sat-IN', script: 'Ol Chiki', dir: 'ltr' },
  { code: 'sd', englishName: 'Sindhi', nativeName: 'सिंधी / سنڌي', bcp47: 'sd-IN', script: 'Devanagari / Arabic', dir: 'ltr' },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்', bcp47: 'ta-IN', script: 'Tamil', dir: 'ltr' },
  { code: 'te', englishName: 'Telugu', nativeName: 'తెలుగు', bcp47: 'te-IN', script: 'Telugu', dir: 'ltr' },
  { code: 'ur', englishName: 'Urdu', nativeName: 'اردو', bcp47: 'ur-IN', script: 'Perso-Arabic', dir: 'rtl' }
];

const SERVER_LANG_MAP = new Map(SERVER_INDIAN_LANGUAGES.map((l) => [l.code, l]));

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
  });
}

async function generateStructuredTextWithFallback(
  ai: GoogleGenAI,
  contents: string,
  responseSchema: unknown
) {
  const attempts: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL }
  ];

  let lastErr: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    try {
      return await ai.models.generateContent({
        model: attempt.model,
        contents,
        config: {
          thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
          responseMimeType: 'application/json',
          responseSchema: responseSchema as never
        }
      });
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(msg);
      if (!isTransient || i === attempts.length - 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * (i + 1)));
    }
  }
  throw lastErr;
}

function getCacheDb(dataDir: string): DatabaseSync {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const cacheDbPath = path.join(dataDir, 'translations_cache.db');
  const cacheDb = new DatabaseSync(cacheDbPath);
  cacheDb.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS translations_cache (
      cache_key TEXT PRIMARY KEY,
      target_lang TEXT NOT NULL,
      source_text TEXT NOT NULL,
      translated_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
  return cacheDb;
}

function buildCacheKey(targetLang: string, sourceText: string): string {
  const hash = crypto.createHash('sha256').update(`${targetLang}\n${sourceText}`).digest('hex');
  return `${targetLang}:${hash}`;
}

/**
 * Wrap raw linear PCM (16-bit signed mono) in a standard RIFF WAVE header so
 * HTMLAudioElement can play server TTS audio cleanly on all browsers & WebViews.
 */
function ensurePlayableAudioBase64(rawBase64: string, mimeType: string): { audioBase64: string; mimeType: string } {
  const lower = (mimeType || '').toLowerCase();
  if (lower.includes('wav') || lower.includes('mpeg') || lower.includes('mp3') || lower.includes('ogg')) {
    return { audioBase64: rawBase64, mimeType };
  }

  // Extract sample rate if specified (e.g. audio/L16;codec=pcm;rate=24000)
  const rateMatch = lower.match(/rate=(\d+)/);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;

  const pcmBuffer = Buffer.from(rawBase64, 'base64');
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const wavHeader = Buffer.alloc(44);

  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + pcmBuffer.length, 4);
  wavHeader.write('WAVE', 8);
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  wavHeader.writeUInt16LE(1, 20); // AudioFormat (1 = PCM)
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(pcmBuffer.length, 40);

  const combined = Buffer.concat([wavHeader, pcmBuffer]);
  return {
    audioBase64: combined.toString('base64'),
    mimeType: 'audio/wav'
  };
}

const ORG_KNOWLEDGE_CONTEXT = `
KOTA GROUP INDIA (Est. 2017, Visakhapatnam, Andhra Pradesh) & KOTA EDUCATION AND CHARITABLE TRUST (KECT INDIA, Est. 2008, Reg. No. 176/2008):
- Founder & Managing Chairman: Sri Kota Narasimha Murthy.
- Mission: Democratic Management System for economic equality, employment generation, self-employment, rural development, education, and healthcare. 50% of net profits from participating ventures support KECT charitable work.
- Support Helpline: +91 82472 14979 | Email: kotagroup2017@gmail.com | Technical Wing: 24/7 support connected to the KECT Chat Network.
- Main Website Sections (main_tab): home, about, projects, states, team, gallery_photos, registrations, technical_wing, contact.
- KECT INDIA App Tabs (kect_tab): home, about, projects, gallery, team, registrations, states, chat, contact.
- Eligible Business Circles (open_circle — DO NOT include indians_power):
  * kota_education_and_charitable_trust (KECT INDIA)
  * arian_trade_agency (Arian Trade Agency & Mini Departmental Stores Project)
  * siona_pharmacy (Siona Pharmacy Medical Stores)
  * kota_manufacturing_units (Kota Manufacturing Units - 10 divisions)
  * kota_fashion_design (Kota Fashion Designing)
  * brick_industries (Kota Brick Industries)
  * kota_food_court (Kota Food Court)
  * kota_leather_and_footwear (Kota Leather & Footwear)
  * kota_gems_and_jewellery (Kota Gems & Jewellery)
  * kota_travel_agency (Kota Travel Agency)
  * kota_institute_of_health_and_medical_sciences (Health & Medical Research Society)
  * victoria_global_educational_society (Victoria Global Educational Society & School)
  * kota_manpower_and_security (Kota Manpower & Security Services)
  * kota_courier_service (Kota Courier Service)
  * kota_construction_and_infra (Kota Construction & Infra + Land Sale/JV)
  * kota_technology (Kota Technology)
  * kota_import_export_company (Kota Import & Export Company)
  * kota_movie_creations (Kota Movie Creations)
  * nava_nidhi_multipurpose_ltd (Nava Nidhi Multipurpose Society & Land Sale/JV)
`;

const OFFLINE_SUMMARY_TEMPLATES: Record<string, Record<string, string>> = {
  about: {
    en: 'KOTA GROUP INDIA was established in 2017 by Sri Kota Narasimha Murthy, affiliated with Kota Education and Charitable Trust (KECT, Reg. 176/2008). Half of net profits support education, healthcare, and rural upliftment.',
    hi: 'कोटा ग्रुप इंडिया की स्थापना 2017 में श्री कोटा नरसिम्हा मूर्ति द्वारा की गई थी, जो कोटा एजुकेशन एंड चैरिटेबल ट्रस्ट (KECT, पंजीकरण 176/2008) से जुड़ा है। शुद्ध लाभ का 50% गरीब परिवारों, शिक्षा और स्वास्थ्य सेवा में जाता है।',
    te: 'కోటా గ్రూప్ ఇండియా 2017లో శ్రీ కోటా నరసింహ మూర్తి గారిచే స్థాపించబడింది. ఇది కోటా ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ (KECT, రిజి. 176/2008) తో అనుసంధానించబడి, 50% నికర లాభాన్ని పేదల విద్య, వైద్యం మరియు ఉపాధి కోసం వినియోగిస్తుంది.',
    ta: 'கோட்டா குரூப் இந்தியா 2017-ல் திரு கோட்டா நரசிம்ம மூர்த்தி அவர்களால் நிறுவப்பட்டது. இது KECT அறக்கட்டளையுடன் இணைந்து கல்வி, மருத்துவம் மற்றும் சுயதொழில் மேம்பாட்டிற்கு சேவை செய்கிறது.',
    kn: 'ಕೋಟಾ ಗ್ರೂಪ್ ಇಂಡಿಯಾ 2017 ರಲ್ಲಿ ಶ್ರೀ ಕೋಟಾ ನರಸಿಂಹ ಮೂರ್ತಿ ಅವರಿಂದ ಸ್ಥಾಪಿಸಲ್ಪಟ್ಟಿತು. ಇದು KECT ಟ್ರಸ್ಟ್ ಮೂಲಕ ಶಿಕ್ಷಣ, ಆರೋಗ್ಯ ಮತ್ತು ಸ್ವಯಂ ಉದ್ಯೋಗಕ್ಕೆ ನೆರವಾಗುತ್ತದೆ.',
    ml: 'കോട്ട ഗ്രൂപ്പ് ഇന്ത്യ 2017-ൽ ശ്രീ കോട്ട നരസിംഹ മൂർത്തി സ്ഥാപിച്ചതാണ്. ഇത് KECT ട്രസ്റ്റിലൂടെ വിദ്യാഭ്യാസം, ആരോഗ്യം, സ്വയംതൊഴിൽ എന്നിവയെ പിന്തുണയ്ക്കുന്നു.',
    bn: 'কোটা গ্রুপ ইন্ডিয়া ২০১৭ সালে শ্রী কোটা নরসিমহা মূর্তি প্রতিষ্ঠা করেন। এটি KECT ট্রাস্টের মাধ্যমে শিক্ষা, স্বাস্থ্য ও স্বনির্ভর কর্মসংস্থানে কাজ করে।',
    mr: 'कोटा ग्रुप इंडियाची स्थापना 2017 मध्ये श्री कोटा नरसिम्हा मूर्ती यांनी केली. ही संस्था KECT ट्रस्टद्वारे शिक्षण, आरोग्य आणि रोजगारासाठी कार्य करते.',
    gu: 'કોટા ગ્રુપ ઇન્ડિયાની સ્થાપના 2017 માં શ્રી કોટા નરસિમ્હા મૂર્તિ દ્વારા કરવામાં આવી હતી. તે KECT ટ્રસ્ટ દ્વારા શિક્ષણ અને રોજગાર માટે કાર્ય કરે છે.',
    ur: 'کوٹا گروپ انڈیا کی بنیاد 2017 میں شری کوٹا نرسمہا مورتی نے رکھی۔ یہ KECT ٹرسٹ کے ذریعے تعلیم، صحت اور روزگار کے لیے کام کرتی ہے۔'
  },
  registrations: {
    en: 'Opening the Registrations section. Here you can read eligibility steps and apply as an NGO or Geographical Circle Partner. For your safety, please review and submit forms manually.',
    hi: 'पंजीकरण अनुभाग खोला जा रहा है। यहाँ आप एनजीओ या पार्टनर आवेदन की जानकारी देख सकते हैं। सुरक्षा के लिए फॉर्म स्वयं जांच कर सबमिट करें।',
    te: 'నమోదు విభాగం తెరవబడుతోంది. ఇక్కడ మీరు ఎన్జీఓ లేదా పార్ట్‌నర్ దరఖాస్తు వివరాలను చూడవచ్చు. మీ భద్రత కోసం ఫారమ్‌ను మీరే స్వయంగా సమర్పించండి.'
  },
  projects: {
    en: 'Opening Projects. Kota Group India operates Mini Departmental Stores, Housing Projects, Manufacturing Centers, Siona Pharmacy, and skill development initiatives across India.',
    hi: 'परियोजना अनुभाग खोला जा रहा है। कोटा ग्रुप इंडिया देशभर में मिनी डिपार्टमेंटल स्टोर, आवास, विनिर्माण केंद्र और कौशल विकास चलाता है।',
    te: 'ప్రాజెక్టుల విభాగం తెరవబడుతోంది. కోటా గ్రూప్ ఇండియా మినీ డిపార్ట్‌మెంటల్ స్టోర్స్, హౌసింగ్, తయారీ కేంద్రాలు మరియు నైపుణ్య అభివృద్ధిని నిర్వహిస్తుంది.'
  },
  help: {
    en: 'Opening Help and Technical Wing support. You can reach 24/7 assistance or call the official helpline 8247214979.',
    hi: 'तकनीकी सहायता और हेल्प डेस्क खोला जा रहा है। आप 24/7 सहायता प्राप्त कर सकते हैं या 8247214979 पर संपर्क कर सकते हैं।',
    te: 'సాంకేతిక సహాయ విభాగం తెరవబడుతోంది. మీరు 24/7 సహాయం పొందవచ్చు లేదా 8247214979 కు కాల్ చేయవచ్చు.'
  }
};

function matchOfflineIntent(transcript: string, targetLang: string) {
  const lower = transcript.toLowerCase();
  const isRegistrations =
    /regist|apply|application|form|ngo|partner|నమోద|దరఖాస్త|पंजीकरण|आवेदन|फॉर्म|பதிவு|नोंदणी|নিবন্ধন|رجسٹریشن/.test(lower);
  const isProjects =
    /project|store|pharma|brick|fashion|food|school|travel|manpower|ప్రాజెక్ట|स्टोर|परियोजना|प्रकल्प|திட்ட|پروجیکٹ/.test(lower);
  const isAbout =
    /about|founder|kect|kota group|narasimha|గురించి|వ్యవస్థాపక|बारे में|संस्थापक|பற்றி|ಬಗ್ಗೆ|വിവരം|بانی|بارے/.test(lower);
  const isTeam =
    /team|member|committee|బృందం|టీం|टीम|दल|குழு/.test(lower);
  const isStates =
    /state|district|mandal|village|రాష్ట్ర|राज्य|மாநில|جغرافیہ/.test(lower);
  const isHelp =
    /help|support|tech|contact|phone|call|సహాయం|సంప్రదించ|सहायता|मदद|संपर्क|உதவி|مدد/.test(lower);

  let intent: 'navigate_tab' | 'explain' | 'help' = 'explain';
  let targetTab = 'about';
  let key: keyof typeof OFFLINE_SUMMARY_TEMPLATES = 'about';

  if (isRegistrations) {
    intent = 'navigate_tab';
    targetTab = 'registrations';
    key = 'registrations';
  } else if (isHelp) {
    intent = 'help';
    targetTab = 'technical_wing';
    key = 'help';
  } else if (isProjects) {
    intent = 'navigate_tab';
    targetTab = 'projects';
    key = 'projects';
  } else if (isStates) {
    intent = 'navigate_tab';
    targetTab = 'states';
    key = 'about';
  } else if (isTeam) {
    intent = 'navigate_tab';
    targetTab = 'team';
    key = 'about';
  } else if (isAbout) {
    intent = 'navigate_tab';
    targetTab = 'about';
    key = 'about';
  }

  const bucket = OFFLINE_SUMMARY_TEMPLATES[key] || OFFLINE_SUMMARY_TEMPLATES.about;
  const answerText = bucket[targetLang] || bucket.en;

  return {
    intent,
    targetTab,
    targetCircleId: undefined as string | undefined,
    answerText,
    requiresUserConfirmation: false,
    aiFallbackUsed: true
  };
}

export function registerMultilingualVoiceRoutes(app: express.Express, dataDir: string, cacheDbOverride?: DatabaseSync) {
  const cacheDb = cacheDbOverride || getCacheDb(dataDir);
  if (cacheDbOverride) {
    cacheDb.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS translations_cache (
        cache_key TEXT PRIMARY KEY,
        target_lang TEXT NOT NULL,
        source_text TEXT NOT NULL,
        translated_text TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }

  app.get('/api/voice/capabilities', (_req, res) => {
    const geminiConfigured = Boolean(String(process.env.GEMINI_API_KEY || '').trim());
    return res.json({
      geminiConfigured,
      languagesCount: SERVER_INDIAN_LANGUAGES.length,
      supportedLanguages: SERVER_INDIAN_LANGUAGES,
      features: {
        aiTranslation: geminiConfigured,
        aiSpeechToText: geminiConfigured,
        aiTextToSpeech: geminiConfigured,
        aiVoiceUnderstanding: geminiConfigured,
        privacyAudioRetention: 'none'
      }
    });
  });

  app.post('/api/i18n/translate', async (req, res) => {
    try {
      const targetLang = String(req.body?.targetLang || 'en').trim();
      const rawTexts = req.body?.texts;

      const langMeta = SERVER_LANG_MAP.get(targetLang);
      if (!langMeta) {
        return res.status(400).json({ error: 'Unsupported target language code.' });
      }
      if (!Array.isArray(rawTexts) || rawTexts.length === 0) {
        return res.status(400).json({ error: 'texts array is required.' });
      }
      if (rawTexts.length > 60) {
        return res.status(400).json({ error: 'Maximum 60 text items per batch request.' });
      }

      const cleanedTexts = rawTexts.map((item) => String(item ?? '').slice(0, 4000));
      if (targetLang === 'en') {
        const direct: Record<string, string> = {};
        for (const t of cleanedTexts) direct[t] = t;
        return res.json({ targetLang, translations: direct, cachedCount: cleanedTexts.length });
      }

      const translations: Record<string, string> = {};
      const missing: string[] = [];

      const selectStmt = cacheDb.prepare(
        'SELECT translated_text FROM translations_cache WHERE cache_key = ?'
      );

      for (const text of cleanedTexts) {
        const trimmed = text.trim();
        if (!trimmed) {
          translations[text] = text;
          continue;
        }
        const key = buildCacheKey(targetLang, trimmed);
        const cached = selectStmt.get(key) as { translated_text: string } | undefined;
        if (cached && cached.translated_text) {
          translations[text] = cached.translated_text;
        } else if (!missing.includes(trimmed)) {
          missing.push(trimmed);
        }
      }

      if (missing.length === 0) {
        return res.json({
          targetLang,
          translations,
          cachedCount: Object.keys(translations).length
        });
      }

      const ai = getGenAIClient();
      if (!ai) {
        return res.status(503).json({
          code: 'AI_SERVICE_UNAVAILABLE',
          error: `Live AI translation into ${langMeta.englishName} (${langMeta.nativeName}) is unavailable because GEMINI_API_KEY is not configured on the server.`,
          targetLang,
          translations
        });
      }

      const prompt = `Translate the following numbered UI and institutional strings from English into ${langMeta.englishName} (${langMeta.nativeName}) using authentic natural phrasing in the ${langMeta.script} script.
Rules:
1. Preserve proper names (like "Sri Kota Narasimha Murthy", "KOTA GROUP INDIA", "KECT", "ARIAN TRADE AGENCY", "SIONA PHARMACY"), Application IDs, COD numbers, emails, phone numbers, and URLs accurately (transliterate names naturally or keep standard Latin letters for IDs/URLs/emails).
2. Preserve meaning, formal respect, and accessibility clarity.
3. Return a JSON array of objects with exact index (0-based) and translated string matching each input item 1-to-1.

Input items:
${missing.map((s, idx) => `[${idx}] ${JSON.stringify(s)}`).join('\n')}`;

      const response = await generateStructuredTextWithFallback(ai, prompt, {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            index: { type: Type.INTEGER },
            translated: { type: Type.STRING }
          },
          required: ['index', 'translated']
        }
      });

      const parsed = JSON.parse(response.text || '[]') as Array<{
        index: number;
        translated: string;
      }>;

      const insertStmt = cacheDb.prepare(
        `INSERT OR REPLACE INTO translations_cache (cache_key, target_lang, source_text, translated_text, created_at)
         VALUES (?, ?, ?, ?, ?)`
      );
      const now = new Date().toISOString();

      const resolvedMissing = new Map<string, string>();
      for (const row of parsed) {
        const src = missing[row.index];
        if (src && typeof row.translated === 'string' && row.translated.trim()) {
          const val = row.translated.trim();
          resolvedMissing.set(src, val);
          insertStmt.run(buildCacheKey(targetLang, src), targetLang, src, val, now);
        }
      }

      for (const text of cleanedTexts) {
        const trimmed = text.trim();
        if (translations[text]) continue;
        if (resolvedMissing.has(trimmed)) {
          translations[text] = resolvedMissing.get(trimmed)!;
        }
      }

      return res.json({
        targetLang,
        translations,
        translatedCount: resolvedMissing.size
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('[i18n/translate] Error:', detail);
      return res.status(502).json({
        code: 'TRANSLATION_UPSTREAM_ERROR',
        error: 'Translation service is temporarily unavailable. Original text is preserved.',
        detail
      });
    }
  });

  app.post('/api/voice/transcribe', async (req, res) => {
    try {
      const audioBase64 = String(req.body?.audioBase64 || '').trim();
      const mimeType = String(req.body?.mimeType || 'audio/webm').trim();
      const targetLang = String(req.body?.targetLang || 'en').trim();

      if (!audioBase64) {
        return res.status(400).json({ error: 'Audio recording payload is required.' });
      }
      if (audioBase64.length > 8_500_000) {
        return res.status(413).json({ error: 'Audio clip exceeds maximum size limit.' });
      }
      const allowedMime = /^(audio\/(webm|ogg|mp4|mpeg|wav|aac|flac)|video\/webm)(;.*)?$/i;
      if (!allowedMime.test(mimeType)) {
        return res.status(400).json({ error: 'Unsupported audio MIME type.' });
      }

      const langMeta = SERVER_LANG_MAP.get(targetLang) || SERVER_LANG_MAP.get('en')!;
      const ai = getGenAIClient();
      if (!ai) {
        return res.status(503).json({
          code: 'AI_SERVICE_UNAVAILABLE',
          error: 'Cloud speech transcription requires GEMINI_API_KEY configuration on the server.'
        });
      }

      const cleanMime = mimeType.split(';')[0].trim();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: [
          {
            text: `Transcribe the spoken audio accurately. Expected language: ${langMeta.englishName} (${langMeta.nativeName}) in ${langMeta.script} script (or Indian English if spoken in English). Return ONLY the exact spoken transcript text with no commentary.`
          },
          {
            inlineData: {
              data: audioBase64,
              mimeType: cleanMime
            }
          }
        ]
      });

      const transcript = String(response.text || '').trim();
      // Audio is processed strictly in memory and never stored to disk.
      return res.json({ transcript, targetLang: langMeta.code });
    } catch (err) {
      console.error('[voice/transcribe] Error:', err);
      return res.status(502).json({
        code: 'TRANSCRIPTION_ERROR',
        error: 'Unable to transcribe voice recording right now. Please try speaking again or use the topic buttons below.'
      });
    }
  });

  app.post('/api/voice/understand', async (req, res) => {
    try {
      const transcript = String(req.body?.transcript || '').trim().slice(0, 1200);
      const targetLang = String(req.body?.targetLang || 'en').trim();
      const context = req.body?.context && typeof req.body.context === 'object' ? req.body.context : {};

      if (!transcript) {
        return res.status(400).json({ error: 'Spoken or typed query text is required.' });
      }

      const langMeta = SERVER_LANG_MAP.get(targetLang) || SERVER_LANG_MAP.get('en')!;
      const ai = getGenAIClient();

      if (!ai) {
        return res.json(matchOfflineIntent(transcript, langMeta.code));
      }

      const prompt = `You are the respectful, simple, voice-first Accessibility Assistant for KOTA GROUP INDIA and KECT INDIA.
Respond exclusively in ${langMeta.englishName} (${langMeta.nativeName}) using ${langMeta.script} script in short, clear, warm, easy-to-understand sentences suitable for listening aloud.

Verified Organization Facts:
${ORG_KNOWLEDGE_CONTEXT}

Current visitor context: ${JSON.stringify({ appArea: context.appArea || 'main', portalId: context.portalId || null })}
Visitor said: "${transcript}"

Safety & Scope Rules:
1. NEVER navigate to or mention modifying "indians_power". If asked about Indians Power, simply direct them to click its tile manually.
2. NEVER auto-submit forms, delete records, or execute approvals. Only open informational pages/tabs (e.g., registrations) and explain what the visitor can do next.
3. Choose intent:
   - "navigate_tab": open a tab in Main Website or KECT ("home", "about", "projects", "states", "team", "registrations", "technical_wing", "contact")
   - "open_circle": open an eligible circle ID from the list above (NEVER indians_power)
   - "help": open technical_wing or give helpline +91 82472 14979
   - "explain": answer their question directly with voice summary.`;

      const response = await generateStructuredTextWithFallback(ai, prompt, {
        type: Type.OBJECT,
        properties: {
          intent: { type: Type.STRING, enum: ['navigate_tab', 'open_circle', 'explain', 'help'] },
          targetTab: { type: Type.STRING },
          targetCircleId: { type: Type.STRING },
          answerText: { type: Type.STRING }
        },
        required: ['intent', 'answerText']
      });

      const parsed = JSON.parse(response.text || '{}') as {
        intent?: string;
        targetTab?: string;
        targetCircleId?: string;
        answerText?: string;
      };

      const safeCircleId =
        parsed.targetCircleId && parsed.targetCircleId !== 'indians_power'
          ? parsed.targetCircleId
          : undefined;

      return res.json({
        intent: parsed.intent || 'explain',
        targetTab: parsed.targetTab || undefined,
        targetCircleId: safeCircleId,
        answerText: parsed.answerText || matchOfflineIntent(transcript, langMeta.code).answerText,
        requiresUserConfirmation: false,
        aiFallbackUsed: false
      });
    } catch (err) {
      console.error('[voice/understand] Error:', err);
      const targetLang = String(req.body?.targetLang || 'en').trim();
      const transcript = String(req.body?.transcript || '').trim();
      return res.json(matchOfflineIntent(transcript, targetLang));
    }
  });

  app.post('/api/voice/tts', async (req, res) => {
    try {
      const text = String(req.body?.text || '').trim();
      const targetLang = String(req.body?.targetLang || 'en').trim();
      const roleTone = String(req.body?.roleTone || 'assistant').trim();

      if (!text) {
        return res.status(400).json({ error: 'Text content is required for voice playback.' });
      }
      if (text.length > 3500) {
        return res.status(400).json({ error: 'Text exceeds single audio clip length limit (3500 characters).' });
      }

      const langMeta = SERVER_LANG_MAP.get(targetLang) || SERVER_LANG_MAP.get('en')!;
      const ai = getGenAIClient();
      if (!ai) {
        return res.status(503).json({
          code: 'AI_SERVICE_UNAVAILABLE',
          error: `Natural AI voice playback in ${langMeta.englishName} (${langMeta.nativeName}) requires GEMINI_API_KEY configuration on the server.`
        });
      }

      const styleLead =
        roleTone === 'founder'
          ? `Read the following official Founder Message aloud in ${langMeta.englishName} with a warm, dignified, clear, and unhurried tone:\n\n`
          : roleTone === 'partner'
          ? `Read the following official Managing Partner Message aloud in ${langMeta.englishName} with a clear, confident, respectful, and unhurried tone:\n\n`
          : `Read the following helpful message aloud clearly and warmly in ${langMeta.englishName}:\n\n`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [{ parts: [{ text: `${styleLead}${text}` }] }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }
            }
          }
        }
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      const inlineData = part?.inlineData;
      if (!inlineData?.data) {
        return res.status(502).json({
          code: 'TTS_NO_AUDIO',
          error: 'Voice synthesis did not return audio data. Please read the on-screen message.'
        });
      }

      const playable = ensurePlayableAudioBase64(
        inlineData.data,
        inlineData.mimeType || 'audio/pcm'
      );

      return res.json({
        audioBase64: playable.audioBase64,
        mimeType: playable.mimeType,
        targetLang: langMeta.code
      });
    } catch (err) {
      console.error('[voice/tts] Error:', err);
      return res.status(502).json({
        code: 'TTS_ERROR',
        error: 'Cloud voice playback failed for this request.'
      });
    }
  });
}
