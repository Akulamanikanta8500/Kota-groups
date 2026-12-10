import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { APPROVED_PUBLIC_PHONE, maskPhoneDisplay } from '../../../utils/privacyMask';
import { SubCompanyConfig, LeatherFootwearCategory, LeatherFootwearStatus } from '../../../types';
import { INDIAN_STATES } from '../../../data/indianStates';
import { GeographicalDropdownBar } from '../../common/GeographicalDropdownBar';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';
import {
  Briefcase,
  Award,
  Building2,
  FileText,
  Upload,
  CheckCircle,
  AlertCircle,
  Search,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  ExternalLink,
  ChevronDown,
  Globe,
  Clock,
  Printer,
  Share2,
  Check,
  ShoppingBag,
  Factory,
  Scissors,
  Layers,
  ShieldCheck,
  Info
} from 'lucide-react';

// 11 Languages Supported
type LeatherLang =
  | 'en'
  | 'te'
  | 'hi'
  | 'ta'
  | 'kn'
  | 'ml'
  | 'mr'
  | 'bn'
  | 'gu'
  | 'pa'
  | 'or';

const LEATHER_LANGUAGES: { code: LeatherLang; label: string; nativeName: string }[] = [
  { code: 'en', label: 'English', nativeName: 'English' },
  { code: 'te', label: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ta', label: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'kn', label: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'mr', label: 'Marathi', nativeName: 'मराठी' },
  { code: 'bn', label: 'Bengali', nativeName: 'বাংলা' },
  { code: 'gu', label: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'pa', label: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'or', label: 'Odia', nativeName: 'ଓଡ଼ିଆ' }
];

const TRANSLATIONS: Record<
  LeatherLang,
  {
    tagline: string;
    subTagline: string;
    adTitle: string;
    adText: string;
    applyNowBtn: string;
    trackStatusBtn: string;
    visionTitle: string;
    visionText: string;
    catTitle: string;
    cat1Title: string;
    cat2Title: string;
    founderTitle: string;
    supportTitle: string;
    appealTitle: string;
  }
> = {
  en: {
    tagline: 'MANUFACTURING UNITS – FOOTWEAR SHOPS – SELF-EMPLOYMENT OPPORTUNITIES',
    subTagline: 'An Initiative of Kota Education and Charitable Trust, Supported by Kota Group',
    adTitle: 'TURN YOUR SKILLS INTO A SUCCESSFUL BUSINESS!',
    adText: 'Employment Opportunities Through Leather Manufacturing and Footwear Businesses. Are you trained or experienced in the leather industry but struggling to find suitable employment or establish your own business? Applications are invited to establish leather manufacturing centres or footwear shops across India.',
    applyNowBtn: 'Apply Now – Start Your Business Journey',
    trackStatusBtn: 'Track Application Status',
    visionTitle: 'OUR VISION – SELF-EMPLOYMENT THROUGH LEATHER & FOOTWEAR',
    visionText: 'Leather and Footwear is an important business opportunity for unemployed individuals who wish to establish their own livelihood. Our objective is to support eligible individuals who have industry knowledge, technical skills, and business interest but face financial difficulties.',
    catTitle: 'TWO MAIN APPLICATION CATEGORIES',
    cat1Title: 'A. Leather Manufacturing Units',
    cat2Title: 'B. Footwear Shop Establishment',
    founderTitle: "OUR FOUNDER'S VISION – SELF-EMPLOYMENT FOR EVERYONE",
    supportTitle: 'BUSINESS ESTABLISHMENT AND SELF-EMPLOYMENT SUPPORT',
    appealTitle: 'A BUSINESS OPPORTUNITY FOR THE UNEMPLOYED – A BETTER FUTURE THROUGH SELF-EMPLOYMENT'
  },
  te: {
    tagline: 'లెదర్ తయారీ యూనిట్లు – పాదరక్షల దుకాణాలు – స్వయం ఉపాధి అవకాశాలు',
    subTagline: 'కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ మరియు కోట గ్రూప్ ప్రతిష్టాత్మక పథకం',
    adTitle: 'మీ నైపుణ్యాన్ని విజయవంతమైన వ్యాపారంగా మార్చుకోండి!',
    adText: 'లెదర్ పరిశ్రమలో శిక్షణ లేదా అనుభవం ఉండి స్వయం ఉపాధి కోసం ఎదురుచూస్తున్న నిరుద్యోగులకు, లెదర్ ఉత్పత్తుల తయారీ కేంద్రాలు లేదా పాదరక్షల దుకాణాలను ప్రారంభించడానికి దరఖాస్తులను ఆహ్వానిస్తున్నాము.',
    applyNowBtn: 'ఇప్పుడే దరఖాస్తు చేయండి – మీ వ్యాపారాన్ని ప్రారంభించండి',
    trackStatusBtn: 'దరఖాస్తు స్థితిని తనిఖీ చేయండి',
    visionTitle: 'మా సంకల్పం – లెదర్ & పాదరక్షల పరిశ్రమల ద్వారా స్వయం ఉపాధి',
    visionText: 'నిరుద్యోగులకు గౌరవప్రదమైన జీవనోపాధి కల్పించడమే కోట ట్రస్ట్ ప్రధాన లక్ష్యం.',
    catTitle: 'రెండు ప్రధాన దరఖాస్తు విభాగాలు',
    cat1Title: 'ఎ. లెదర్ తయారీ యూనిట్లు',
    cat2Title: 'బి. పాదరక్షల రిటైల్ దుకాణాలు',
    founderTitle: 'వ్యవస్థాపకుల దార్శనికత – అందరికీ స్వయం ఉపాధి',
    supportTitle: 'వ్యాపార స్థాపన మరియు మార్గదర్శక మద్దతు',
    appealTitle: 'నిరుద్యోగుల కోసం వ్యాపార అవకాశం – స్వయం ఉపాధితో మెరుగైన భవిష్యత్తు'
  },
  hi: {
    tagline: 'चमड़ा विनिर्माण इकाइयां – फुटवियर दुकानें – स्वरोजगार के अवसर',
    subTagline: 'कोटा एजुकेशन एंड चैरिटेबल ट्रस्ट और कोटा ग्रुप की राष्ट्रीय पहल',
    adTitle: 'अपने कौशल को एक सफल व्यवसाय में बदलें!',
    adText: 'चमड़ा विनिर्माण और फुटवियर उद्योग के माध्यम से रोजगार और स्वरोजगार के अवसर। बेरोजगार और कुशल कारीगरों के लिए विनिर्माण इकाइयां और जूते-चप्पल की दुकानें स्थापित करने हेतु आवेदन आमंत्रित हैं।',
    applyNowBtn: 'अभी आवेदन करें – स्वरोजगार की शुरुआत करें',
    trackStatusBtn: 'आवेदन की स्थिति जांचें',
    visionTitle: 'हमारा दृष्टिकोण – चमड़ा और फुटवियर उद्योग द्वारा स्वरोजगार',
    visionText: 'बेरोजगार युवाओं को आत्मनिर्भर बनाना और स्थानीय स्तर पर विनिर्माण को बढ़ावा देना।',
    catTitle: 'दो मुख्य आवेदन श्रेणियां',
    cat1Title: 'क. चमड़ा विनिर्माण इकाइयां',
    cat2Title: 'ख. फुटवियर खुदरा दुकान स्थापना',
    founderTitle: 'संस्थापक की दूरदर्शिता – सभी के लिए स्वरोजगार',
    supportTitle: 'व्यवसाय स्थापना और तकनीकी सहयोग कार्यक्रम',
    appealTitle: 'बेरोजगारों के लिए व्यापार का अवसर – उज्ज्वल भविष्य की ओर कदम'
  },
  ta: {
    tagline: 'தோல் உற்பத்தி அலகுகள் – காலணி கடைகள் – சுயதொழில் வாய்ப்புகள்',
    subTagline: 'கோட்டா கல்வி மற்றும் தொண்டு அறக்கட்டளையின் தேசிய திட்டம்',
    adTitle: 'உங்கள் திறமையை வெற்றிகரமான வணிகமாக மாற்றுங்கள்!',
    adText: 'தோல் தயாரிப்பு மற்றும் காலணி விற்பனை நிலையங்கள் அமைப்பதற்கான அரிய வாய்ப்பு.',
    applyNowBtn: 'இப்போதே விண்ணப்பிக்கவும்',
    trackStatusBtn: 'விண்ணப்ப நிலையை சரிபார்க்கவும்',
    visionTitle: 'எங்கள் நோக்கம் – தோல் மற்றும் காலணி தொழில்கள் மூலம் சுயவேலைவாய்ப்பு',
    visionText: 'திறமையான வேலையற்ற இளைஞர்களுக்கு தொழில் தொடங்க வழிகாட்டுதலும் ஆதரவும் வழங்குதல்.',
    catTitle: 'இரண்டு முக்கிய விண்ணப்ப பிரிவுகள்',
    cat1Title: 'அ. தோல் உற்பத்தி அலகுகள்',
    cat2Title: 'ஆ. காலணி விற்பனை கடைகள்',
    founderTitle: 'நிறுவனரின் தொலைநோக்கு பார்வை – அனைவருக்கும் வேலைவாய்ப்பு',
    supportTitle: 'வணிக அமைப்பு மற்றும் சுயதொழில் ஆதரவு திட்டம்',
    appealTitle: 'சுயதொழில் மூலம் புதிய வாய்ப்புகள் – சிறந்த எதிர்காலம்'
  },
  kn: {
    tagline: 'ಚರ್ಮ ಉತ್ಪಾದನಾ ಘಟಕಗಳು – ಪಾದರಕ್ಷೆ ಅಂಗಡಿಗಳು – ಸ್ವಯಂ ಉದ್ಯೋಗಾವಕಾಶಗಳು',
    subTagline: 'ಕೋಟಾ ಎಜುಕೇಶನ್ ಅಂಡ್ ಚಾರಿಟೇಬಲ್ ಟ್ರಸ್ಟ್ ಮತ್ತು ಕೋಟಾ ಗ್ರೂಪ್ ಉಪಕ್ರಮ',
    adTitle: 'ನಿಮ್ಮ ಕೌಶಲ್ಯವನ್ನು ಯಶಸ್ವಿ ವ್ಯವಹಾರವಾಗಿ ಪರಿವರ್ತಿಸಿ!',
    adText: 'ಚರ್ಮ ಮತ್ತು ಪಾದರಕ್ಷೆ ಉದ್ಯಮದಲ್ಲಿ ಸ್ವಾವಲಂಬಿ ಉದ್ಯೋಗಾವಕಾಶಗಳು.',
    applyNowBtn: 'ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    trackStatusBtn: 'ಅರ್ಜಿ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ',
    visionTitle: 'ನಮ್ಮ ದೃಷ್ಟಿಕೋನ – ಚರ್ಮ ಮತ್ತು ಪಾದರಕ್ಷೆ ಉದ್ಯಮದ ಮೂಲಕ ಸ್ವಾವಲಂಬನೆ',
    visionText: 'ನಿರುದ್ಯೋಗಿಗಳಿಗೆ ಸುಸ್ಥಿರ ವ್ಯಾಪಾರ ಮತ್ತು ಜೀವನೋಪಾಯ ಬೆಂಬಲ.',
    catTitle: 'ಎರಡು ಮುಖ್ಯ ಅರ್ಜಿ ವಿಭಾಗಗಳು',
    cat1Title: 'ಎ. ಚರ್ಮ ಉತ್ಪಾದನಾ ಘಟಕಗಳು',
    cat2Title: 'ಬಿ. ಪಾದರಕ್ಷೆ ಚಿಲ್ಲರೆ ಅಂಗಡಿ ಸ್ಥಾಪನೆ',
    founderTitle: 'ಸ್ಥಾಪಕರ ದೃಷ್ಟಿಕೋನ – ಎಲ್ಲರಿಗೂ ಸ್ವಾವಲಂಬನೆ',
    supportTitle: 'ವ್ಯಾಪಾರ ಸ್ಥಾಪನೆ ಮತ್ತು ತಾಂತ್ರಿಕ ಬೆಂಬಲ',
    appealTitle: 'ನಿರುದ್ಯೋಗಿಗಳಿಗೆ ಉಜ್ವಲ ವ್ಯಾಪಾರ ಅವಕಾಶ'
  },
  ml: {
    tagline: 'ലെതർ നിർമ്മാണ യൂണിറ്റുകൾ – പാദരക്ഷാ ഷോപ്പുകൾ – സ്വയം തൊഴിൽ അവസരങ്ങൾ',
    subTagline: 'കോട്ട എജ്യുക്കേഷൻ ആൻഡ് ചാരിറ്റബിൾ ട്രസ്റ്റിന്റെ സംരംഭം',
    adTitle: 'നിങ്ങളുടെ കഴിവുകൾ ഒരു വിജയകരമായ ബിസിനസ്സാക്കി മാറ്റുക!',
    adText: 'ലെതർ വ്യവസായത്തിലും പാദരക്ഷാ വ്യാപാരത്തിലും തൊഴിലവസരങ്ങൾ.',
    applyNowBtn: 'ഇപ്പോൾ അപേക്ഷിക്കുക',
    trackStatusBtn: 'അപേക്ഷാ സ്ഥിതി പരിശോധിക്കുക',
    visionTitle: 'ഞങ്ങളുടെ കാഴ്ചപ്പാട് – സ്വയം തൊഴിൽ സൃഷ്ടി',
    visionText: 'തൊഴിൽരഹിതർക്ക് ശാശ്വതമായ വരുമാനമാർഗ്ഗം ഒരുക്കുന്നു.',
    catTitle: 'രണ്ട് പ്രധാന അപേക്ഷാ വിഭാഗങ്ങൾ',
    cat1Title: 'എ. ലെതർ നിർമ്മാണ യൂണിറ്റുകൾ',
    cat2Title: 'ബി. പാദരക്ഷാ റീട്ടെയിൽ ഷോപ്പുകൾ',
    founderTitle: 'സ്ഥാപകന്റെ കാഴ്ചപ്പാട് – എല്ലാവർക്കും സ്വയം തൊഴിൽ',
    supportTitle: 'ബിസിനസ്സ് സ്ഥാപന മാർഗ്ഗനിർദ്ദേശം',
    appealTitle: 'സുസ്ഥിര വികസനത്തിലൂടെ ശോഭനമായ ഭാവി'
  },
  mr: {
    tagline: 'लेदर मॅन्युफॅक्चरिंग युनिट्स – पादत्राणे दुकाने – स्वयंरोजगार संधी',
    subTagline: 'कोटा एज्युकेशन अँड चॅरिटेबल ट्रस्टचा राष्ट्रीय प्रकल्प',
    adTitle: 'आपल्या कौशल्याचे यशस्वी व्यवसायात रूपांतर करा!',
    adText: 'चर्मोद्योग व पादत्राणे व्यवसायात स्वयंरोजगाराच्या संधी.',
    applyNowBtn: 'आता अर्ज करा',
    trackStatusBtn: 'अर्जाची स्थिती तपासा',
    visionTitle: 'आमचा दृष्टिकोन – उद्योजकतेला प्रोत्साहन',
    visionText: 'स्थानिक पातळीवर उत्पादन आणि व्यवसायाची उभारणी.',
    catTitle: 'दोन प्रमुख अर्ज श्रेणी',
    cat1Title: 'अ. लेदर मॅन्युफॅक्चरिंग युनिट्स',
    cat2Title: 'ब. फुटवेअर रिटेल स्टोअर्स',
    founderTitle: 'संस्थापकांचे व्हिजन – सर्वांसाठी स्वयंरोजगार',
    supportTitle: 'व्यवसाय उभारणी आणि प्रशिक्षण साहाय्य',
    appealTitle: 'उद्योजकतेतून स्वावलंबी भविष्याची निर्मिती'
  },
  bn: {
    tagline: 'চামড়া উৎপাদন ইউনিট – পাদুকা দোকান – স্বকর্মসংস্থান সুযোগ',
    subTagline: 'কোটা এডুকেশন অ্যান্ড চ্যারিটেবল ট্রাস্টের জাতীয় উদ্যোগ',
    adTitle: 'আপনার দক্ষতাকে একটি সফল ব্যবসায় পরিণত করুন!',
    adText: 'চামড়া প্রক্রিয়াকরণ ও জুতো-চপ্পল বিক্রির মাধ্যমে কর্মসংস্থানের সুযোগ।',
    applyNowBtn: 'এখনই আবেদন করুন',
    trackStatusBtn: 'আবেদনের স্থিতি দেখুন',
    visionTitle: 'আমাদের লক্ষ্য – স্বকর্মসংস্থান ও শিল্প বিকাশ',
    visionText: 'দক্ষ বেকার যুবক ও উদ্যোক্তাদের স্থায়ী আয়ের ব্যবস্থা।',
    catTitle: 'দুটি প্রধান আবেদন বিভাগ',
    cat1Title: 'ক. চামড়া উৎপাদন ইউনিট',
    cat2Title: 'খ. পাদুকা খুচরা দোকান',
    founderTitle: 'প্রতিষ্ঠাতার দূরদর্শিতা – সবার জন্য স্বাবলম্বন',
    supportTitle: 'ব্যবসা স্থাপন ও প্রযুক্তিগত সহায়তা',
    appealTitle: 'স্বাবলম্বী হয়ে নতুন ভবিষ্যৎ গড়ুন'
  },
  gu: {
    tagline: 'લેધર ઉત્પાદન એકમો – ફૂટવેર દુકાનો – સ્વરોજગાર તકો',
    subTagline: 'કોટા એજ્યુકેશન એન્ડ ચેરિટેબલ ટ્રસ્ટની મહત્વપૂર્ણ પહેલ',
    adTitle: 'તમારી આવડતને સફળ વ્યવસાયમાં રૂપાંતરિત કરો!',
    adText: 'ચામડા ઉદ્યોગ અને ફૂટવેર રિટેલ દુકાનો માટે અરજીઓ આમંત્રિત છે.',
    applyNowBtn: 'હમણાં જ અરજી કરો',
    trackStatusBtn: 'અરજીની સ્થિતિ તપાસો',
    visionTitle: 'અમારો સંકલ્પ – સ્વરોજગાર નિર્માણ',
    visionText: 'બેરોજગાર યુવાનો માટે આત્મનિર્ભરતાનું માધ્યમ.',
    catTitle: 'બે મુખ્ય અરજી શ્રેણીઓ',
    cat1Title: 'એ. લેધર મેન્યુફેક્ચરિંગ યુનિટ્સ',
    cat2Title: 'બી. ફૂટવેર રિટેલ શોપ સ્થાપના',
    founderTitle: 'સ્થાપકનું વિઝન – સર્વ માટે રોજગાર',
    supportTitle: 'વ્યવસાય સ્થાપના સહાયતા કાર્યક્રમ',
    appealTitle: 'આત્મનિર્ભરતા તરફ એક મહત્વનું પગલું'
  },
  pa: {
    tagline: 'ਚਮੜਾ ਨਿਰਮਾਣ ਇਕਾਈਆਂ – ਫੁੱਟਵੀਅਰ ਦੁਕਾਨਾਂ – ਸਵੈ-ਰੋਜ਼ਗਾਰ ਦੇ ਮੌਕੇ',
    subTagline: 'ਕੋਟਾ ਐਜੂਕੇਸ਼ਨ ਐਂਡ ਚੈਰੀਟੇਬਲ ਟਰੱਸਟ ਦਾ ਰਾਸ਼ਟਰੀ ਪ੍ਰੋਜੈਕਟ',
    adTitle: 'ਆਪਣੇ ਹੁਨਰ ਨੂੰ ਇੱਕ ਕਾਮਯਾਬ ਕਾਰੋਬਾਰ ਵਿੱਚ ਬਦਲੋ!',
    adText: 'ਚਮੜਾ ਉਦਯੋਗ ਅਤੇ ਜੁੱਤੀਆਂ ਦੀਆਂ ਦੁਕਾਨਾਂ ਸਥਾਪਤ ਕਰਨ ਲਈ ਸੁਨਹਿਰੀ ਮੌਕਾ।',
    applyNowBtn: 'ਹੁਣੇ ਅਰਜ਼ੀ ਦਿਓ',
    trackStatusBtn: 'ਅਰਜ਼ੀ ਦੀ ਸਥਿਤੀ ਦੇਖੋ',
    visionTitle: 'ਸਾਡਾ ਸੰਕਲਪ – ਸਵੈ-ਰੋਜ਼ਗਾਰ ਦੀ ਸਿਰਜਣਾ',
    visionText: 'ਨੌਜਵਾਨਾਂ ਨੂੰ ਆਪਣੇ ਕਾਰੋਬਾਰ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਮਾਰਗਦਰਸ਼ਨ।',
    catTitle: 'ਦੋ ਮੁੱਖ ਅਰਜ਼ੀ ਸ਼੍ਰੇਣੀਆਂ',
    cat1Title: 'ੳ. ਚਮੜਾ ਨਿਰਮਾਣ ਇਕਾਈਆਂ',
    cat2Title: 'ਅ. ਫੁੱਟਵੀਅਰ ਰਿਟੇਲ ਦੁਕਾਨਾਂ',
    founderTitle: 'ਬਾਨੀ ਦੀ ਦੂਰਅੰਦੇਸ਼ੀ – ਹਰੇਕ ਲਈ ਰੋਜ਼ਗਾਰ',
    supportTitle: 'ਕਾਰੋਬਾਰ ਸਥਾਪਨਾ ਸਹਿਯੋਗ',
    appealTitle: 'ਸਵੈ-ਰੋਜ਼ਗਾਰ ਨਾਲ ਬਿਹਤਰ ਭਵਿੱਖ ਦੀ ਸ਼ੁਰੂਆਤ'
  },
  or: {
    tagline: 'ଚମଡ଼ା ଉତ୍ପାଦନ ୟୁନିଟ୍ – ପାଦରକ୍ଷା ଦୋକାନ – ସ୍ୱରୋଜଗାର ସୁଯୋଗ',
    subTagline: 'କୋଟା ଏଜୁକେସନ ଆଣ୍ଡ ଚାରିଟେବଲ ଟ୍ରଷ୍ଟର ଜାତୀୟ ପ୍ରକଳ୍ପ',
    adTitle: 'ନିଜର ଦକ୍ଷତାକୁ ଏକ ସଫଳ ବ୍ୟବସାୟରେ ପରିଣତ କରନ୍ତୁ!',
    adText: 'ଚମଡ଼ା ଶିଳ୍ପ ଓ ପାଦରକ୍ଷା ଦୋକାନ ସ୍ଥାପନ ପାଇଁ ଯୋଗ୍ୟ ପ୍ରାର୍ଥୀଙ୍କ ଠାରୁ ଆବେଦନ ଆହ୍ୱାନ।',
    applyNowBtn: 'ବର୍ତ୍ତମାନ ଆବେଦନ କରନ୍ତୁ',
    trackStatusBtn: 'ଆବେଦନ ସ୍ଥିତି ଯାଞ୍ଚ କରନ୍ତୁ',
    visionTitle: 'ଆମର ଦୃଷ୍ଟିକୋଣ – ସ୍ୱରୋଜଗାର ମାଧ୍ୟମରେ ସ୍ୱାବଲମ୍ବନ',
    visionText: 'ନିରୁଦ୍ଧିଷ୍ଟ ଯୁବକମାନଙ୍କୁ ସ୍ୱାବଲମ୍ବୀ କରିବା ଏବଂ ବ୍ୟବସାୟିକ ସହଯୋଗ ପ୍ରଦାନ।',
    catTitle: 'ଦୁଇଟି ପ୍ରମୁଖ ଆବେଦନ ବିଭାଗ',
    cat1Title: 'କ. ଚମଡ଼ା ଉତ୍ପାଦନ ୟୁନିଟ୍',
    cat2Title: 'ଖ. ପାଦରକ୍ଷା ଖୁଚୁରା ଦୋକାନ',
    founderTitle: 'ପ୍ରତିଷ୍ଠାତାଙ୍କ ଦୂରଦୃଷ୍ଟି – ସମସ୍ତଙ୍କ ପାଇଁ ସ୍ୱରୋଜଗାର',
    supportTitle: 'ବ୍ୟବସାୟ ପ୍ରତିଷ୍ଠା ସହାୟତା କାର୍ଯ୍ୟକ୍ରମ',
    appealTitle: 'ସ୍ୱରୋଜଗାର ଦ୍ୱାରା ଉନ୍ନତ ଭବିଷ୍ୟତ'
  }
};

interface Props {
  company: SubCompanyConfig;
}

export const KotaLeatherFootwearFullSection: React.FC<Props> = ({ company }) => {
  const {
    leatherApplications,
    leatherUnits,
    submitLeatherApplication,
    selectedGeography
  } = useApp();

  React.useEffect(() => {
    if (selectedGeography.state) {
      setFormData((prev) => ({
        ...prev,
        state: selectedGeography.state,
        district: selectedGeography.parliamentaryConstituency || prev.district,
        mandalTaluk: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.mandalTaluk,
        preferredBusinessLocation: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.preferredBusinessLocation
      }));
    }
  }, [selectedGeography]);

  const [currentLang, setCurrentLang] = useState<LeatherLang>('en');
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  // Navigation tab inside dedicated section
  const [activeSection, setActiveSection] = useState<
    'home' | 'vision' | 'categories' | 'register' | 'tracker' | 'support' | 'directory' | 'founder' | 'appeal'
  >('home');

  // Selected Category for Registration Form
  const [selectedCategory, setSelectedCategory] = useState<LeatherFootwearCategory>('leather_manufacturing');

  // Registration Form State
  const [formData, setFormData] = useState({
    // Common fields
    applicantFullName: '',
    mobileNumber: '',
    whatsappNumber: '',
    emailAddress: '',
    age: '',
    gender: 'Male',
    state: 'Tamil Nadu',
    district: '',
    mandalTaluk: '',
    villageTown: '',
    educationalQualification: 'Secondary School / Technical Certificate',
    technicalTraining: '',
    workExperience: '',
    financialBackground: '',
    preferredBusinessLocation: '',
    additionalInformation: '',
    declarationAccepted: false,
    // Manufacturing specific
    leatherExperience: '',
    manufacturingSkills: '',
    previousMfgExperience: '',
    proposedProducts: '',
    requiredMachinery: '',
    proposedCapacity: '',
    availableWorkspace: '',
    proposedEmployees: '',
    estimatedInvestment: '',
    // Retail shop specific
    retailExperience: '',
    preferredShopLocation: '',
    availablePremises: 'Yes' as 'Yes' | 'No',
    premisesOwnershipRental: '',
    approximateShopSize: '',
    proposedBusinessPlan: '',
    expectedInitialInvestment: ''
  });

  // Submission Feedback State
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Status Tracker State
  const [trackerQuery, setTrackerQuery] = useState('');
  const [trackedApplication, setTrackedApplication] = useState<typeof leatherApplications[0] | null>(null);
  const [trackerSearched, setTrackerSearched] = useState(false);

  // Directory Filter State
  const [unitStateFilter, setUnitStateFilter] = useState('all');
  const [unitSearch, setUnitSearch] = useState('');

  // Handle Form Change
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!formData.applicantFullName.trim()) {
      setSubmitError('Please enter Applicant Full Name.');
      return;
    }
    if (!formData.mobileNumber.trim() || formData.mobileNumber.length < 10) {
      setSubmitError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!formData.district.trim()) {
      setSubmitError('Please enter your District.');
      return;
    }
    if (!formData.mandalTaluk.trim()) {
      setSubmitError('Please enter your Mandal / Taluk.');
      return;
    }
    if (!formData.declarationAccepted) {
      setSubmitError('You must accept the declaration confirming all submitted information is genuine.');
      return;
    }

    setIsSubmitting(true);
    try {
      const generatedId = submitLeatherApplication({
        category: selectedCategory,
        applicantFullName: formData.applicantFullName.trim(),
        mobileNumber: formData.mobileNumber.trim(),
        whatsappNumber: formData.whatsappNumber.trim() || formData.mobileNumber.trim(),
        emailAddress: formData.emailAddress.trim(),
        age: formData.age || '28',
        gender: formData.gender,
        state: formData.state,
        district: formData.district.trim(),
        mandalTaluk: formData.mandalTaluk.trim(),
        villageTown: formData.villageTown.trim(),
        educationalQualification: formData.educationalQualification,
        technicalTraining: formData.technicalTraining.trim(),
        workExperience: formData.workExperience.trim(),
        financialBackground: formData.financialBackground.trim(),
        preferredBusinessLocation: formData.preferredBusinessLocation.trim(),
        additionalInformation: formData.additionalInformation.trim(),
        declarationAccepted: true,
        photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        identityProofUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
        leatherExperience: formData.leatherExperience,
        manufacturingSkills: formData.manufacturingSkills,
        previousMfgExperience: formData.previousMfgExperience,
        proposedProducts: formData.proposedProducts,
        requiredMachinery: formData.requiredMachinery,
        proposedCapacity: formData.proposedCapacity,
        availableWorkspace: formData.availableWorkspace,
        proposedEmployees: formData.proposedEmployees,
        estimatedInvestment: formData.estimatedInvestment,
        retailExperience: formData.retailExperience,
        preferredShopLocation: formData.preferredShopLocation,
        availablePremises: formData.availablePremises,
        premisesOwnershipRental: formData.premisesOwnershipRental,
        approximateShopSize: formData.approximateShopSize,
        proposedBusinessPlan: formData.proposedBusinessPlan,
        expectedInitialInvestment: formData.expectedInitialInvestment
      });

      setSubmittedAppId(generatedId);
      setIsSubmitting(false);
    } catch (err) {
      setSubmitError('Submission failed. Please check fields and retry.');
      setIsSubmitting(false);
    }
  };

  // Status Search
  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackerSearched(true);
    const q = trackerQuery.trim().toLowerCase();
    if (!q) {
      setTrackedApplication(null);
      return;
    }
    const qDigits = q.replace(/\D/g, '');
    const found = leatherApplications.find(
      (app) =>
        app.applicationId.toLowerCase() === q ||
        (qDigits.length >= 10 && app.mobileNumber.replace(/\D/g, '') === qDigits)
    );
    setTrackedApplication(found || null);
  };

  // Copy ID
  const handleCopy = (idText: string) => {
    navigator.clipboard.writeText(idText);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Filtered Units
  const filteredUnits = leatherUnits.filter((unit) => {
    const matchState = unitStateFilter === 'all' || unit.state === unitStateFilter;
    const matchSearch =
      !unitSearch ||
      unit.name.toLowerCase().includes(unitSearch.toLowerCase()) ||
      unit.district.toLowerCase().includes(unitSearch.toLowerCase()) ||
      unit.ownerName.toLowerCase().includes(unitSearch.toLowerCase()) ||
      unit.category.toLowerCase().includes(unitSearch.toLowerCase());
    return matchState && matchSearch;
  });

  return (
    <div className="w-full bg-slate-900 text-slate-100 font-sans selection:bg-amber-600 selection:text-white">
      {/* =========================================================================
          TOP BANNER: BRAND, TRUST NOTICE & MULTILINGUAL BAR
          ========================================================================= */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-yellow-950 border-b border-amber-800/40 px-4 py-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Logo & Headline */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-950/80 p-1.5 shadow-lg border border-amber-400/40 shrink-0 flex items-center justify-center">
              <img
                src={company.logoImage || '/assets/tiles/kota_leather_and_footwear.jpg'}
                alt="Kota Leather and Footwear Logo"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/40">
                  National Self-Employment Project
                </span>
                <span className="text-[11px] text-yellow-300 font-semibold hidden sm:inline">
                  Kota Education & Charitable Trust (KECT) & Kota Group
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-1.5 mt-0.5">
                <span>KOTA LEATHER & FOOTWEAR</span>
                <span className="text-amber-400 text-xs font-bold px-2 py-0.5 rounded bg-amber-950 border border-amber-700/50">
                  Manufacturing & Retail Initiative
                </span>
              </h1>
            </div>
          </div>

          {/* 11-Language Selector */}
          <div className="flex items-center gap-2 bg-slate-800/90 px-3 py-1.5 rounded-xl border border-amber-700/40 text-xs">
            <Globe className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-slate-400 text-[11px] font-semibold hidden sm:inline">Language:</span>
            <select
              value={currentLang}
              onChange={(e) => setCurrentLang(e.target.value as LeatherLang)}
              className="bg-transparent text-amber-300 font-bold focus:outline-hidden cursor-pointer text-xs"
            >
              {LEATHER_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-slate-100">
                  {lang.nativeName} ({lang.label})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* =========================================================================
          CIRCLE MENU BAR (Dedicated Sticky Quick-Navigation Menu)
          ========================================================================= */}
      <div className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-amber-800/40 px-3 py-2.5 shadow-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-2 no-scrollbar py-0.5">
          <GeographicalDropdownBar variant="navbar" />
          {[
            { id: 'home', label: 'Home & Publicity', icon: Sparkles },
            { id: 'vision', label: 'Vision & Objectives', icon: Award },
            { id: 'categories', label: '2 Main Categories', icon: Layers },
            { id: 'register', label: 'Apply Now (Registration)', icon: FileText, highlight: true },
            { id: 'tracker', label: 'Check Status', icon: Search },
            { id: 'support', label: 'Support Programme', icon: Briefcase },
            { id: 'directory', label: 'Verified Directory', icon: Building2 },
            { id: 'founder', label: "Founder's Vision", icon: Award },
            { id: 'appeal', label: 'Public Appeal', icon: Info }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id as any);
                  const el = document.getElementById(`leather-sec-${item.id}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-300'
                    : item.highlight
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black shadow-sm hover:brightness-110'
                    : 'bg-slate-900/90 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${item.highlight ? 'text-slate-950' : 'text-amber-400'}`} />
                <span>{item.label}</span>
                {item.highlight && (
                  <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse ml-0.5" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          SECTION 1: HERO & OFFICIAL PROMOTIONAL SECTION
          ========================================================================= */}
      <section id="leather-sec-home" className="relative overflow-hidden py-10 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Main Visual Poster / Hero Card */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/30 shadow-2xl bg-gradient-to-br from-slate-950 via-amber-950/60 to-slate-900 p-6 sm:p-10">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-yellow-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Heading & Advertisement */}
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-900/60 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-wider">
                  <Scissors className="w-4 h-4 text-amber-400" />
                  <span>{t.tagline}</span>
                </div>

                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                  KOTA LEATHER & FOOTWEAR
                </h2>
                <p className="text-yellow-400 font-bold text-sm sm:text-base">
                  {t.subTagline}
                </p>

                {/* Section 2: Main Advertisement */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-amber-600/40 shadow-inner space-y-2.5">
                  <div className="flex items-center gap-2 text-amber-300 font-black text-sm uppercase tracking-wide">
                    <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
                    <span>{t.adTitle}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {t.adText}
                  </p>
                </div>

                {/* 6 Opportunities Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-xs">
                  {[
                    '1. Leather Mfg Units',
                    '2. Footwear Mfg Units',
                    '3. Footwear Retail Shops',
                    '4. Leather Products Mfg',
                    '5. Leather Goods & Bags',
                    '6. Distribution & Sales'
                  ].map((opp, idx) => (
                    <div key={idx} className="p-2 rounded-lg bg-slate-950/80 border border-amber-500/30 text-amber-200 font-medium flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="text-[11px]">{opp}</span>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <button
                    onClick={() => {
                      setActiveSection('register');
                      document.getElementById('leather-sec-register')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-sm tracking-wide shadow-lg transition transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{t.applyNowBtn}</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveSection('tracker');
                      document.getElementById('leather-sec-tracker')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-white font-bold text-sm border border-amber-700/60 transition cursor-pointer flex items-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>{t.trackStatusBtn}</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveSection('directory');
                      document.getElementById('leather-sec-directory')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold text-sm border border-slate-700 transition cursor-pointer flex items-center gap-2"
                  >
                    <Building2 className="w-4 h-4 text-amber-400" />
                    <span>View Approved Units</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Key Showcase Card */}
              <div className="lg:col-span-5 space-y-4">
                <div className="relative rounded-2xl overflow-hidden border-2 border-amber-500/50 shadow-2xl bg-slate-950 group">
                  <img
                    src="/assets/tiles/kota_leather_and_footwear.jpg"
                    alt="Kota Leather and Footwear"
                    className="w-full h-56 sm:h-64 object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                  {/* Top Badge */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-amber-400/50 text-amber-300 text-[10px] font-black uppercase tracking-wider shadow-lg">
                      <Sparkles className="w-3 h-3 text-yellow-400" />
                      Self-Employment Initiative
                    </span>
                  </div>

                  {/* Bottom Caption */}
                  <div className="absolute bottom-0 inset-x-0 p-3 text-left bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent">
                    <p className="text-xs font-black text-white tracking-wide flex items-center gap-1.5">
                      <span>KOTA LEATHER & FOOTWEAR</span>
                      <span className="text-amber-400 font-semibold text-[11px]">· Manufacturing & Retail</span>
                    </p>
                    <p className="text-[10px] text-slate-300 leading-tight mt-0.5">
                      Supporting artisans, entrepreneurs, and unemployed youth across India
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900/90 rounded-2xl p-4 border border-amber-500/30 text-center space-y-3 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white text-left">Quality Leather & Footwear</h3>
                      <p className="text-xs text-amber-300 text-left">100% Genuine Craftsmanship</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-400/40 text-[10px] font-bold text-amber-300">
                      Trust Supported
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-left pt-2 border-t border-slate-800 text-xs">
                    <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                      <div className="text-amber-400 font-mono font-bold text-lg">{leatherUnits.length}</div>
                      <div className="text-[10px] text-slate-400">Approved Units</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                      <div className="text-yellow-400 font-mono font-bold text-lg">{leatherApplications.length}</div>
                      <div className="text-[10px] text-slate-400">Applications Received</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 pt-1">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>Statutory & Labour Law Compliance Supported</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: VISION AND OBJECTIVES
          ========================================================================= */}
      <section id="leather-sec-vision" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50 bg-slate-950/60">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Strategic Mission
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {t.visionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {t.visionText}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Encourage Entrepreneurs',
                desc: 'Support local entrepreneurs with technical and business setup guidance.',
                icon: Briefcase
              },
              {
                title: 'Establish Mfg Units',
                desc: 'Set up sustainable manufacturing centres for shoes, bags, and accessories.',
                icon: Factory
              },
              {
                title: 'Create Retail Shops',
                desc: 'Enable unemployed youth to operate viable footwear retail stores.',
                icon: ShoppingBag
              },
              {
                title: 'Employment Generation',
                desc: 'Train skilled workers and create long-term local jobs in every district.',
                icon: Award
              }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-5 rounded-2xl bg-slate-900/90 border border-amber-700/30 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-500/40 flex items-center justify-center text-amber-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: TWO MAIN APPLICATION CATEGORIES
          ========================================================================= */}
      <section id="leather-sec-categories" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Application Opportunities
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {t.catTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Choose the opportunity that fits your skills and entrepreneurial aspirations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category A: Leather Manufacturing Units */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-amber-950/30 to-slate-950 border-2 border-amber-500/40 shadow-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-900/60 border border-amber-400/40 text-amber-300 text-xs font-bold">
                  <Factory className="w-3.5 h-3.5" />
                  <span>Category A</span>
                </div>
                <h3 className="text-xl font-black text-white">
                  {t.cat1Title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  For trained and experienced leather industry professionals. Invite applications from people with knowledge or experience in leather processing, product manufacturing, leather footwear, bags, belts, wallets, cutting, stitching, and manufacturing unit management.
                </p>
                <div className="space-y-1.5 pt-2 text-xs text-slate-400 border-t border-slate-800">
                  <p className="font-semibold text-amber-300">Eligible Product Lines:</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                    <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-amber-400" /> Leather Footwear</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-amber-400" /> Leather Bags & Backpacks</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-amber-400" /> Belts & Wallets</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-amber-400" /> Industrial Safety Footwear</li>
                  </ul>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedCategory('leather_manufacturing');
                  setActiveSection('register');
                  document.getElementById('leather-sec-register')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-md"
              >
                <FileText className="w-4 h-4" />
                <span>Apply for Manufacturing Unit</span>
              </button>
            </div>

            {/* Category B: Footwear Shop Establishment */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-amber-950/30 to-slate-950 border-2 border-yellow-500/40 shadow-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-900/60 border border-yellow-400/40 text-yellow-300 text-xs font-bold">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Category B</span>
                </div>
                <h3 className="text-xl font-black text-white">
                  {t.cat2Title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Self-employment opportunities for economically disadvantaged unemployed people who wish to establish and operate footwear retail shops. Includes store location identification, product sourcing guidance, inventory management, and retail training.
                </p>
                <div className="space-y-1.5 pt-2 text-xs text-slate-400 border-t border-slate-800">
                  <p className="font-semibold text-yellow-300">Support Opportunities:</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                    <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-yellow-400" /> Store Location Feasibility</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-yellow-400" /> Wholesale Product Sourcing</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-yellow-400" /> Billing & Inventory Setup</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-yellow-400" /> Retail Sales Training</li>
                  </ul>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedCategory('footwear_retail_shop');
                  setActiveSection('register');
                  document.getElementById('leather-sec-register')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-md"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Apply for Footwear Shop</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: REGISTRATION APPLICATION FORM (MENU BAR → REGISTRATION)
          ========================================================================= */}
      <section id="leather-sec-register" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50 bg-slate-950/80">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Menu Bar → Registration
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              Kota Leather & Footwear Application Form
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Submit your detailed application for establishment of Leather Manufacturing Units, Footwear Manufacturing Units, or Footwear Retail Shops.
            </p>
          </div>

          {/* Submission Success Banner */}
          {submittedAppId && (
            <div className="p-6 rounded-2xl bg-amber-950/80 border-2 border-amber-400 text-center space-y-3 shadow-2xl animate-in fade-in">
              <CheckCircle className="w-12 h-12 text-amber-400 mx-auto" />
              <h3 className="text-lg font-black text-white">Application Successfully Submitted!</h3>
              <p className="text-xs sm:text-sm text-slate-200">
                Your application has been registered in the Kota Leather & Footwear official database.
              </p>
              <div className="inline-flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-xl border border-amber-500/50">
                <span className="text-xs text-slate-400 font-mono">Application ID:</span>
                <span className="font-mono font-black text-amber-300 text-base">{submittedAppId}</span>
                <button
                  onClick={() => handleCopy(submittedAppId)}
                  className="ml-2 px-2.5 py-1 bg-amber-500 text-slate-950 font-bold text-xs rounded hover:bg-amber-400 transition"
                >
                  {copiedId ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Save this Application ID to track verification progress in the "Check Status" section.
              </p>
            </div>
          )}

          {/* Form Container */}
          <div className="bg-slate-900/90 rounded-3xl border border-amber-700/40 p-6 sm:p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Step 1: Select Application Category */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Step 1: Select Application Category *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'leather_manufacturing', label: '1. Leather Manufacturing Unit', icon: Factory },
                    { id: 'footwear_manufacturing', label: '2. Footwear Manufacturing Unit', icon: Scissors },
                    { id: 'footwear_retail_shop', label: '3. Footwear Retail Shop', icon: ShoppingBag }
                  ].map((cat) => {
                    const Icon = cat.icon;
                    const isSel = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id as LeatherFootwearCategory)}
                        className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                          isSel
                            ? 'bg-amber-950 border-amber-400 text-white ring-2 ring-amber-400/50 shadow-md'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isSel ? 'text-amber-400' : 'text-slate-500'}`} />
                        <span className="text-xs font-bold">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Common Applicant Details */}
              <div className="pt-4 border-t border-slate-800 space-y-4">
                <h3 className="text-sm font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span>Applicant Personal & Location Details</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Applicant Full Name *</label>
                    <input
                      type="text"
                      name="applicantFullName"
                      value={formData.applicantFullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      name="mobileNumber"
                      value={formData.mobileNumber}
                      onChange={handleChange}
                      placeholder="+91 98400 XXXXX"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">WhatsApp Number</label>
                    <input
                      type="tel"
                      name="whatsappNumber"
                      value={formData.whatsappNumber}
                      onChange={handleChange}
                      placeholder="WhatsApp contact number"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      name="emailAddress"
                      value={formData.emailAddress}
                      onChange={handleChange}
                      placeholder="your.email@example.com"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Age & Gender</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleChange}
                        placeholder="Age"
                        className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      />
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">State *</label>
                    <select
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s.code} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">District *</label>
                    <input
                      type="text"
                      name="district"
                      value={formData.district}
                      onChange={handleChange}
                      placeholder="District"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Mandal / Taluk / Block *</label>
                    <input
                      type="text"
                      name="mandalTaluk"
                      value={formData.mandalTaluk}
                      onChange={handleChange}
                      placeholder="Mandal / Taluk"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Village / Town</label>
                    <input
                      type="text"
                      name="villageTown"
                      value={formData.villageTown}
                      onChange={handleChange}
                      placeholder="Village / Town"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Educational Qualification</label>
                    <input
                      type="text"
                      name="educationalQualification"
                      value={formData.educationalQualification}
                      onChange={handleChange}
                      placeholder="e.g. 10th / 12th / ITI / Diploma / Degree"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Technical Training Details</label>
                    <input
                      type="text"
                      name="technicalTraining"
                      value={formData.technicalTraining}
                      onChange={handleChange}
                      placeholder="e.g. Leather stitching, pattern cutting, footwear craft"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Work Experience</label>
                    <input
                      type="text"
                      name="workExperience"
                      value={formData.workExperience}
                      onChange={handleChange}
                      placeholder="Years and type of prior experience"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-300 mb-1">Preferred Business Location & Financial Background</label>
                    <input
                      type="text"
                      name="preferredBusinessLocation"
                      value={formData.preferredBusinessLocation}
                      onChange={handleChange}
                      placeholder="Proposed location address or market area"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Category Specific Fields */}
              {selectedCategory !== 'footwear_retail_shop' ? (
                /* Manufacturing Application Details */
                <div className="pt-4 border-t border-slate-800 space-y-4">
                  <h3 className="text-sm font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
                    <Factory className="w-4 h-4" />
                    <span>Manufacturing Unit Details</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Leather Industry Experience</label>
                      <input
                        type="text"
                        name="leatherExperience"
                        value={formData.leatherExperience}
                        onChange={handleChange}
                        placeholder="e.g. 5 years in shoe upper stitching"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Manufacturing Skills</label>
                      <input
                        type="text"
                        name="manufacturingSkills"
                        value={formData.manufacturingSkills}
                        onChange={handleChange}
                        placeholder="e.g. Sole molding, lasting, leather skiving"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Proposed Products</label>
                      <input
                        type="text"
                        name="proposedProducts"
                        value={formData.proposedProducts}
                        onChange={handleChange}
                        placeholder="e.g. Formal shoes, school shoes, leather belts, bags"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Required Machinery</label>
                      <input
                        type="text"
                        name="requiredMachinery"
                        value={formData.requiredMachinery}
                        onChange={handleChange}
                        placeholder="e.g. Heavy post-bed sewing, clicking press"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Proposed Manufacturing Capacity</label>
                      <input
                        type="text"
                        name="proposedCapacity"
                        value={formData.proposedCapacity}
                        onChange={handleChange}
                        placeholder="e.g. 100 pairs per day"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Available Workspace & Employees</label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          name="availableWorkspace"
                          value={formData.availableWorkspace}
                          onChange={handleChange}
                          placeholder="Workspace (sq.ft)"
                          className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                        />
                        <input
                          type="text"
                          name="proposedEmployees"
                          value={formData.proposedEmployees}
                          onChange={handleChange}
                          placeholder="No. of workers"
                          className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-300 mb-1">Estimated Investment Requirement</label>
                      <input
                        type="text"
                        name="estimatedInvestment"
                        value={formData.estimatedInvestment}
                        onChange={handleChange}
                        placeholder="Approximate investment required for machinery & initial inventory (e.g. ₹5,00,000)"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* Footwear Retail Shop Details */
                <div className="pt-4 border-t border-slate-800 space-y-4">
                  <h3 className="text-sm font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4" />
                    <span>Footwear Retail Shop Details</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Previous Retail Business Experience</label>
                      <input
                        type="text"
                        name="retailExperience"
                        value={formData.retailExperience}
                        onChange={handleChange}
                        placeholder="e.g. 2 years counter sales experience"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Available Shop Premises *</label>
                      <select
                        name="availablePremises"
                        value={formData.availablePremises}
                        onChange={handleChange}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      >
                        <option value="Yes">Yes (Own or Rented Shop Available)</option>
                        <option value="No">No (Need Guidance for Location)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Shop Ownership or Rental Details</label>
                      <input
                        type="text"
                        name="premisesOwnershipRental"
                        value={formData.premisesOwnershipRental}
                        onChange={handleChange}
                        placeholder="e.g. Leased shop 180 sq.ft facing main bazaar"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 mb-1">Approximate Shop Size & Expected Investment</label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          name="approximateShopSize"
                          value={formData.approximateShopSize}
                          onChange={handleChange}
                          placeholder="Size (sq.ft)"
                          className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                        />
                        <input
                          type="text"
                          name="expectedInitialInvestment"
                          value={formData.expectedInitialInvestment}
                          onChange={handleChange}
                          placeholder="Est. budget (₹)"
                          className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-300 mb-1">Proposed Business Plan / Products</label>
                      <textarea
                        rows={2}
                        name="proposedBusinessPlan"
                        value={formData.proposedBusinessPlan}
                        onChange={handleChange}
                        placeholder="Describe your retail footwear business plan (men, women, kids footwear, school shoes, sandals, etc.)"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100 resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Document Upload Placeholders & Declaration */}
              <div className="pt-4 border-t border-slate-800 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-200">Photograph Upload</p>
                      <p className="text-[10px] text-slate-400">Passport photo (JPG/PNG max 2MB)</p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-amber-950 border border-amber-600/40 text-amber-300 text-[11px] font-bold">
                      Attached ✓
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-200">Identity Proof (Aadhaar / Voter ID)</p>
                      <p className="text-[10px] text-slate-400">Government issued identity document</p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-amber-950 border border-amber-600/40 text-amber-300 text-[11px] font-bold">
                      Attached ✓
                    </span>
                  </div>
                </div>

                {/* Declaration Checkbox */}
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-amber-500/30">
                  <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      name="declarationAccepted"
                      checked={formData.declarationAccepted}
                      onChange={handleChange}
                      className="mt-0.5 rounded text-amber-500 focus:ring-amber-400 bg-slate-900 border-slate-700"
                      required
                    />
                    <span>
                      I hereby declare and confirm that all details, technical qualifications, and information submitted in this application are genuine and correct. I understand that selection is subject to eligibility verification and Trust administrative approval.
                    </span>
                  </label>
                </div>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-sm uppercase tracking-wider transition transform hover:-translate-y-0.5 shadow-xl cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Registering Application...' : 'Submit Application (Generate ID)'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: APPLICATION STATUS TRACKER
          ========================================================================= */}
      <section id="leather-sec-tracker" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Live Verification Tracker
            </span>
            <h2 className="text-2xl font-black text-white font-serif-title">
              Track Your Leather & Footwear Application
            </h2>
            <p className="text-xs text-slate-400">
              Enter your Application ID (e.g. KOTA-LEATH-2026-1021) or registered Mobile Number.
            </p>
          </div>

          <form onSubmit={handleTrackSearch} className="flex gap-2">
            <input
              type="text"
              value={trackerQuery}
              onChange={(e) => setTrackerQuery(e.target.value)}
              placeholder="Enter Application ID or Mobile Number"
              className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs sm:text-sm focus:border-amber-400 focus:outline-hidden"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Track</span>
            </button>
          </form>

          {trackerSearched && trackedApplication && (
            <div className="p-5 rounded-2xl bg-slate-950 border-2 border-amber-500/50 space-y-4 shadow-xl animate-in fade-in">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-amber-400 uppercase">
                    Application ID: {trackedApplication.applicationId}
                  </span>
                  <h3 className="text-base font-bold text-white">{trackedApplication.applicantFullName}</h3>
                  <p className="text-xs text-slate-400">
                    {trackedApplication.category === 'leather_manufacturing'
                      ? 'Leather Manufacturing Unit'
                      : trackedApplication.category === 'footwear_manufacturing'
                      ? 'Footwear Manufacturing Unit'
                      : 'Footwear Retail Shop'}{' '}
                    · {trackedApplication.district}, {trackedApplication.state}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-950 border border-amber-400 text-amber-300">
                  {trackedApplication.status}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Applied Date:</span>
                  <span className="text-slate-200">{new Date(trackedApplication.appliedAt).toLocaleDateString()}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Assigned Officer:</span>
                  <span className="text-slate-200">{trackedApplication.assignedOfficer || 'National Review Board'}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-500 block">Support Status:</span>
                  <span className="text-amber-400">{trackedApplication.supportProvided || 'Verification In Progress'}</span>
                </div>
              </div>

              {trackedApplication.adminNotes && (
                <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-800/40 text-xs">
                  <span className="font-bold text-amber-300 block mb-0.5">Administrative Notes:</span>
                  <p className="text-slate-300">{trackedApplication.adminNotes}</p>
                </div>
              )}
            </div>
          )}

          {trackerSearched && !trackedApplication && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center text-xs text-slate-400">
              No application found matching "<span className="text-amber-400">{trackerQuery}</span>". Please check your ID and retry.
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: BUSINESS ESTABLISHMENT & SELF-EMPLOYMENT SUPPORT
          ========================================================================= */}
      <section id="leather-sec-support" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50 bg-slate-950/60">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Assistance Framework
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {t.supportTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Guidance and opportunities designed to help qualified candidates successfully establish sustainable businesses.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {[
              {
                title: 'Manufacturing Unit Setup Guidance',
                desc: 'Floor plan design, electrical requirements, workflow optimization, and safety protocols.'
              },
              {
                title: 'Suitable Business Location Advisory',
                desc: 'Footfall evaluation, proximity to markets, and commercial rental agreement checks.'
              },
              {
                title: 'Machinery & Equipment Selection',
                desc: 'Advisory on post-bed stitching machines, skiving tools, clicking presses, and lasts.'
              },
              {
                title: 'Footwear Product Sourcing',
                desc: 'Direct linkages with experienced tanneries and footwear component suppliers.'
              },
              {
                title: 'Technical Training & Up-skilling',
                desc: 'Refresher workshops in modern pattern design, cutting efficiency, and zero-defect finishing.'
              },
              {
                title: 'Retail Store Management Training',
                desc: 'Guidance on computerized billing, stock reconciliation, seasonal sales, and customer relations.'
              }
            ].map((support, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900/90 border border-amber-700/30 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-400 font-bold">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{support.title}</span>
                </div>
                <p className="text-slate-400 leading-relaxed pl-6">{support.desc}</p>
              </div>
            ))}
          </div>

          {/* Legal / Policy Disclaimer */}
          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-700/40 text-xs text-amber-200/90 space-y-1">
            <span className="font-bold uppercase tracking-wider block text-amber-400">Important Advisory & Policy Notice:</span>
            <p>
              Any investment, machinery, financial assistance, or infrastructure support is strictly subject to the Trust's approved programme, candidate eligibility requirements, available resources, and administrative board approval. We do not promise guaranteed financial grants or automatic business establishment.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: DIRECTORY OF APPROVED UNITS & FOOTWEAR SHOPS
          ========================================================================= */}
      <section id="leather-sec-directory" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
                Public Transparency
              </span>
              <h2 className="text-2xl font-black text-white font-serif-title mt-1">
                Verified Business Units & Outlets
              </h2>
              <p className="text-xs text-slate-400">
                Directory of approved manufacturing units and footwear retail stores established under this programme.
              </p>
            </div>

            {/* State Filter & Search */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="text"
                placeholder="Search unit or city..."
                value={unitSearch}
                onChange={(e) => setUnitSearch(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:border-amber-400 focus:outline-hidden"
              />
              <select
                value={unitStateFilter}
                onChange={(e) => setUnitStateFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:border-amber-400 focus:outline-hidden"
              >
                <option value="all">All States</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUnits.map((unit) => (
              <div key={unit.id} className="p-5 rounded-2xl bg-slate-950/90 border border-amber-600/30 shadow-lg space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-400">
                      {unit.businessId}
                    </span>
                    <h3 className="text-base font-bold text-white">{unit.name}</h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>{unit.district}, {unit.state} ({unit.mandalTaluk})</span>
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-950 text-amber-300 border border-amber-500/40">
                    {unit.category}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-500">Business Owner:</span>
                    <span className="font-semibold text-white">{unit.ownerName}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-500">Employment Generated:</span>
                    <span className="text-amber-400 font-bold">{unit.employmentGenerated}</span>
                  </div>
                  <div className="text-slate-400 pt-1 text-[11px]">
                    <span className="font-bold text-slate-300">Products:</span> {unit.products}
                  </div>
                  <div className="text-slate-500 text-[11px] pt-0.5">
                    <span className="font-bold text-slate-400">Address:</span> {unit.businessAddress}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {unit.businessStatus}
                  </span>
                  {unit.contactNumber === APPROVED_PUBLIC_PHONE ? (
                    <a
                      href="tel:+918247214979"
                      className="text-amber-400 hover:text-amber-300 font-medium inline-flex items-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{APPROVED_PUBLIC_PHONE}</span>
                    </a>
                  ) : (
                    <span className="text-amber-400 font-medium inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{maskPhoneDisplay(unit.contactNumber)}</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 8: FOUNDER'S VISION
          ========================================================================= */}
      <section id="leather-sec-founder" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50 bg-slate-950/70">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Guiding Philosophy
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {t.founderTitle}
            </h2>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-amber-600/40 flex flex-col md:flex-row items-center gap-6 shadow-xl">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-2 border-amber-400/60 shadow-lg shrink-0">
              <img
                src="/assets/tiles/founder_kota_narasimha_murthy.jpg"
                alt="Founder Sri Kota Narasimha Murthy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <h3 className="text-base sm:text-lg font-black text-white">
                Sri Kota Narasimha Murthy
              </h3>
              <p className="text-amber-400 font-bold text-xs">
                Founder & Managing Trustee, Kota Education and Charitable Trust
              </p>
              <p>
                Kota Education and Charitable Trust Founder, Sri Kota Narasimha Murthy, has been continuously working towards creating employment and self-employment opportunities for economically disadvantaged people across India.
              </p>
              <p>
                The Leather and Footwear project is another initiative inspired by his vision of helping unemployed people establish independent businesses and improve their economic conditions. Despite several challenges and difficulties, the objective is to continue building sustainable opportunities for unemployed families.
              </p>
              <LeadershipVoicePlayer
                id="leather-full-founders-vision"
                speakerName="Sri Kota Narasimha Murthy"
                speakerRole="Founder & Managing Trustee, Kota Education and Charitable Trust"
                roleTone="founder"
                variant="dark"
                messageText="Kota Education and Charitable Trust Founder, Sri Kota Narasimha Murthy, has been continuously working towards creating employment and self-employment opportunities for economically disadvantaged people across India. The Leather and Footwear project is another initiative inspired by his vision of helping unemployed people establish independent businesses and improve their economic conditions."
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 9: PUBLIC APPEAL
          ========================================================================= */}
      <section id="leather-sec-appeal" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-950 to-amber-950/40">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
            National Appeal
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-serif-title">
            {t.appealTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            We invite trained leather industry professionals and financially disadvantaged unemployed individuals who wish to establish footwear shops to apply. Your skills, experience, and interest in business can become the foundation for your independent livelihood.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                setActiveSection('register');
                document.getElementById('leather-sec-register')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-2xl transition cursor-pointer"
            >
              Apply for Leather & Footwear Unit
            </button>
            <button
              onClick={() => {
                setActiveSection('tracker');
                document.getElementById('leather-sec-tracker')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-sm border border-amber-700/60 shadow-lg transition cursor-pointer"
            >
              Check Application Status
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
