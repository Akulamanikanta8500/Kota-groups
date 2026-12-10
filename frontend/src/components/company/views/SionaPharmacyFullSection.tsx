import { useState } from 'react';
import React from 'react';
import { useApp } from '../../../context/AppContext';
import { APPROVED_PUBLIC_PHONE, maskPhoneDisplay } from '../../../utils/privacyMask';
import {
  SubCompanyConfig,
  PharmacyQualificationType
} from '../../../types';
import { INDIAN_STATES } from '../../../data/indianStates';
import { GeographicalDropdownBar } from '../../common/GeographicalDropdownBar';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';
import {
  Pill,
  HeartPulse,
  ShieldCheck,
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
  Calendar,
  Sparkles,
  ExternalLink,
  ChevronDown,
  Globe,
  Clock,
  Printer,
  Share2,
  Check,
  Stethoscope,
  Microscope,
  FileCheck2,
  HelpCircle,
  Info,
  Maximize2,
  X
} from 'lucide-react';

// 11 Languages Supported
type SionaLang =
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

const SIONA_LANGUAGES: { code: SionaLang; label: string; nativeName: string }[] = [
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
  SionaLang,
  {
    tagline: string;
    subTagline: string;
    advertisementTitle: string;
    advertisementText: string;
    applyNowBtn: string;
    trackStatusBtn: string;
    visionTitle: string;
    visionSub: string;
    founderTitle: string;
    founderText: string;
    registrationTitle: string;
    trackTitle: string;
    outletsTitle: string;
    complianceTitle: string;
    supportTitle: string;
    appealTitle: string;
  }
> = {
  en: {
    tagline: 'Quality Medicines – Affordable Prices – Self-Employment Opportunities',
    subTagline: 'A National Self-Employment Initiative under Kota Education and Charitable Trust (KECT)',
    advertisementTitle: 'SIONA PHARMACY – AN OPPORTUNITY FOR QUALIFIED UNEMPLOYED PHARMACY PROFESSIONALS',
    advertisementText:
      'Kota Education and Charitable Trust invites applications from qualified and unemployed pharmacy professionals who possess the required educational qualifications and valid pharmacy registration or certificates. The Trust aims to support financially disadvantaged eligible candidates in establishing and managing medical stores in different states of India through this self-employment initiative. Eligible candidates are encouraged to apply immediately.',
    applyNowBtn: 'APPLY NOW – PHARMACY REGISTRATION',
    trackStatusBtn: 'CHECK APPLICATION STATUS',
    visionTitle: 'OUR VISION – QUALITY MEDICINES AT AFFORDABLE PRICES',
    visionSub:
      'To provide sustainable self-employment opportunities to qualified pharmacy professionals and make quality essential medicines accessible to ordinary people at reasonable prices across India.',
    founderTitle: "A PROJECT INSPIRED BY OUR FOUNDER'S VISION",
    founderText:
      'Kota Education and Charitable Trust Founder, Sri Kota Narasimha Murthy, envisioned a nationwide network of ethical community pharmacies empowering youth and serving disadvantaged families.',
    registrationTitle: 'SIONA PHARMACY – CANDIDATE REGISTRATION FORM',
    trackTitle: 'TRACK YOUR PHARMACY APPLICATION STATUS',
    outletsTitle: 'SIONA PHARMACY OUTLET DIRECTORY',
    complianceTitle: 'DRUG QUALITY, REGULATORY LICENSING & COMPLIANCE',
    supportTitle: 'SELF-EMPLOYMENT & STORE ESTABLISHMENT SUPPORT PROGRAMME',
    appealTitle: 'A SYSTEM DEVELOPED FOR THE PEOPLE AND DEDICATED TO THE PEOPLE'
  },
  te: {
    tagline: 'నాణ్యమైన ఔషధాలు – సరసమైన ధరలు – స్వయం ఉపాధి అవకాశాలు',
    subTagline: 'కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ (KECT) వారి ప్రతిష్టాత్మక స్వయం ఉపాధి ప్రాజెక్ట్',
    advertisementTitle: 'సియోనా ఫార్మసీ – అర్హులైన నిరుద్యోగ ఫార్మసీ నిపుణులకు సువర్ణావకాశం',
    advertisementText:
      'ఫార్మసీ విద్యార్హతలు మరియు చెల్లుబాటు అయ్యే ఫార్మసీ కౌన్సిల్ రిజిస్ట్రేషన్ కలిగిన అర్హులైన నిరుద్యోగుల నుండి కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ దరఖాస్తులను ఆహ్వానిస్తోంది. స్వయం ఉపాధి ద్వారా మెడికల్ స్టోర్లను స్థాపించడానికి తగిన మార్గదర్శకత్వం అందించబడుతుంది.',
    applyNowBtn: 'ఇప్పుడే దరఖాస్తు చేసుకోండి – ఫార్మసీ రిజిస్ట్రేషన్',
    trackStatusBtn: 'దరఖాస్తు స్థితిని తనిఖీ చేయండి',
    visionTitle: 'మా సంకల్పం – సరసమైన ధరలకే నాణ్యమైన ఔషధాలు',
    visionSub: 'నిరుద్యోగ ఫార్మసీ నిపుణులకు శాశ్వత స్వయం ఉపాధి కల్పించడం, ప్రజలకు సరసమైన ధరలకు మందులు అందించడం.',
    founderTitle: 'మా వ్యవస్థాపకుల దూరదృష్టితో రూపొందిన ప్రాజెక్ట్',
    founderText: 'కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ వ్యవస్థాపకులు శ్రీ కోట నరసింహమూర్తి గారి ఆశయాల సాధనకు ఈ ప్రాజెక్ట్ అంకితం.',
    registrationTitle: 'సియోనా ఫార్మసీ – అభ్యర్థి నమోదు దరఖాస్తు',
    trackTitle: 'మీ ఫార్మసీ దరఖాస్తు స్థితిని తనిఖీ చేయండి',
    outletsTitle: 'సియోనా ఫార్మసీ ధృవీకరించబడిన మెడికల్ స్టోర్ల వివరాలు',
    complianceTitle: 'ఔషధ నాణ్యత మరియు చట్టబద్ధమైన నిబంధనల పాటించటం',
    supportTitle: 'స్టోర్ స్థాపన మరియు స్వయం ఉపాధి సహాయ కార్యక్రమం',
    appealTitle: 'ప్రజల కోసం అభివృద్ధి చేయబడి ప్రజలకే అంకితం చేయబడిన వ్యవస్థ'
  },
  hi: {
    tagline: 'गुणवत्तापूर्ण दवाएं – किफायती मूल्य – स्वरोजगार के अवसर',
    subTagline: 'कोटा एजुकेशन एंड चैरिटेबल ट्रस्ट (KECT) की राष्ट्रीय स्वरोजगार पहल',
    advertisementTitle: 'सिओना फार्मेसी – योग्य बेरोजगार फार्मेसी पेशेवरों के लिए अवसर',
    advertisementText:
      'कोटा एजुकेशन एंड चैरिटेबल ट्रस्ट आवश्यक शैक्षणिक योग्यता और वैध फार्मेसी पंजीकरण प्रमाण पत्र रखने वाले बेरोजगार फार्मासिस्टों से आवेदन आमंत्रित करता है। मेडिकल स्टोर स्थापित करने हेतु सहयोग प्रदान किया जाएगा।',
    applyNowBtn: 'अभी आवेदन करें – फार्मेसी पंजीकरण',
    trackStatusBtn: 'आवेदन की स्थिति जांचें',
    visionTitle: 'हमारा दृष्टिकोण – किफायती दामों पर गुणवत्तापूर्ण दवाएं',
    visionSub: 'योग्य युवाओं को स्वरोजगार तथा आम नागरिकों को उचित दरों पर आवश्यक दवाएं उपलब्ध कराना।',
    founderTitle: 'संस्थापक की दूरदर्शिता से प्रेरित एक कल्याणकारी परियोजना',
    founderText: 'कोटा एजुकेशन एंड चैरिटेबल ट्रस्ट के संस्थापक श्री कोटा नरसिम्हा मूर्ति के सेवा संकल्प का साकार रूप।',
    registrationTitle: 'सिओना फार्मेसी – पंजीकरण आवेदन पत्र',
    trackTitle: 'अपने आवेदन की स्थिति देखें',
    outletsTitle: 'सिओना फार्मेसी स्टोर निर्देशिका',
    complianceTitle: 'दवा गुणवत्ता और वैधानिक नियम अनुपालन',
    supportTitle: 'दुकान स्थापना एवं स्वरोजगार सहयोग कार्यक्रम',
    appealTitle: 'जनता के लिए विकसित एवं जनता को समर्पित एक पारदर्शी प्रणाली'
  },
  ta: {
    tagline: 'தரமான மருந்துகள் – மலிவு விலை – சுயதொழில் வாய்ப்புகள்',
    subTagline: 'கோட்டா கல்வி மற்றும் தொண்டு அறக்கட்டளையின் தேசிய சுயதொழில் திட்டம்',
    advertisementTitle: 'சியோனா பார்மசி – தகுதியுள்ள மருந்தியல் பட்டதாரிகளுக்கு அரிய வாய்ப்பு',
    advertisementText:
      'D.Pharm, B.Pharm, M.Pharm தகுதியுள்ள பதிவுசெய்த மருந்தாளுநர்கள் சுயதொழில் முறையில் மருந்தகங்களை அமைக்க விண்ணப்பிக்கலாம்.',
    applyNowBtn: 'இப்போதே விண்ணப்பிக்கவும்',
    trackStatusBtn: 'விண்ணப்ப நிலையை அறிய',
    visionTitle: 'எங்கள் நோக்கம் – மலிவு விலையில் உயர்தர மருந்துகள்',
    visionSub: 'மருந்தியல் பட்டதாரிகளுக்கு நிலையான சுயதொழிலும் சாமானிய மக்களுக்கு நியாயமான விலையில் மருந்துகளும்.',
    founderTitle: 'நிறுவனரின் தொலைநோக்குப் பார்வையால் உருவான திட்டம்',
    founderText: 'ஸ்ரீ கோட்டா நரசிம்ம மூர்த்தி அவர்களின் சமூக சேவை சிந்தனையின் வெளிப்பாடு.',
    registrationTitle: 'சியோனா பார்மசி விண்ணப்பப் படிவம்',
    trackTitle: 'விண்ணப்ப நிலை கண்காணிப்பு',
    outletsTitle: 'அங்கீகரிக்கப்பட்ட சியோனா மருந்தகங்கள்',
    complianceTitle: 'மருந்து தரக் கட்டுப்பாடு மற்றும் சட்ட விதிமுறைகள்',
    supportTitle: 'சுயதொழில் கடை அமைக்கும் உதவி திட்டம்',
    appealTitle: 'மக்களுக்காக உருவாக்கப்பட்ட மக்களுக்கான அமைப்பு'
  },
  kn: {
    tagline: 'ಗುಣಮಟ್ಟದ ಔಷಧಗಳು – ಕೈಗೆಟುಕುವ ದರಗಳು – ಸ್ವಯಂ ಉದ್ಯೋಗಾವಕಾಶಗಳು',
    subTagline: 'ಕೋಟಾ ಎಜುಕೇಷನ್ ಅಂಡ್ ಚಾರಿಟೇಬಲ್ ಟ್ರಸ್ಟ್ ರಾಷ್ಟ್ರೀಯ ಸ್ವಯಂ ಉದ್ಯೋಗ ಯೋಜನೆ',
    advertisementTitle: 'ಸಿಯೋನಾ ಫಾರ್ಮಸಿ – ಅರ್ಹ ನಿರುದ್ಯೋಗಿ ಫಾರ್ಮಸಿ ವೃತ್ತಿಪರರಿಗೆ ಸುವರ್ಣಾವಕಾಶ',
    advertisementText:
      'ಫಾರ್ಮಸಿ ಕೌನ್ಸಿಲ್ ಮಾನ್ಯತೆ ಹೊಂದಿರುವ ನಿರುದ್ಯೋಗಿ ಯುವಜನರಿಗೆ ಸ್ವಂತ ಮೆಡಿಕಲ್ ಸ್ಟೋರ್ ಸ್ಥಾಪಿಸಲು ಟ್ರಸ್ಟ್ ವತಿಯಿಂದ ಪ್ರೋತ್ಸಾಹ.',
    applyNowBtn: 'ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    trackStatusBtn: 'ಅರ್ಜಿ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ',
    visionTitle: 'ನಮ್ಮ ಗುರಿ – ಎಲ್ಲರಿಗೂ ಕಡಿಮೆ ದರದಲ್ಲಿ ಉತ್ತಮ ಔಷಧಗಳು',
    visionSub: 'ಫಾರ್ಮಸಿಸ್ಟ್‌ಗಳಿಗೆ ಸ್ವಾವಲಂಬನೆ ಹಾಗೂ ಜನಸಾಮಾನ್ಯರಿಗೆ ನಂಬಿಕಸ್ಥ ಆರೋಗ್ಯ ಸೇವೆ.',
    founderTitle: 'ಸಂಸ್ಥಾಪಕರ ದೃಷ್ಟಿಕೋನದ ಫಲ',
    founderText: 'ಶ್ರೀ ಕೋಟಾ ನರಸಿಂಹಮೂರ್ತಿ ಅವರ ಸಾಮಾಜಿಕ ಕಳಕಳಿಯ ಕನಸು.',
    registrationTitle: 'ಸಿಯೋನಾ ಫಾರ್ಮಸಿ ನೊಂದಣಿ ಅರ್ಜಿ',
    trackTitle: 'ಅರ್ಜಿ ಪರಿಶೀಲನಾ ವ್ಯವಸ್ಥೆ',
    outletsTitle: 'ಅಧಿಕೃತ ಸಿಯೋನಾ ಮೆಡಿಕಲ್ ಮಳಿಗೆಗಳು',
    complianceTitle: 'ಔಷಧ ನಿಯಂತ್ರಣ ಹಾಗೂ ಕಾನೂನು ಪಾಲನೆ',
    supportTitle: 'ಸ್ಟೋರ್ ಸ್ಥಾಪನೆ ಮಾರ್ಗದರ್ಶನ ಯೋಜನೆ',
    appealTitle: 'ಜನರಿಗಾಗಿ ರೂಪಿತವಾದ ಜನಸೇವೆಯ ವ್ಯವಸ್ಥೆ'
  },
  ml: {
    tagline: 'ഗുണനിലവാരമുള്ള മരുന്നുകൾ – മിതമായ വില – സ്വയംതൊഴിൽ അവസരങ്ങൾ',
    subTagline: 'കോട്ട എജ്യുക്കേഷൻ ആൻഡ് ചാരിറ്റബിൾ ട്രസ്റ്റിന്റെ ദേശീയ സംരംഭം',
    advertisementTitle: 'സിയോണ ഫാർമസി – യോഗ്യരായ ഫാർമസിസ്റ്റുകൾക്ക് അവസരം',
    advertisementText: 'രജിസ്റ്റർ ചെയ്ത തൊഴിൽരഹിതരായ ഫാർമസിസ്റ്റുകൾക്ക് സ്വന്തമായി മെഡിക്കൽ സ്റ്റോർ ആരംഭിക്കാൻ സുവർണ്ണാവസരം.',
    applyNowBtn: 'ഇപ്പോൾ അപേക്ഷിക്കുക',
    trackStatusBtn: 'അപേക്ഷയുടെ അവസ്ഥ പരിശോധിക്കുക',
    visionTitle: 'ഞങ്ങളുടെ ലക്ഷ്യം – മിതമായ നിരക്കിൽ ഗുണനിലവാരമുള്ള മരുന്നുകൾ',
    visionSub: 'തൊഴിലവസരങ്ങളും ജനങ്ങൾക്ക് താങ്ങാനാവുന്ന ആരോഗ്യസുരക്ഷയും.',
    founderTitle: 'സ്ഥാപകന്റെ ദർശനത്തിൽ നിന്നും പിറവിയെടുത്ത പദ്ധതി',
    founderText: 'ശ്രീ കോട്ട നരസിംഹമൂർത്തിയുടെ ക്ഷേമ സങ്കൽപ്പം.',
    registrationTitle: 'സിയോണ ഫാർമസി രജിസ്ട്രേഷൻ ഫോം',
    trackTitle: 'അപേക്ഷാ പരിശോധന',
    outletsTitle: 'അംഗീകൃത സിയോണ ഔട്ട്ലെറ്റുകൾ',
    complianceTitle: 'ഡ്രഗ് ലൈസൻസിംഗും സുരക്ഷാ മാനദണ്ഡങ്ങളും',
    supportTitle: 'സ്വയംതൊഴിൽ സഹായ പദ്ധതി',
    appealTitle: 'ജനങ്ങൾക്ക് വേണ്ടി ജനങ്ങൾക്കായി സമർപ്പിക്കപ്പെട്ട സംവിധാനം'
  },
  mr: {
    tagline: 'दर्जेदार औषधे – परवडणारे दर – स्वयंरोजगाराच्या संधी',
    subTagline: 'कोटा एज्युकेशन अँड चॅरिटेबल ट्रस्टचा राष्ट्रीय स्वयंरोजगार उपक्रम',
    advertisementTitle: 'सिओना फार्मसी – पात्र बेरोजगार फार्मासिस्टसाठी सुवर्णसंधी',
    advertisementText: 'नोंदणीकृत बेरोजगार फार्मसी व्यावसायिकांना स्वतःचे मेडिकल स्टोअर सुरू करण्यासाठी ट्रस्टचे सहकार्य.',
    applyNowBtn: 'आता अर्ज करा – फार्मसी नोंदणी',
    trackStatusBtn: 'अर्जाची स्थिती तपासा',
    visionTitle: 'आमची दृष्टी – माफक दरात दर्जेदार औषधे',
    visionSub: 'फार्मासिस्ट तरुणांना रोजगार आणि सर्वसामान्यांना स्वस्त आरोग्यसेवा.',
    founderTitle: 'संस्थापकांच्या दूरदृष्टीतून साकारलेला प्रकल्प',
    founderText: 'श्री कोटा नरसिंह मूर्ती यांच्या जनसेवेचा संकल्प.',
    registrationTitle: 'सिओना फार्मसी नोंदणी अर्ज',
    trackTitle: 'अर्ज स्थिती ट्रॅकर',
    outletsTitle: 'सिओना फार्मसी अधिकृत स्टोअर्स',
    complianceTitle: 'औषध गुणवत्ता व कायदेशीर परवाना नियम',
    supportTitle: 'दुकान उभारणी व मार्गदर्शन कार्यक्रम',
    appealTitle: 'लोकांसाठी विकसित आणि लोकांना समर्पित एक विश्वासार्ह प्रणाली'
  },
  bn: {
    tagline: 'গুণমান ওষুধ – সাশ্রয়ী মূল্য – স্বরোজগারের সুযোগ',
    subTagline: 'কোটা এডুকেশন অ্যান্ড চ্যারিটেবল ট্রাস্টের জাতীয় উদ্যোগ',
    advertisementTitle: 'সিওনা ফার্মেসি – যোগ্য বেকার ফার্মাসিস্টদের জন্য সুযোগ',
    advertisementText: 'যোগ্য রেজিস্টার্ড ফার্মাসিস্টদের নিজস্ব মেডিকেল স্টোর খোলার জন্য আবেদন গ্রহণ করা হচ্ছে।',
    applyNowBtn: 'এখনই আবেদন করুন',
    trackStatusBtn: 'আবেদনের স্থিতি দেখুন',
    visionTitle: 'আমাদের লক্ষ্য – সাশ্রয়ী মূল্যে মানসম্পন্ন ওষুধ',
    visionSub: 'ফার্মাসিস্টদের স্বাবলম্বী করা এবং সাধারণ মানুষের কাছে সাশ্রয়ী ওষুধ পৌঁছে দেওয়া।',
    founderTitle: 'প্রতিষ্ঠাতার দূরদর্শী ভাবনার রূপায়ণ',
    founderText: 'শ্রী কোটা নরসিংহ মূর্তির জনকল্যাণমূলক চিন্তা।',
    registrationTitle: 'সিওনা ফার্মেসি আবেদন পত্র',
    trackTitle: 'আবেদনের স্থিতি অনুসন্ধান',
    outletsTitle: 'অনুমোদিত সিওনা ফার্মেসি আউটলেট',
    complianceTitle: 'ড্রাগ লাইসেন্স ও মান নিয়ন্ত্রণ',
    supportTitle: 'স্টোর স্থাপন সহায়তা কর্মসূচি',
    appealTitle: 'জনগণের জন্য গড়ে ওঠা জনগণের সেবায় নিবেদিত'
  },
  gu: {
    tagline: 'ગુણવત્તાયુક્ત દવાઓ – વાજબી કિંમત – સ્વરોજગારની તકો',
    subTagline: 'કોટા એજ્યુકેશન એન્ડ ચેરિટેબલ ટ્રસ્ટની રાષ્ટ્રીય પહેલ',
    advertisementTitle: 'સિઓના ફાર્મસી – લાયક બેરોજગાર ફાર્માસિસ્ટ્સ માટે તક',
    advertisementText: 'રજિસ્ટર્ડ બેરોજગાર ફાર્માસિસ્ટને પોતાના મેડિકલ સ્ટોર શરૂ કરવા સહાય અને માર્ગદર્શન.',
    applyNowBtn: 'હમણાં અરજી કરો',
    trackStatusBtn: 'અરજીની સ્થિતિ તપાસો',
    visionTitle: 'અમારું વિઝન – વાજબી ભાવે ઉત્તમ દવાઓ',
    visionSub: 'યુવાનોને સ્વરોજગાર અને નાગરિકોને વાજબી ભાવે આરોગ્ય સેવા.',
    founderTitle: 'સંસ્થાપકના સંકલ્પથી પ્રેરિત પરિયોજના',
    founderText: 'શ્રી કોટા નરસિમ્હા મૂર્તિજીનો સમાજસેવા પ્રયાસ.',
    registrationTitle: 'સિઓના ફાર્મસી અરજી ફોર્મ',
    trackTitle: 'અરજી સ્થિતિ ટ્રેકર',
    outletsTitle: 'સિઓના ફાર્મસી મેડિકલ સ્ટોર્સ',
    complianceTitle: 'ડ્રગ ગુણવત્તા અને કાયદાકીય પાલન',
    supportTitle: 'સ્ટોર સ્થાપના સહાયતા કાર્યક્રમ',
    appealTitle: 'લોકો માટે વિકસિત અને લોકોને સમર્પિત પ્રણાલી'
  },
  pa: {
    tagline: 'ਮਿਆਰੀ ਦਵਾਈਆਂ – ਵਾਜਬ ਕੀਮਤਾਂ – ਸਵੈ-ਰੋਜ਼ਗਾਰ ਦੇ ਮੌਕੇ',
    subTagline: 'ਕੋਟਾ ਐਜੂਕੇਸ਼ਨ ਐਂਡ ਚੈਰੀਟੇਬਲ ਟਰੱਸਟ ਦਾ ਰਾਸ਼ਟਰੀ ਪ੍ਰੋਜੈਕਟ',
    advertisementTitle: 'ਸਿਓਨਾ ਫਾਰਮੇਸੀ – ਬੇਰੁਜ਼ਗਾਰ ਫਾਰਮਾਸਿਸਟਾਂ ਲਈ ਸ਼ਾਨਦਾਰ ਮੌਕਾ',
    advertisementText: 'ਯੋਗ ਫਾਰਮੇਸੀ ਪੇਸ਼ੇਵਰਾਂ ਨੂੰ ਆਪਣੇ ਮੈਡੀਕਲ ਸਟੋਰ ਸਥਾਪਤ ਕਰਨ ਲਈ ਮਾਰਗਦਰਸ਼ਨ ਅਤੇ ਸਹਿਯੋਗ।',
    applyNowBtn: 'ਹੁਣੇ ਅਰਜ਼ੀ ਦਿਓ',
    trackStatusBtn: 'ਅਰਜ਼ੀ ਦੀ ਸਥਿਤੀ ਦੇਖੋ',
    visionTitle: 'ਸਾਡਾ ਸੰਕਲਪ – ਸਸਤੀਆਂ ਅਤੇ ਮਿਆਰੀ ਦਵਾਈਆਂ',
    visionSub: 'ਨੌਜਵਾਨਾਂ ਨੂੰ ਸਵੈ-ਰੋਜ਼ਗਾਰ ਅਤੇ ਲੋਕਾਂ ਨੂੰ ਵਾਜਬ ਰੇਟਾਂ ਤੇ ਦਵਾਈਆਂ ਪ੍ਰਦਾਨ ਕਰਨਾ।',
    founderTitle: 'ਬਾਨੀ ਦੇ ਦ੍ਰਿਸ਼ਟੀਕੋਣ ਤੋਂ ਪ੍ਰੇਰਿਤ ਯੋਜਨਾ',
    founderText: 'ਸ਼੍ਰੀ ਕੋਟਾ ਨਰਸਿਮਹਾ ਮੂਰਤੀ ਦੀ ਲੋਕ ਭਲਾਈ ਸੋਚ।',
    registrationTitle: 'ਸਿਓਨਾ ਫਾਰਮੇਸੀ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਫਾਰਮ',
    trackTitle: 'ਅਰਜ਼ੀ ਸਥਿਤੀ ਦੀ ਜਾਂਚ ਕਰੋ',
    outletsTitle: 'ਮਨਜ਼ੂਰਸ਼ੁਦਾ ਸਿਓਨਾ ਫਾਰਮੇਸੀ ਸਟੋਰ',
    complianceTitle: 'ਡਰੱਗ ਲਾਇਸੈਂਸ ਅਤੇ ਨਿਯਮਾਂ ਦੀ ਪਾਲਣਾ',
    supportTitle: 'ਸਟੋਰ ਸਥਾਪਨਾ ਸਹਾਇਤਾ ਪ੍ਰੋਗਰਾਮ',
    appealTitle: 'ਲੋਕਾਂ ਲਈ ਤਿਆਰ ਅਤੇ ਲੋਕਾਂ ਨੂੰ ਸਮਰਪਿਤ ਪ੍ਰਣਾਲੀ'
  },
  or: {
    tagline: 'ଗୁଣାତ୍ମକ ଔଷଧ – ସୁଲଭ ମୂଲ୍ୟ – ସ୍ୱରୋଜଗାର ସୁଯୋଗ',
    subTagline: 'କୋଟା ଏଜୁକେସନ ଆଣ୍ଡ ଚାରିଟେବଲ ଟ୍ରଷ୍ଟର ଜାତୀୟ ପ୍ରକଳ୍ପ',
    advertisementTitle: 'ସିଓନା ଫାର୍ମାସି – ଯୋଗ୍ୟ ବେକାର ଫାର୍ମାସିଷ୍ଟମାନଙ୍କ ପାଇଁ ସୁବର୍ଣ୍ଣ ସୁଯୋଗ',
    advertisementText: 'ପଞ୍ଜୀକୃତ ବେକାର ଫାର୍ମାସିଷ୍ଟମାନଙ୍କୁ ନିଜସ୍ୱ ମେଡିକାଲ ଷ୍ଟୋର ଖୋଲିବାକୁ ଟ୍ରଷ୍ଟ ପକ୍ଷରୁ ସହାୟତା।',
    applyNowBtn: 'ବର୍ତ୍ତମାନ ଆବେଦନ କରନ୍ତୁ',
    trackStatusBtn: 'ଆବେଦନ ସ୍ଥିତି ଯାଞ୍ଚ କରନ୍ତୁ',
    visionTitle: 'ଆମର ଦୃଷ୍ଟିକୋଣ – ସୁଲଭ ମୂଲ୍ୟରେ ଉନ୍ନତ ଔଷଧ',
    visionSub: 'ଯୁବକମାନଙ୍କୁ ସ୍ୱାବଲମ୍ବୀ କରିବା ଏବଂ ସାଧାରଣ ଲୋକଙ୍କୁ ଉଚିତ ମୂଲ୍ୟରେ ଔଷଧ ଯୋଗାଇବା।',
    founderTitle: 'ପ୍ରତିଷ୍ଠାତାଙ୍କ ଦୂରଦୃଷ୍ଟିରେ ଗଠିତ ପ୍ରକଳ୍ପ',
    founderText: 'ଶ୍ରୀ କୋଟା ନରସିଂହ ମୂର୍ତ୍ତିଙ୍କ ଲୋକସେବା ଅଭିଯାନ।',
    registrationTitle: 'ସିଓନା ଫାର୍ମାସି ପଞ୍ଜୀକରଣ ଫର୍ମ',
    trackTitle: 'ଆବେଦନ ସ୍ଥିତି ଅନୁସନ୍ଧାନ',
    outletsTitle: 'ଅନୁମୋଦିତ ସିଓନା ଔଷଧ ଦୋକାନ ସୂଚୀ',
    complianceTitle: 'ଡ୍ରଗ୍ ଲାଇସେନ୍ସ ଏବଂ ନିୟମାବଳୀ ପାଳନ',
    supportTitle: 'ଷ୍ଟୋର ସ୍ଥାପନ ସହାୟତା କାର୍ଯ୍ୟକ୍ରମ',
    appealTitle: 'ଜନସାଧାରଣଙ୍କ ସେବାରେ ଉତ୍ସର୍ଗୀକୃତ ବ୍ୟବସ୍ଥା'
  }
};

interface SionaPharmacyFullSectionProps {
  company: SubCompanyConfig;
}

export const SionaPharmacyFullSection = ({ company }: SionaPharmacyFullSectionProps) => {
  const {
    sionaApplications,
    sionaOutlets,
    sionaAnnouncements,
    submitSionaApplication,
    selectedGeography
  } = useApp();

  React.useEffect(() => {
    if (selectedGeography.state) {
      setFormData((prev) => ({
        ...prev,
        state: selectedGeography.state,
        district: selectedGeography.parliamentaryConstituency || prev.district,
        mandalTaluk: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.mandalTaluk,
        preferredPharmacyLocation: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.preferredPharmacyLocation
      }));
    }
  }, [selectedGeography]);

  const [currentLang, setCurrentLang] = useState<SionaLang>('en');
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  // Navigation tab inside dedicated section
  const [activeSection, setActiveSection] = useState<
    'home' | 'vision' | 'register' | 'tracker' | 'outlets' | 'compliance' | 'support' | 'founder' | 'appeal'
  >('home');

  // Siona Interspace Photo Modal
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  // Application Form State (21 fields specified in prompt)
  const [formData, setFormData] = useState({
    applicantFullName: '',
    mobileNumber: '',
    whatsappNumber: '',
    emailAddress: '',
    state: 'Andhra Pradesh',
    district: '',
    mandalTaluk: '',
    villageTown: '',
    educationalQualification: 'Bachelor of Pharmacy (B.Pharm)',
    pharmacyQualification: 'B.Pharm' as PharmacyQualificationType,
    pharmacyRegNumber: '',
    registrationValidity: '',
    previousWorkExperience: '',
    financialBackground: '',
    preferredPharmacyLocation: '',
    availableShopPremises: 'No' as 'Yes' | 'No',
    shopDetails: '',
    educationalCertUrl: '',
    pharmacyRegCertUrl: '',
    identityProofUrl: '',
    photoUrl: '',
    additionalInformation: '',
    declarationAccepted: false
  });

  // Track Application State
  const [searchQuery, setSearchQuery] = useState('');
  const [trackedApplication, setTrackedApplication] = useState<any | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Form Submission Success
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  // Outlet Filter
  const [outletStateFilter, setOutletStateFilter] = useState('all');
  const [outletSearch, setOutletSearch] = useState('');

  // Handle Form Change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Mock File Upload Simulator
  const handleFileUpload = (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFormData((prev) => ({ ...prev, [field]: reader.result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.declarationAccepted) {
      alert('Please check the declaration box confirming that all details are genuine.');
      return;
    }

    if (!formData.applicantFullName || !formData.mobileNumber || !formData.pharmacyRegNumber) {
      alert('Please fill in required fields (Full Name, Mobile Number, Pharmacy Reg Number).');
      return;
    }

    try {
      const generatedId = submitSionaApplication({
        applicantFullName: formData.applicantFullName,
        mobileNumber: formData.mobileNumber,
        whatsappNumber: formData.whatsappNumber || formData.mobileNumber,
        emailAddress: formData.emailAddress,
        state: formData.state,
        district: formData.district,
        mandalTaluk: formData.mandalTaluk,
        villageTown: formData.villageTown,
        educationalQualification: formData.educationalQualification,
        pharmacyQualification: formData.pharmacyQualification,
        pharmacyRegNumber: formData.pharmacyRegNumber,
        registrationValidity: formData.registrationValidity || 'Under Verification',
        previousWorkExperience: formData.previousWorkExperience,
        financialBackground: formData.financialBackground,
        preferredPharmacyLocation: formData.preferredPharmacyLocation,
        availableShopPremises: formData.availableShopPremises,
        shopDetails: formData.shopDetails,
        educationalCertUrl: formData.educationalCertUrl || undefined,
        pharmacyRegCertUrl: formData.pharmacyRegCertUrl || undefined,
        identityProofUrl: formData.identityProofUrl || undefined,
        photoUrl: formData.photoUrl || undefined,
        additionalInformation: formData.additionalInformation,
        declarationAccepted: formData.declarationAccepted
      });

      setSubmittedAppId(generatedId);
      window.scrollTo({ top: 300, behavior: 'smooth' });
    } catch {
      alert('Error submitting application. Please verify all fields and retry.');
    }
  };

  // Status Search
  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setTrackedApplication(null);
      return;
    }

    const qDigits = q.replace(/\D/g, '');
    const found = sionaApplications.find(
      (app) =>
        app.applicationId.toLowerCase() === q ||
        (qDigits.length >= 10 && app.mobileNumber.replace(/\D/g, '') === qDigits) ||
        app.pharmacyRegNumber.toLowerCase() === q
    );
    setTrackedApplication(found || null);
  };

  // Copy ID
  const handleCopy = (idText: string) => {
    navigator.clipboard.writeText(idText);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Filtered Outlets
  const filteredOutlets = sionaOutlets.filter((outlet) => {
    const matchState = outletStateFilter === 'all' || outlet.state === outletStateFilter;
    const matchSearch =
      !outletSearch ||
      outlet.pharmacyName.toLowerCase().includes(outletSearch.toLowerCase()) ||
      outlet.district.toLowerCase().includes(outletSearch.toLowerCase()) ||
      outlet.townVillage.toLowerCase().includes(outletSearch.toLowerCase()) ||
      outlet.authorizedPharmacistName.toLowerCase().includes(outletSearch.toLowerCase());
    return matchState && matchSearch;
  });

  return (
    <div className="w-full bg-slate-900 text-slate-100 font-sans selection:bg-teal-600 selection:text-white">
      {/* =========================================================================
          TOP BANNER: BRAND, TRUST NOTICE & MULTILINGUAL BAR
          ========================================================================= */}
      <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-emerald-950 border-b border-teal-800/40 px-4 py-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Logo & Headline */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white p-1.5 shadow-lg border border-teal-400/40 shrink-0 flex items-center justify-center">
              <img
                src={company.logoImage || '/assets/tiles/siona_pharmacy.jpg'}
                alt="Siona Pharmacy Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  National Healthcare Initiative
                </span>
                <span className="text-[11px] text-amber-300 font-semibold hidden sm:inline">
                  Kota Education & Charitable Trust (KECT)
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-1.5 mt-0.5">
                <span>SIONA PHARMACY</span>
                <span className="text-teal-400 text-xs font-bold px-2 py-0.5 rounded bg-teal-950 border border-teal-700/50">
                  Medical Stores Project
                </span>
              </h1>
            </div>
          </div>

          {/* 11-Language Selector */}
          <div className="flex items-center gap-2 bg-slate-800/90 px-3 py-1.5 rounded-xl border border-teal-700/40 text-xs">
            <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-slate-400 text-[11px] font-semibold hidden sm:inline">Language:</span>
            <select
              value={currentLang}
              onChange={(e) => setCurrentLang(e.target.value as SionaLang)}
              className="bg-transparent text-emerald-300 font-bold focus:outline-hidden cursor-pointer text-xs"
            >
              {SIONA_LANGUAGES.map((lang) => (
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
      <div className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-teal-800/40 px-3 py-2.5 shadow-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-2 no-scrollbar py-0.5">
          <GeographicalDropdownBar variant="navbar" />
          {[
            { id: 'home', label: 'Home & Announcement', icon: Pill },
            { id: 'vision', label: 'Vision & Mission', icon: HeartPulse },
            { id: 'register', label: 'Apply Now (Registration)', icon: FileText, highlight: true },
            { id: 'tracker', label: 'Check Status', icon: Search },
            { id: 'outlets', label: 'Verified Outlets', icon: Building2 },
            { id: 'compliance', label: 'Drug Quality & Rules', icon: ShieldCheck },
            { id: 'support', label: 'Store Support', icon: Sparkles },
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
                  const el = document.getElementById(`siona-sec-${item.id}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  item.highlight
                    ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 text-slate-950 shadow-md ring-2 ring-emerald-300 font-black'
                    : isActive
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700/80 border border-slate-700/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${item.highlight ? 'text-slate-950' : 'text-teal-400'}`} />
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
          HERO & OFFICIAL PROMOTIONAL SECTION
          ========================================================================= */}
      <section id="siona-sec-home" className="relative overflow-hidden py-10 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-teal-900/50">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Main Visual Poster / Hero Card */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-teal-500/30 shadow-2xl bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 p-6 sm:p-10">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Heading & Advertisement */}
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-400/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                  <HeartPulse className="w-4 h-4 text-emerald-400" />
                  <span>{t.tagline}</span>
                </div>

                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                  SIONA PHARMACY
                </h2>
                <p className="text-amber-400 font-bold text-sm sm:text-base">
                  {t.subTagline}
                </p>

                {/* Section 2: Main Advertisement */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-teal-600/40 shadow-inner space-y-2.5">
                  <div className="flex items-center gap-2 text-teal-300 font-black text-sm uppercase tracking-wide">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{t.advertisementTitle}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {t.advertisementText}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setActiveSection('register');
                      document.getElementById('siona-sec-register')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm tracking-wide shadow-lg transition transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{t.applyNowBtn}</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveSection('tracker');
                      document.getElementById('siona-sec-tracker')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 hover:text-white font-bold text-sm border border-teal-700/60 transition cursor-pointer flex items-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>{t.trackStatusBtn}</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveSection('outlets');
                      document.getElementById('siona-sec-outlets')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold text-sm border border-slate-700 transition cursor-pointer flex items-center gap-2"
                  >
                    <Building2 className="w-4 h-4 text-emerald-400" />
                    <span>View Verified Outlets</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Siona Interspace Official Visual & Key Statistics */}
              <div className="lg:col-span-5 space-y-4">
                {/* Official Siona Interspace Herbal Apothecary Photograph */}
                <div 
                  onClick={() => setIsImageModalOpen(true)}
                  className="group relative rounded-2xl overflow-hidden border-2 border-emerald-500/50 shadow-2xl bg-slate-950 cursor-pointer transition transform hover:-translate-y-0.5 hover:shadow-emerald-500/20"
                >
                  <img
                    src="/assets/aistudio/siona_image_b5bdcbf1.jpeg"
                    alt="Siona Pharmacy Herbal Apothecary"
                    className="w-full h-56 sm:h-64 object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                  
                  {/* Top Badge */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-emerald-400/50 text-emerald-300 text-[10px] font-black uppercase tracking-wider shadow-lg">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      Siona Interspace
                    </span>
                  </div>

                  {/* Expand Hint Button */}
                  <div className="absolute top-2.5 right-2.5 opacity-90 group-hover:opacity-100 transition-opacity">
                    <span className="p-1.5 rounded-lg bg-slate-900/90 text-teal-300 border border-teal-500/40 flex items-center justify-center hover:bg-slate-800">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  {/* Bottom Caption */}
                  <div className="absolute bottom-0 inset-x-0 p-3 text-left bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent">
                    <p className="text-xs font-black text-white tracking-wide flex items-center gap-1.5">
                      <span>SIONA PHARMACY</span>
                      <span className="text-teal-400 font-semibold text-[11px]">· Herbal Apothecary</span>
                    </p>
                    <p className="text-[10px] text-slate-300 leading-tight mt-0.5">
                      National Self-Employment Project · Quality Medicines & Herbal Care
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900/90 rounded-2xl p-4 border border-teal-500/30 text-center space-y-3 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white text-left">Quality Medicine Initiative</h3>
                      <p className="text-xs text-teal-300 text-left">Supplier Standards Subject to Verification</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-400/40 text-[10px] font-bold text-emerald-300">
                      Advance Overview
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-left pt-2 border-t border-slate-800 text-xs">
                    <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                      <div className="text-emerald-400 font-mono font-bold text-sm">Subject to</div>
                      <div className="text-[10px] text-slate-400">Licence Verification</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                      <div className="text-teal-400 font-mono font-bold text-lg">D/B/M</div>
                      <div className="text-[10px] text-slate-400">Pharm Candidates</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 pt-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Regulatory &amp; Drug Licence Approvals Subject to Verification</span>
                  </div>
                </div>

                {/* Latest Trust Announcement Widget */}
                {sionaAnnouncements.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-teal-950/50 border border-teal-800/40 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-amber-400">
                      <span>📢 Latest Announcement</span>
                      <span>{sionaAnnouncements[0].date}</span>
                    </div>
                    <p className="text-slate-300 text-[11px] line-clamp-2">
                      {sionaAnnouncements[0].content}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: PROJECT VISION & MISSION (2 Main Objectives)
          ========================================================================= */}
      <section id="siona-sec-vision" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-teal-900/50 bg-slate-950/60">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/50">
              Strategic Foundation
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {t.visionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              One of the most important objectives of Kota Education and Charitable Trust is to create sustainable self-employment opportunities for unemployed youth while making quality healthcare affordable for ordinary families.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Objective 1 */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-teal-950/40 border border-teal-700/40 shadow-lg space-y-3">
              <div className="w-12 h-12 rounded-xl bg-teal-900/80 border border-teal-500/30 flex items-center justify-center text-emerald-400">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">
                1. Self-Employment for Qualified Pharmacy Professionals
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                To provide meaningful, dignified self-employment opportunities to financially disadvantaged, qualified pharmacy professionals holding D.Pharm, B.Pharm, M.Pharm, or Pharm.D degrees, enabling them to establish, manage, and operate community medical stores independently.
              </p>
              <ul className="text-xs text-slate-400 space-y-1.5 pt-2 border-t border-slate-800">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Guidance in drug licence acquisition (Form 20 & 21)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Location feasibility & premises evaluation</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Inventory management software & POS training</span>
                </li>
              </ul>
            </div>

            {/* Objective 2 */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-emerald-950/40 border border-emerald-700/40 shadow-lg space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-900/80 border border-emerald-500/30 flex items-center justify-center text-teal-400">
                <HeartPulse className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">
                2. Making Quality Medicines Accessible at Affordable Prices
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                To make genuine, high-quality essential medicines, chronic care pharmaceuticals, and generic formulations accessible to ordinary families, rural villagers, and economically vulnerable households at affordable, fair, and reasonable rates.
              </p>
              <ul className="text-xs text-slate-400 space-y-1.5 pt-2 border-t border-slate-800">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Elimination of excessive intermediary markups</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Direct sourcing from authorized suppliers (subject to verification)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Free basic vitals check and chronic medicine refill counseling</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: FOUNDER'S DECLARATION & VISION (Mrs. S. Radha)
          ========================================================================= */}
      <section id="siona-sec-founder" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-teal-900/50">
        <div className="max-w-5xl mx-auto">
          <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 border-2 border-amber-400/40 shadow-2xl relative overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Founder Photo */}
              <div className="md:col-span-4 text-center">
                <div className="w-36 h-44 sm:w-44 sm:h-52 rounded-2xl overflow-hidden border-2 border-amber-400/60 shadow-xl mx-auto bg-slate-900 p-1">
                  <img
                    src={company.founder.photoUrl || '/assets/aistudio/Dr.S.Radha_e751b6e6.jpeg'}
                    alt="Mrs. S. Radha — Founder, SIONA PHARMACY"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top rounded-xl"
                  />
                </div>
                <h4 className="mt-3 font-bold text-base text-amber-300">Mrs. S. Radha</h4>
                <p className="text-[11px] text-slate-300 font-semibold">Founder · SIONA PHARMACY</p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Business Development – Social Responsibility – Independent Management
                </p>
              </div>

              {/* Founder Message */}
              <div className="md:col-span-8 space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/40">
                  Public Declaration &amp; Letter of Commitment
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Combining Business Development with Social Responsibility
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Inspired by the guidance, encouragement, and support extended by Mr. Kota Narasimha Murthy of Kota Educational and Charitable Trust, Mrs. S. Radha established SIONA PHARMACY as an independently managed, service-oriented business organization.
                </p>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Mrs. S. Radha voluntarily commits to contributing 50% of the income generated through SIONA PHARMACY as a donation to Kota Educational and Charitable Trust to support welfare initiatives, unemployment reduction, and self-employment opportunities across India.
                </p>
                <div className="p-3 bg-slate-900/80 rounded-xl border border-amber-400/30 text-xs text-amber-200">
                  &ldquo;I assure the people of India that I will strive to develop SIONA PHARMACY as a socially responsible business organization, combining business growth with a commitment to public welfare.&rdquo; — Mrs. S. Radha, Founder
                </div>
                <LeadershipVoicePlayer
                  id="siona-full-founder-declaration"
                  speakerName="Mrs. S. Radha"
                  speakerRole="Founder · SIONA PHARMACY"
                  roleTone="founder"
                  variant="dark"
                  messageText="Inspired by the guidance, encouragement, and support extended by Mr. Kota Narasimha Murthy of Kota Educational and Charitable Trust, Mrs. S. Radha established SIONA PHARMACY as an independently managed, service-oriented business organization. Mrs. S. Radha voluntarily commits to contributing 50 percent of the income generated through SIONA PHARMACY as a donation to Kota Educational and Charitable Trust. I assure the people of India that I will strive to develop SIONA PHARMACY as a socially responsible business organization, combining business growth with a commitment to public welfare."
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: APPLY NOW – 21-FIELD PHARMACY REGISTRATION FORM
          ========================================================================= */}
      <section id="siona-sec-register" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-teal-900/50 bg-slate-950/80">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/50">
              Online Application Portal
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {t.registrationTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Please enter your genuine educational, pharmacy registration, and premises details. All applications are verified by the Trust Medical Board.
            </p>
          </div>

          {/* Submission Success Notice */}
          {submittedAppId && (
            <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950 to-teal-950 border-2 border-emerald-400 shadow-2xl text-center space-y-4 animate-fadeIn">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Application Submitted Successfully!</h3>
                <p className="text-xs text-emerald-200 mt-1">
                  Your registration has been securely recorded in the SIONA PHARMACY database.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 bg-slate-900/90 px-4 py-2.5 rounded-xl border border-emerald-500/50 text-sm font-mono text-emerald-300 font-bold">
                <span>Application ID: {submittedAppId}</span>
                <button
                  onClick={() => handleCopy(submittedAppId)}
                  className="p-1 hover:text-white transition"
                  title="Copy ID"
                >
                  {copiedId ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Acknowledgement</span>
                </button>
                <button
                  onClick={() => {
                    const text = `Siona Pharmacy Application Submitted! Application ID: ${submittedAppId} for ${formData.applicantFullName}. Track at Kota Group India.`;
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </button>
                <button
                  onClick={() => {
                    setSubmittedAppId(null);
                    setFormData({
                      applicantFullName: '',
                      mobileNumber: '',
                      whatsappNumber: '',
                      emailAddress: '',
                      state: 'Andhra Pradesh',
                      district: '',
                      mandalTaluk: '',
                      villageTown: '',
                      educationalQualification: 'Bachelor of Pharmacy (B.Pharm)',
                      pharmacyQualification: 'B.Pharm',
                      pharmacyRegNumber: '',
                      registrationValidity: '',
                      previousWorkExperience: '',
                      financialBackground: '',
                      preferredPharmacyLocation: '',
                      availableShopPremises: 'No',
                      shopDetails: '',
                      educationalCertUrl: '',
                      pharmacyRegCertUrl: '',
                      identityProofUrl: '',
                      photoUrl: '',
                      additionalInformation: '',
                      declarationAccepted: false
                    });
                  }}
                  className="px-4 py-2 rounded-lg bg-teal-800 hover:bg-teal-700 text-white font-semibold cursor-pointer"
                >
                  Submit Another Application
                </button>
              </div>
            </div>
          )}

          {/* Main 21-Field Form */}
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-teal-700/40 shadow-2xl space-y-6">
            {/* Group 1: Personal & Contact Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                <span className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-500/40 text-[11px] font-bold flex items-center justify-center">1</span>
                <span>Applicant Personal & Contact Information</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Applicant Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    1. Applicant Full Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="applicantFullName"
                    value={formData.applicantFullName}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full legal name"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                {/* 2. Mobile Number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    2. Mobile Number <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    value={formData.mobileNumber}
                    onChange={handleChange}
                    required
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                {/* 3. WhatsApp Number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    3. WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    name="whatsappNumber"
                    value={formData.whatsappNumber}
                    onChange={handleChange}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                {/* 4. Email Address */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    4. Email Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="email"
                    name="emailAddress"
                    value={formData.emailAddress}
                    onChange={handleChange}
                    required
                    placeholder="pharmacist@example.com"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Group 2: Geographic & Address Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                <span className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-500/40 text-[11px] font-bold flex items-center justify-center">2</span>
                <span>Geographic & Location Details</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 5. State */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    5. State <span className="text-rose-400">*</span>
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden cursor-pointer"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 6. District */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    6. District <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    required
                    placeholder="Enter district name"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                {/* 7. Mandal / Taluk */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    7. Mandal / Taluk <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="mandalTaluk"
                    value={formData.mandalTaluk}
                    onChange={handleChange}
                    required
                    placeholder="Enter mandal/taluk"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                {/* 8. Village / Town */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    8. Village / Town <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="villageTown"
                    value={formData.villageTown}
                    onChange={handleChange}
                    required
                    placeholder="Enter village or town"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Group 3: Pharmacy Qualifications & Registration */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                <span className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-500/40 text-[11px] font-bold flex items-center justify-center">3</span>
                <span>Pharmacy Qualifications & Statutory Registration</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 9. Educational Qualification */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    9. General Educational Qualification <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="educationalQualification"
                    value={formData.educationalQualification}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 10+2 Science, B.Pharm, M.Pharm"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                {/* 10. Pharmacy Qualification */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    10. Pharmacy Degree/Diploma <span className="text-rose-400">*</span>
                  </label>
                  <select
                    name="pharmacyQualification"
                    value={formData.pharmacyQualification}
                    onChange={handleChange}
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden cursor-pointer"
                  >
                    <option value="D.Pharm">D.Pharm (Diploma in Pharmacy)</option>
                    <option value="B.Pharm">B.Pharm (Bachelor of Pharmacy)</option>
                    <option value="M.Pharm">M.Pharm (Master of Pharmacy)</option>
                    <option value="Pharm.D">Pharm.D (Doctor of Pharmacy)</option>
                    <option value="Other">Other Approved Pharmacy Course</option>
                  </select>
                </div>

                {/* 11. Pharmacy Registration Number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    11. Pharmacy Reg Number <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="pharmacyRegNumber"
                    value={formData.pharmacyRegNumber}
                    onChange={handleChange}
                    required
                    placeholder="e.g. State-PCI-2023-XXXXX"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 12. Registration Validity */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    12. Pharmacy Registration Validity Date
                  </label>
                  <input
                    type="date"
                    name="registrationValidity"
                    value={formData.registrationValidity}
                    onChange={handleChange}
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                {/* 13. Previous Work Experience */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    13. Previous Work Experience
                  </label>
                  <input
                    type="text"
                    name="previousWorkExperience"
                    value={formData.previousWorkExperience}
                    onChange={handleChange}
                    placeholder="e.g. 2 years as Retail Chemist / Hospital Pharmacist / Fresher"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Group 4: Business, Financial & Premises Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                <span className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-500/40 text-[11px] font-bold flex items-center justify-center">4</span>
                <span>Financial Background & Proposed Shop Premises</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* 14. Financial Background */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    14. Financial Background
                  </label>
                  <input
                    type="text"
                    name="financialBackground"
                    value={formData.financialBackground}
                    onChange={handleChange}
                    placeholder="e.g. Economically backward, Lower middle class"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                {/* 15. Preferred Pharmacy Location */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    15. Preferred Pharmacy Location <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="preferredPharmacyLocation"
                    value={formData.preferredPharmacyLocation}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Main Hospital Road, Market Junction"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                {/* 16. Available Shop Premises */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    16. Available Shop Premises? <span className="text-rose-400">*</span>
                  </label>
                  <select
                    name="availableShopPremises"
                    value={formData.availableShopPremises}
                    onChange={handleChange}
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden cursor-pointer"
                  >
                    <option value="No">No - Need Trust guidance for shop identification</option>
                    <option value="Yes">Yes - Have Own / Rented premises ready</option>
                  </select>
                </div>
              </div>

              {formData.availableShopPremises === 'Yes' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Shop Premises Details (Approx Sq.ft, Ownership / Rental Lease)
                  </label>
                  <input
                    type="text"
                    name="shopDetails"
                    value={formData.shopDetails}
                    onChange={handleChange}
                    placeholder="e.g. 180 sq.ft rental shop on ground floor facing main road"
                    className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
                  />
                </div>
              )}
            </div>

            {/* Group 5: Document Uploads */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                <span className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-500/40 text-[11px] font-bold flex items-center justify-center">5</span>
                <span>Supporting Documents Upload (Images / Proof)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 17. Educational Certificate */}
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-300">
                    17. Educational Certificate
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileUpload('educationalCertUrl', e)}
                    className="text-xs text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[11px] file:bg-teal-900 file:text-teal-200"
                  />
                  {formData.educationalCertUrl && (
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <Check className="w-3 h-3" /> File Uploaded
                    </span>
                  )}
                </div>

                {/* 18. Pharmacy Registration Certificate */}
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-300">
                    18. Pharmacy Reg Certificate
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileUpload('pharmacyRegCertUrl', e)}
                    className="text-xs text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[11px] file:bg-teal-900 file:text-teal-200"
                  />
                  {formData.pharmacyRegCertUrl && (
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <Check className="w-3 h-3" /> File Uploaded
                    </span>
                  )}
                </div>

                {/* 19. Identity Proof */}
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-300">
                    19. Upload Identity Proof (Aadhaar / Voter ID)
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileUpload('identityProofUrl', e)}
                    className="text-xs text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[11px] file:bg-teal-900 file:text-teal-200"
                  />
                  {formData.identityProofUrl && (
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <Check className="w-3 h-3" /> File Uploaded
                    </span>
                  )}
                </div>

                {/* 20. Photograph */}
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-300">
                    20. Applicant Photograph
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload('photoUrl', e)}
                    className="text-xs text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[11px] file:bg-teal-900 file:text-teal-200"
                  />
                  {formData.photoUrl && (
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Photo Attached
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 21. Additional Information */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                21. Additional Information / Self-Employment Proposal Notes
              </label>
              <textarea
                rows={3}
                name="additionalInformation"
                value={formData.additionalInformation}
                onChange={handleChange}
                placeholder="Share any special background, details of local area need, or additional technical skills..."
                className="w-full text-xs p-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
              />
            </div>

            {/* Declaration Checkbox */}
            <div className="p-4 rounded-xl bg-slate-950 border border-teal-700/50 space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  name="declarationAccepted"
                  checked={formData.declarationAccepted}
                  onChange={handleChange}
                  className="mt-0.5 w-4 h-4 rounded text-teal-600 focus:ring-teal-500 cursor-pointer"
                />
                <span className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-emerald-400">Solemn Declaration:</strong> I hereby declare that all information, certificates, pharmacy council registration details, and documents submitted above are genuine, true, and correct to the best of my knowledge. I understand that all opportunities are subject to verification, legal licensing, and administrative approval of Kota Education and Charitable Trust.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-2 text-center">
              <button
                type="submit"
                className="w-full sm:w-auto px-10 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm tracking-wide shadow-xl transition transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                SUBMIT APPLICATION – SIONA PHARMACY
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: APPLICATION MANAGEMENT & STATUS TRACKER
          ========================================================================= */}
      <section id="siona-sec-tracker" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-teal-900/50">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-widest bg-teal-950/80 px-3 py-1 rounded-full border border-teal-800/50">
              Live Database Verification
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {t.trackTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Enter your Application ID (e.g. KOTA-SP-2026-1042), Registered Mobile Number, or Pharmacy Registration Number to check current verification status.
            </p>
          </div>

          {/* Search Box */}
          <form onSubmit={handleTrackSearch} className="flex gap-2 max-w-xl mx-auto">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Application ID or Mobile..."
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:border-teal-500 focus:outline-hidden"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Search Result Display */}
          {hasSearched && (
            <div className="max-w-2xl mx-auto">
              {trackedApplication ? (
                <div className="p-6 rounded-2xl bg-slate-900 border border-teal-600/40 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-[10px] text-teal-400 font-mono font-bold uppercase tracking-wider block">
                        Verified Application Record
                      </span>
                      <h4 className="text-base font-bold text-white">{trackedApplication.applicantFullName}</h4>
                      <p className="text-xs text-slate-400 font-mono">{trackedApplication.applicationId}</p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          trackedApplication.status === 'Approved' || trackedApplication.status === 'Operational'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                            : trackedApplication.status === 'Store Setup' || trackedApplication.status === 'Agreement Process'
                            ? 'bg-amber-950 text-amber-300 border border-amber-500/50'
                            : trackedApplication.status === 'Rejected'
                            ? 'bg-rose-950 text-rose-300 border border-rose-500/50'
                            : 'bg-blue-950 text-blue-300 border border-blue-500/50'
                        }`}
                      >
                        ● {trackedApplication.status}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Applied: {new Date(trackedApplication.appliedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-slate-400">Qualification:</span>{' '}
                      <strong className="text-teal-300">{trackedApplication.pharmacyQualification}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Reg Number:</span>{' '}
                      <strong className="text-white font-mono">{trackedApplication.pharmacyRegNumber}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Location:</span>{' '}
                      <strong className="text-slate-200">{trackedApplication.villageTown}, {trackedApplication.district}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">State:</span>{' '}
                      <strong className="text-slate-200">{trackedApplication.state}</strong>
                    </div>
                  </div>

                  {trackedApplication.adminNotes && (
                    <div className="p-3 bg-teal-950/40 rounded-xl border border-teal-800/40 text-xs text-teal-200">
                      <strong>Admin Verification Notes:</strong> {trackedApplication.adminNotes}
                    </div>
                  )}

                  {trackedApplication.assignedStateTeam && (
                    <div className="text-[11px] text-slate-400 flex items-center justify-between">
                      <span>Assigned Directorate: <strong>{trackedApplication.assignedStateTeam}</strong></span>
                      {trackedApplication.reviewedBy && <span>Reviewed by: {trackedApplication.reviewedBy}</span>}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
                  <AlertCircle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                  <p>No matching Siona Pharmacy application found for query: "<strong>{searchQuery}</strong>".</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Please verify your Application ID or Mobile Number. If you recently applied, details appear instantly.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          SECTION 8: PHARMACY OUTLET MANAGEMENT / DIRECTORY
          ========================================================================= */}
      <section id="siona-sec-outlets" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-teal-900/50 bg-slate-950/60">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/50">
                Proposed Pharmacy Network Directory
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                {t.outletsTitle}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Location directory of proposed Siona Pharmacy units (licences and regulatory registrations remain subject to verification).
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={outletSearch}
                onChange={(e) => setOutletSearch(e.target.value)}
                placeholder="Search store, city, pharmacist..."
                className="text-xs p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden"
              />
              <select
                value={outletStateFilter}
                onChange={(e) => setOutletStateFilter(e.target.value)}
                className="text-xs p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-teal-500 focus:outline-hidden cursor-pointer"
              >
                <option value="all">All States</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Outlets Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOutlets.map((outlet) => (
              <div
                key={outlet.id}
                className="p-5 rounded-2xl bg-slate-900 border border-teal-700/40 shadow-lg space-y-3 hover:border-teal-500/60 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-teal-400 bg-teal-950 px-2 py-0.5 rounded border border-teal-700/50">
                      {outlet.outletId}
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">{outlet.pharmacyName}</h3>
                    <p className="text-xs text-slate-400">{outlet.townVillage}, {outlet.district}, {outlet.state}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
                      outlet.operationalStatus === 'Verified & Operational'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                        : 'bg-amber-950 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    ● {outlet.operationalStatus}
                  </span>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Proposed Pharmacist:</span>
                    <strong className="text-emerald-300">{outlet.authorizedPharmacistName}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Registration Status:</span>
                    <span className="text-slate-200">Subject to verification</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Drug Licence Status:</span>
                    <span className="text-amber-300 text-[11px]">Subject to statutory verification</span>
                  </div>
                  <div className="pt-1 border-t border-slate-800 text-slate-400 text-[11px]">
                    <span className="block text-slate-500">Store Address:</span>
                    <span className="text-slate-300">{outlet.shopAddress}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Phone className="w-3.5 h-3.5 text-teal-400" />
                    <span>
                      {outlet.contactNumber === APPROVED_PUBLIC_PHONE
                        ? APPROVED_PUBLIC_PHONE
                        : maskPhoneDisplay(outlet.contactNumber)}
                    </span>
                  </div>
                  {outlet.openingDate && (
                    <span className="text-[11px] text-slate-500">
                      Est: {new Date(outlet.openingDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 9: MEDICINE QUALITY & REGULATORY COMPLIANCE
          ========================================================================= */}
      <section id="siona-sec-compliance" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-teal-900/50">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-widest bg-teal-950/80 px-3 py-1 rounded-full border border-teal-800/50">
              Proposed Quality &amp; Regulatory Framework
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {t.complianceTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              All pharmacy licences, pharmacist registrations, and statutory approvals remain subject to verification and regulatory clearance prior to store launch.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: 'Required Drug Sale Licences',
                desc: 'Proposed outlets must obtain applicable retail drug licences from competent authorities before commencing operations.',
                icon: FileCheck2
              },
              {
                title: 'Qualified Pharmacist Supervision',
                desc: 'Proposed pharmacy outlets require supervision by a qualified pharmacist whose registration is subject to statutory verification.',
                icon: Stethoscope
              },
              {
                title: 'Cold Chain & Proper Storage',
                desc: 'Air-conditioned premises and medical-grade refrigeration units are planned for temperature-sensitive medicines.',
                icon: Microscope
              },
              {
                title: 'Verified Supplier Sourcing',
                desc: 'Direct sourcing from verified pharmaceutical suppliers with proper batch records and quality checks.',
                icon: ShieldCheck
              },
              {
                title: 'Prescription Dispensing Policy',
                desc: 'Prescription medicines are planned to be dispensed strictly against valid medical practitioner prescriptions.',
                icon: FileText
              },
              {
                title: 'Approval Before Launch',
                desc: 'No outlet is permitted to dispense medicines prior to completion of required inspections and statutory approvals.',
                icon: AlertCircle
              }
            ].map((rule, idx) => {
              const Icon = rule.icon;
              return (
                <div key={idx} className="p-5 rounded-2xl bg-slate-900 border border-teal-700/40 shadow-sm space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-teal-950 border border-teal-500/30 flex items-center justify-center text-emerald-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-sm text-white">{rule.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{rule.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 10: FINANCIAL SUPPORT & SELF-EMPLOYMENT INFORMATION
          ========================================================================= */}
      <section id="siona-sec-support" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-teal-900/50 bg-slate-950/60">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/50">
              Guidance & Programme Terms
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {t.supportTitle}
            </h2>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-teal-700/40 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-emerald-400 text-sm">Candidate Eligibility</h4>
                <p className="text-slate-300 leading-relaxed">
                  Qualified candidates holding D.Pharm, B.Pharm, M.Pharm, or Pharm.D degrees with active Pharmacy Council registration, particularly economically disadvantaged and unemployed graduates.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-emerald-400 text-sm">Store Premises Guidance</h4>
                <p className="text-slate-300 leading-relaxed">
                  Guidance on selecting compliant commercial premises (minimum 120-180 sq.ft) located near healthcare clinics, transport hubs, or underserved rural market centers.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-emerald-400 text-sm">Regulatory Licensing Assistance</h4>
                <p className="text-slate-300 leading-relaxed">
                  Support with preparing drug sale licence applications, layout plans, cold storage affidavits, and inspection paperwork.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-emerald-400 text-sm">Software & Supply Coordination</h4>
                <p className="text-slate-300 leading-relaxed">
                  Access to standard pharmacy inventory software, direct supplier linkages for generic medicines, and transparent pricing templates.
                </p>
              </div>
            </div>

            {/* Non-promissory Disclaimer */}
            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-600/50 text-xs text-amber-200 space-y-1">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <Info className="w-4 h-4 shrink-0" />
                <span>Statutory Administrative Notice:</span>
              </div>
              <p className="leading-relaxed">
                Do not promise guaranteed investment, financial assistance, machinery, or shop allotment. All opportunities, support programmes, and store allocations are strictly subject to candidate eligibility, background verification, site feasibility, available resources, and official approval of Kota Education and Charitable Trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 11: PUBLIC APPEAL & FOOTER
          ========================================================================= */}
      <section id="siona-sec-appeal" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-teal-500/20 text-teal-400 mx-auto flex items-center justify-center border border-teal-400/30">
            <HeartPulse className="w-8 h-8" />
          </div>

          <div className="space-y-3">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
              Dedicated to Ordinary Citizens
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {t.appealTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
              We sincerely hope that the public, eligible pharmacy professionals, and management representatives will extend their cooperation and support to develop this initiative throughout India. Let us work together to create employment opportunities for qualified unemployed youth and make quality medicines accessible to ordinary families at affordable prices.
            </p>
          </div>

          {/* Mission Pillars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-4">
            <div className="p-3 bg-slate-900 rounded-xl border border-teal-800/40">
              <span className="block font-bold text-emerald-400">Employment</span>
              <span className="text-[11px] text-slate-400">For Qualified Youth</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-teal-800/40">
              <span className="block font-bold text-teal-400">Affordable</span>
              <span className="text-[11px] text-slate-400">Medicines for All</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-teal-800/40">
              <span className="block font-bold text-amber-400">Healthcare</span>
              <span className="text-[11px] text-slate-400">In Every Community</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-teal-800/40">
              <span className="block font-bold text-cyan-400">Sustainable</span>
              <span className="text-[11px] text-slate-400">Self-Employment</span>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={() => {
                setActiveSection('register');
                document.getElementById('siona-sec-register')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm shadow-xl transition cursor-pointer"
            >
              {t.applyNowBtn}
            </button>
          </div>
        </div>
      </section>

      {/* Siona Interspace Photo Lightbox Modal */}
      {isImageModalOpen && (
        <div
          onClick={() => setIsImageModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden border-2 border-emerald-500/50 shadow-2xl"
          >
            <button
              onClick={() => setIsImageModalOpen(false)}
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-slate-950/80 hover:bg-slate-800 text-white flex items-center justify-center border border-slate-700 transition cursor-pointer"
              title="Close Full View"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative bg-slate-950 flex items-center justify-center">
              <img
                src="/assets/aistudio/siona_image_b5bdcbf1.jpeg"
                alt="Siona Pharmacy Herbal Apothecary"
                className="w-full h-auto max-h-[75vh] object-contain"
              />
            </div>

            <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-950 via-teal-950 to-slate-950 border-t border-teal-800/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                    Siona Interspace Exclusive
                  </span>
                  <span className="text-xs text-amber-300 font-bold">
                    Kota Education & Charitable Trust
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-white mt-1">
                  SIONA PHARMACY · HERBAL APOTHECARY
                </h3>
                <p className="text-xs text-slate-300">
                  National Self-Employment Project for Qualified Pharmacy Professionals
                </p>
              </div>
              <button
                onClick={() => setIsImageModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs cursor-pointer shadow-md transition"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
