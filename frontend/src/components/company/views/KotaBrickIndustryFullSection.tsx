import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { maskPhoneDisplay } from '../../../utils/privacyMask';
import { SubCompanyConfig, BrickIndustryStatus } from '../../../types';
import { INDIAN_STATES } from '../../../data/indianStates';
import { GeographicalDropdownBar } from '../../common/GeographicalDropdownBar';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';
import {
  Boxes,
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
  ShieldCheck,
  Info,
  Layers,
  Truck,
  Users,
  HardHat,
  Factory
} from 'lucide-react';

type BrickLang =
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

const BRICK_LANGUAGES: { code: BrickLang; label: string; nativeName: string }[] = [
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

const BRICK_TRANSLATIONS: Record<
  BrickLang,
  {
    heroTag: string;
    heroHeadline: string;
    heroSubheadline: string;
    applyNowBtn: string;
    checkStatusBtn: string;
    menuVision: string;
    menuPlan: string;
    menuInvest: string;
    menuTownship: string;
    menuApply: string;
    menuStatus: string;
    menuCompliance: string;
    menuUnits: string;
    menuFounder: string;
  }
> = {
  en: {
    heroTag: 'National Industrial Self-Employment Initiative',
    heroHeadline: 'KOTA BRICK INDUSTRY – BUILD YOUR BUSINESS, BUILD THE NATION!',
    heroSubheadline: 'A self-employment opportunity for unemployed people through brick manufacturing units at Taluk, Block, and Mandal Headquarters across India.',
    applyNowBtn: 'APPLY NOW – BRICK INDUSTRY APPLICATION',
    checkStatusBtn: 'Track Application Status',
    menuVision: 'Vision & Objectives',
    menuPlan: 'Establishment Plan',
    menuInvest: 'Investment Facilitation',
    menuTownship: 'Kota Township Supply',
    menuApply: 'Apply Now',
    menuStatus: 'Check Status',
    menuCompliance: 'Environmental Compliance',
    menuUnits: 'Manufacturing Units',
    menuFounder: "Founder's Vision"
  },
  te: {
    heroTag: 'జాతీయ పారిశ్రామిక స్వయం ఉపాధి ప్రాజెక్ట్',
    heroHeadline: 'కోటా బ్రిక్ ఇండస్ట్రీ – మీ వ్యాపారాన్ని నిర్మించండి, దేశాన్ని నిర్మించండి!',
    heroSubheadline: 'భారతదేశంలోని తాలూకా, బ్లాక్ మరియు మండల కేంద్రాల్లో ఇటుకల తయారీ పరిశ్రమల ద్వారా నిరుద్యోగులకు గౌరవప్రదమైన స్వయం ఉపాధి.',
    applyNowBtn: 'ఇప్పుడే దరఖాస్తు చేసుకోండి – బ్రిక్ ఇండస్ట్రీ',
    checkStatusBtn: 'దరఖాస్తు స్థితి పరిశీలించండి',
    menuVision: 'లక్ష్యం & ఉద్దేశం',
    menuPlan: 'ఏర్పాటు ప్రణాళిక',
    menuInvest: 'పెట్టుబడి సమన్వయం',
    menuTownship: 'కోటా టౌన్‌షిప్ అవకాశం',
    menuApply: 'దరఖాస్తు చేసుకోండి',
    menuStatus: 'స్థితి తనిఖీ',
    menuCompliance: 'పర్యావరణ అనుమతులు',
    menuUnits: 'తయారీ యూనిట్లు',
    menuFounder: 'వ్యవస్థాపక సందేశం'
  },
  hi: {
    heroTag: 'राष्ट्रीय औद्योगिक स्वरोजगार पहल',
    heroHeadline: 'कोटा ब्रिक इंडस्ट्री – अपना व्यवसाय बनाएं, राष्ट्र का निर्माण करें!',
    heroSubheadline: 'भारत भर के तालुका, ब्लॉक और मंडल मुख्यालयों में ईंट निर्माण इकाइयों के माध्यम से बेरोजगारों के लिए स्वरोजगार का अवसर।',
    applyNowBtn: 'अभी आवेदन करें – ईंट उद्योग पंजीकरण',
    checkStatusBtn: 'आवेदन स्थिति जांचें',
    menuVision: 'दृष्टि एवं उद्देश्य',
    menuPlan: 'स्थापना योजना',
    menuInvest: 'निवेश सुविधा',
    menuTownship: 'कोटा टाउनशिप आपूर्ति',
    menuApply: 'आवेदन करें',
    menuStatus: 'स्थिति जांचें',
    menuCompliance: 'पर्यावरण अनुपालन',
    menuUnits: 'निर्माण इकाइयाँ',
    menuFounder: 'संस्थापक संदेश'
  },
  ta: {
    heroTag: 'தேசிய தொழில்துறை சுயவேலைவாய்ப்பு திட்டம்',
    heroHeadline: 'கோட்டா செங்கல் தொழில் – உங்கள் தொழிலை உருவாக்குங்கள், நாட்டை உருவாக்குங்கள்!',
    heroSubheadline: 'மண்டல மற்றும் தாலுகா அளவில் செங்கல் உற்பத்தி அலகுகள் மூலம் வேலைவாய்ப்பு.',
    applyNowBtn: 'இப்போதே விண்ணப்பிக்கவும்',
    checkStatusBtn: 'விண்ணப்ப நிலை',
    menuVision: 'நோக்கம்',
    menuPlan: 'அமைப்பு திட்டம்',
    menuInvest: 'முதலீட்டு வசதி',
    menuTownship: 'டவுன்ஷிப் வாய்ப்பு',
    menuApply: 'விண்ணப்பிக்க',
    menuStatus: 'நிலை அறிய',
    menuCompliance: 'சுற்றுச்சூழல் விதி',
    menuUnits: 'உற்பத்தி அலகுகள்',
    menuFounder: 'நிறுவனர் செய்தி'
  },
  kn: {
    heroTag: 'ರಾಷ್ಟ್ರೀಯ ಕೈಗಾರಿಕಾ ಸ್ವಯಂ ಉದ್ಯೋಗ ಯೋಜನೆ',
    heroHeadline: 'ಕೋಟಾ ಬ್ರಿಕ್ ಇಂಡಸ್ಟ್ರಿ – ನಿಮ್ಮ ಉದ್ಯಮ ಬೆಳೆಸಿ, ರಾಷ್ಟ್ರ ನಿರ್ಮಿಸಿ!',
    heroSubheadline: 'ತಾಲೂಕು ಮತ್ತು ಮಂಡಲ ಕೇಂದ್ರಗಳಲ್ಲಿ ಇಟ್ಟಿಗೆ ಉತ್ಪಾದನಾ ಘಟಕಗಳ ಮೂಲಕ ಉದ್ಯೋಗ.',
    applyNowBtn: 'ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    checkStatusBtn: 'ಅರ್ಜಿ ಸ್ಥಿತಿ ಪರಿಶೀಲನೆ',
    menuVision: 'ಧ್ಯೇಯೋದ್ದೇಶ',
    menuPlan: 'ಸ್ಥಾಪನೆ ಯೋಜನೆ',
    menuInvest: 'ಹೂಡಿಕೆ ನೆರವು',
    menuTownship: 'ಟೌನ್‌ಶಿಪ್ ಸರಬರಾಜು',
    menuApply: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    menuStatus: 'ಸ್ಥಿತಿ ತನಿಖೆ',
    menuCompliance: 'ಪರಿಸರ ಅನುಮತಿ',
    menuUnits: 'ಉತ್ಪಾದನಾ ಘಟಕಗಳು',
    menuFounder: 'ಸಂಸ್ಥಾಪಕರ ಸಂದೇಶ'
  },
  ml: {
    heroTag: 'ദേശീയ വ്യാവസായിക സ്വയംതൊഴിൽ പദ്ധതി',
    heroHeadline: 'കോട്ട ബ്രിക്ക് ഇൻഡസ്ട്രി – വ്യവസായം പടുത്തുയർത്തൂ, രാഷ്ട്രം നിർമ്മിക്കൂ!',
    heroSubheadline: 'താലൂക്ക്, മണ്ഡലം തലങ്ങളിൽ ഇഷ്ടിക നിർമ്മാണ യൂണിറ്റുകളിലൂടെ തൊഴിലവസരം.',
    applyNowBtn: 'ഇപ്പോൾ അപേക്ഷിക്കുക',
    checkStatusBtn: 'അപേക്ഷാ സ്ഥിതി',
    menuVision: 'ലക്ഷ്യം',
    menuPlan: 'പദ്ധതി',
    menuInvest: 'നിക്ഷേപ സഹായം',
    menuTownship: 'ടൗൺഷിപ്പ് സപ്ലൈ',
    menuApply: 'അപേക്ഷ',
    menuStatus: 'അവസ്ഥ',
    menuCompliance: 'പരിസ്ഥിതി അനുമതി',
    menuUnits: 'യൂണിറ്റുകൾ',
    menuFounder: 'സ്ഥാപകന്റെ സന്ദേശം'
  },
  mr: {
    heroTag: 'राष्ट्रीय औद्योगिक स्वयंरोजगार उपक्रम',
    heroHeadline: 'कोटा ब्रिक इंडस्ट्री – आपला व्यवसाय उभारा, राष्ट्र घडवा!',
    heroSubheadline: 'तालुका व मंडल मुख्यालयांमध्ये वीट निर्मिती उद्योगातून स्वयंरोजगाराची संधी.',
    applyNowBtn: 'आता अर्ज करा',
    checkStatusBtn: 'अर्जाची स्थिती',
    menuVision: 'ध्येय आणि उद्दिष्टे',
    menuPlan: 'स्थापना योजना',
    menuInvest: 'गुंतवणूक सुविधा',
    menuTownship: 'टाउनशिप पुरवठा',
    menuApply: 'अर्ज करा',
    menuStatus: 'स्थिती तपासा',
    menuCompliance: 'पर्यावरण नियम',
    menuUnits: 'उत्पादन युनिट्स',
    menuFounder: 'संस्थापक संदेश'
  },
  bn: {
    heroTag: 'জাতীয় শিল্প স্ব-কর্মসংস্থান প্রকল্প',
    heroHeadline: 'কোটা ব্রিক ইন্ডাস্ট্রি – নিজের ব্যবসা গড়ুন, দেশ গড়ুন!',
    heroSubheadline: 'ব্লক ও মণ্ডল সদরে ইট তৈরির কারখানার মাধ্যমে বেকার যুবকদের আত্মনির্ভরশীলতা।',
    applyNowBtn: 'এখনই আবেদন করুন',
    checkStatusBtn: 'আবেদনের অবস্থা',
    menuVision: 'লক্ষ্য ও উদ্দেশ্য',
    menuPlan: 'পরিকল্পনা',
    menuInvest: 'বিনিয়োগ সুবিধা',
    menuTownship: 'টাউনশিপ সরবরাহ',
    menuApply: 'আবেদন',
    menuStatus: 'অবস্থা জানুন',
    menuCompliance: 'পরিবেশ ছাড়পত্র',
    menuUnits: 'কারখানা',
    menuFounder: 'প্রতিষ্ঠাতা বার্তা'
  },
  gu: {
    heroTag: 'રાષ્ટ્રીય ઔદ્યોગિક સ્વરોજગાર યોજના',
    heroHeadline: 'કોટા બ્રિક ઇન્ડસ્ટ્રી – તમારો વ્યવસાય બનાવો, રાષ્ટ્ર નિર્માણ કરો!',
    heroSubheadline: 'તાલુકા અને મંડલ સ્તરે ઈંટ ઉત્પાદન એકમો દ્વારા બેરોજગારો માટે આત્મનિર્ભરતા.',
    applyNowBtn: 'હમણાં અરજી કરો',
    checkStatusBtn: 'અરજીની સ્થિતિ',
    menuVision: 'ધ્યેય',
    menuPlan: 'યોજના',
    menuInvest: 'રોકાણ સુવિધા',
    menuTownship: 'ટાઉનશિપ સપ્લાય',
    menuApply: 'અરજી',
    menuStatus: 'સ્થિતિ',
    menuCompliance: 'પર્યાવરણ મંજૂરી',
    menuUnits: 'એકમો',
    menuFounder: 'સ્થાપક સંદેશ'
  },
  pa: {
    heroTag: 'ਰਾਸ਼ਟਰੀ ਉਦਯੋਗਿਕ ਸਵੈ-ਰੋਜ਼ਗਾਰ ਪ੍ਰੋਜੈਕਟ',
    heroHeadline: 'ਕੋਟਾ ਬ੍ਰਿਕ ਇੰਡਸਟਰੀ – ਆਪਣਾ ਵਪਾਰ ਬਣਾਓ, ਦੇਸ਼ ਦਾ ਨਿਰਮਾਣ ਕਰੋ!',
    heroSubheadline: 'ਤਹਿਸੀਲ ਅਤੇ ਬਲਾਕ ਪੱਧਰ ਤੇ ਇੱਟ ਨਿਰਮਾਣ ਇਕਾਈਆਂ ਰਾਹੀਂ ਸਵੈ-ਰੋਜ਼ਗਾਰ ਦੇ ਮੌਕੇ।',
    applyNowBtn: 'ਹੁਣੇ ਅਰਜ਼ੀ ਦਿਓ',
    checkStatusBtn: 'ਸਥਿਤੀ ਚੈੱਕ ਕਰੋ',
    menuVision: 'ਵਿਜ਼ਨ',
    menuPlan: 'ਯੋਜਨਾ',
    menuInvest: 'ਨਿਵੇਸ਼ ਸਹਾਇਤਾ',
    menuTownship: 'ਟਾਊਨਸ਼ਿਪ ਮੌਕਾ',
    menuApply: 'ਅਰਜ਼ੀ',
    menuStatus: 'ਸਥਿਤੀ',
    menuCompliance: 'ਵਾਤਾਵਰਣ ਨਿਯਮ',
    menuUnits: 'ਇਕਾਈਆਂ',
    menuFounder: 'ਸੰਸਥਾਪਕ ਦਾ ਸੁਨੇਹਾ'
  },
  or: {
    heroTag: 'ଜାତୀୟ ଶିଳ୍ପ ଆତ୍ମନିଯୁକ୍ତି ଯୋଜନା',
    heroHeadline: 'କୋଟା ବ୍ରିକ୍ ଇଣ୍ଡଷ୍ଟ୍ରି – ନିଜ ବ୍ୟବସାୟ ଗଢ଼ନ୍ତୁ, ଦେଶ ନିର୍ମାଣ କରନ୍ତୁ!',
    heroSubheadline: 'ତାଲୁକ ଓ ମଣ୍ଡଳ ମୁଖ୍ୟାଳୟରେ ଇଟା ଉତ୍ପାଦନ କାରଖାନା ମାଧ୍ୟମରେ ଆତ୍ମନିଯୁକ୍ତି ସୁଯୋଗ।',
    applyNowBtn: 'ବର୍ତ୍ତମାନ ଆବେଦନ କରନ୍ତୁ',
    checkStatusBtn: 'ସ୍ଥିତି ଯାଞ୍ଚ କରନ୍ତୁ',
    menuVision: 'ଦୃଷ୍ଟିକୋଣ',
    menuPlan: 'ପ୍ରତିଷ୍ଠା ଯୋଜନା',
    menuInvest: 'ନିବେଶ ସହାୟତା',
    menuTownship: 'ଟାଉନସିପ୍ ଯୋଗାଣ',
    menuApply: 'ଆବେଦନ',
    menuStatus: 'ସ୍ଥିତି',
    menuCompliance: 'ପରିବେଶ ଅନୁମୋଦନ',
    menuUnits: 'ୟୁନିଟ୍',
    menuFounder: 'ପ୍ରତିଷ୍ଠାତାଙ୍କ ବାର୍ତ୍ତା'
  }
};

interface KotaBrickIndustryFullSectionProps {
  company: SubCompanyConfig;
}

export const KotaBrickIndustryFullSection: React.FC<KotaBrickIndustryFullSectionProps> = ({ company }) => {
  const {
    brickApplications,
    brickInvestments,
    brickUnits,
    submitBrickApplication,
    selectedGeography
  } = useApp();

  React.useEffect(() => {
    if (selectedGeography.state) {
      setFormData((prev) => ({
        ...prev,
        state: selectedGeography.state,
        district: selectedGeography.parliamentaryConstituency || prev.district,
        talukBlockMandal: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.talukBlockMandal,
        preferredMandalHQ: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.preferredMandalHQ,
        preferredIndustryLocation: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.preferredIndustryLocation
      }));
    }
  }, [selectedGeography]);

  const [activeLang, setActiveLang] = useState<BrickLang>('en');
  const t = BRICK_TRANSLATIONS[activeLang];

  // Tracker State
  const [searchAppId, setSearchAppId] = useState('');
  const [searchedApp, setSearchedApp] = useState<any | null>(null);
  const [searchError, setSearchError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    applicantFullName: '',
    guardianName: '',
    mobileNumber: '',
    whatsappNumber: '',
    emailAddress: '',
    age: '',
    gender: 'Male',
    state: 'Andhra Pradesh',
    district: '',
    talukBlockMandal: '',
    villageTown: '',
    fullAddress: '',
    pincode: '',
    educationalQualification: 'Diploma in Civil / Engineering',
    currentEmploymentStatus: 'Unemployed / Small Contractor',
    previousBusinessExperience: '',
    brickManufacturingExperience: '',
    technicalSkills: '',
    financialBackground: '',
    familyBackground: '',
    preferredIndustryLocation: '',
    preferredMandalHQ: '',
    landAvailable: 'Yes' as 'Yes' | 'No',
    landOwnership: 'Own' as 'Own' | 'Lease' | 'Proposed',
    approximateLandArea: '2.0 Acres',
    landLocation: '',
    estimatedProductionCapacity: '15,000 bricks/day',
    proposedEmployees: '15-20 workers',
    machineryAvailability: 'Proposed for procurement under investor facilitation',
    electricityWaterAvailability: '3-phase commercial electricity & borewell access',
    estimatedProjectInvestment: '₹25,00,000',
    applicantContribution: '₹5,00,000',
    investorSupportRequired: 'Yes' as 'Yes' | 'No',
    identityProofUrl: '',
    addressProofUrl: '',
    photoUrl: '',
    landDocsUrl: '',
    experienceCertUrl: '',
    otherDocsUrl: '',
    declarationAccepted: false
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Filter Units
  const [unitStateFilter, setUnitStateFilter] = useState('all');
  const [unitSearch, setUnitSearch] = useState('');

  const filteredUnits = brickUnits.filter((u) => {
    const matchState = unitStateFilter === 'all' || u.state === unitStateFilter;
    const matchSearch =
      u.name.toLowerCase().includes(unitSearch.toLowerCase()) ||
      u.district.toLowerCase().includes(unitSearch.toLowerCase()) ||
      u.operatorName.toLowerCase().includes(unitSearch.toLowerCase()) ||
      u.unitId.toLowerCase().includes(unitSearch.toLowerCase());
    return matchState && matchSearch;
  });

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    if (!searchAppId.trim()) {
      setSearchError('Please enter your Application ID');
      return;
    }

    const found = brickApplications.find(
      (a) => a.applicationId.toLowerCase().trim() === searchAppId.toLowerCase().trim()
    );

    if (found) {
      setSearchedApp(found);
      setSearchError('');
    } else {
      setSearchedApp(null);
      setSearchError(`No application found with ID "${searchAppId}". Please check and try again.`);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.applicantFullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!formData.mobileNumber.trim() || formData.mobileNumber.length < 10) {
      setFormError('Please provide a valid 10-digit mobile number.');
      return;
    }
    if (!formData.talukBlockMandal.trim() || !formData.preferredIndustryLocation.trim()) {
      setFormError('Please specify your Taluk/Block/Mandal and Preferred Industry Location.');
      return;
    }
    if (!formData.declarationAccepted) {
      setFormError('Please accept the declaration confirming all details are accurate.');
      return;
    }

    setSubmitting(true);
    try {
      const generatedId = submitBrickApplication({
        ...formData,
        photoUrl: formData.photoUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80'
      });
      setSubmittedAppId(generatedId);
      setSubmitting(false);
      window.scrollTo({ top: 900, behavior: 'smooth' });
    } catch (err) {
      setFormError('Submission failed. Please try again.');
      setSubmitting(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans selection:bg-red-600 selection:text-white">
      {/* =========================================================================
          TOP LANGUAGE SELECTOR BAR
          ========================================================================= */}
      <div className="bg-stone-900/95 border-b border-red-950/60 sticky top-0 z-40 backdrop-blur-md px-3 py-2">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-red-400 font-semibold">
            <Globe className="w-4 h-4 text-red-400 shrink-0" />
            <span className="hidden sm:inline">Select Language / భాష ఎంపిక:</span>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar max-w-full">
            {BRICK_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setActiveLang(lang.code)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer shrink-0 ${
                  activeLang === lang.code
                    ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-sm font-extrabold'
                    : 'bg-stone-800/80 text-stone-300 hover:text-white hover:bg-stone-700'
                }`}
              >
                {lang.nativeName}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================================
          STICKY CIRCLE MENU BAR (QUICK SECTION JUMP)
          ========================================================================= */}
      <div className="bg-stone-900 border-b border-red-900/40 sticky top-9 z-30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            <span className="text-[11px] font-black tracking-wider uppercase text-red-400">
              Brick Industry Nav:
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <GeographicalDropdownBar variant="navbar" />
            <button
              onClick={() => scrollToSection('section-vision')}
              className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-red-300 text-xs font-semibold rounded-lg border border-stone-700 transition"
            >
              {t.menuVision}
            </button>
            <button
              onClick={() => scrollToSection('section-plan')}
              className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-red-300 text-xs font-semibold rounded-lg border border-stone-700 transition"
            >
              {t.menuPlan}
            </button>
            <button
              onClick={() => scrollToSection('section-invest')}
              className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-red-300 text-xs font-semibold rounded-lg border border-stone-700 transition"
            >
              💼 {t.menuInvest}
            </button>
            <button
              onClick={() => scrollToSection('section-township')}
              className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-red-300 text-xs font-semibold rounded-lg border border-stone-700 transition"
            >
              🏙️ {t.menuTownship}
            </button>
            <button
              onClick={() => scrollToSection('section-apply')}
              className="px-3.5 py-1 bg-gradient-to-r from-red-600 to-amber-600 text-white font-black text-xs rounded-lg shadow-sm hover:from-red-500 hover:to-amber-500 transition"
            >
              ✨ {t.menuApply}
            </button>
            <button
              onClick={() => scrollToSection('section-tracker')}
              className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-red-300 text-xs font-semibold rounded-lg border border-stone-700 transition"
            >
              🔍 {t.menuStatus}
            </button>
            <button
              onClick={() => scrollToSection('section-compliance')}
              className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-red-300 text-xs font-semibold rounded-lg border border-stone-700 transition"
            >
              🛡️ {t.menuCompliance}
            </button>
            <button
              onClick={() => scrollToSection('section-units')}
              className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-red-300 text-xs font-semibold rounded-lg border border-stone-700 transition"
            >
              🏭 {t.menuUnits}
            </button>
            <button
              onClick={() => scrollToSection('section-founder')}
              className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-red-300 text-xs font-semibold rounded-lg border border-stone-700 transition"
            >
              {t.menuFounder}
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          HERO BANNER & MAIN PROJECT ADVERTISEMENT
          ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-stone-900 via-red-950/40 to-stone-950 border-b border-red-900/30 py-10 sm:py-16 px-4">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-900/50 border border-red-500/40 text-red-300 text-xs font-black uppercase tracking-wider">
            <Boxes className="w-3.5 h-3.5 text-red-400" />
            <span>{t.heroTag}</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
              {t.heroHeadline}
            </h1>
            <p className="text-base sm:text-xl font-bold text-red-400">
              A SELF-EMPLOYMENT OPPORTUNITY FOR UNEMPLOYED PEOPLE
            </p>
            <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-4xl">
              Bricks are an important construction material used in residential, commercial and infrastructure development. With the objective of creating local employment and supporting economically disadvantaged unemployed people, Kota Group is planning to encourage brick manufacturing industries at Taluk, Block and Mandal Headquarters across India.
            </p>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed max-w-4xl">
              The project aims to create sustainable business opportunities and generate employment for local communities. Applications are invited from eligible unemployed individuals who are interested in establishing and operating brick manufacturing units.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => scrollToSection('section-apply')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-red-600 via-amber-600 to-red-700 hover:from-red-500 hover:to-amber-500 text-white font-black text-sm shadow-xl transition transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>{t.applyNowBtn}</span>
            </button>
            <button
              onClick={() => scrollToSection('section-tracker')}
              className="px-5 py-3.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-red-300 hover:text-white font-bold text-sm border border-red-700/50 transition cursor-pointer flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-red-400" />
              <span>{t.checkStatusBtn}</span>
            </button>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
            <div className="p-3.5 rounded-xl bg-stone-900/80 border border-red-900/40">
              <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider block">Target Geography</span>
              <span className="text-lg font-black text-white">Taluk & Mandal</span>
              <p className="text-[11px] text-stone-400 mt-0.5">High construction density corridors</p>
            </div>
            <div className="p-3.5 rounded-xl bg-stone-900/80 border border-red-900/40">
              <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider block">Eco Technology</span>
              <span className="text-lg font-black text-white">Fly-Ash & Blocks</span>
              <p className="text-[11px] text-stone-400 mt-0.5">Hydraulic high-compression plants</p>
            </div>
            <div className="p-3.5 rounded-xl bg-stone-900/80 border border-red-900/40">
              <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider block">Job Generation</span>
              <span className="text-lg font-black text-white">15-30 Jobs / Unit</span>
              <p className="text-[11px] text-stone-400 mt-0.5">Operators, supervisors & transport</p>
            </div>
            <div className="p-3.5 rounded-xl bg-stone-900/80 border border-red-900/40">
              <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider block">Market Potential</span>
              <span className="text-lg font-black text-white">Kota Township</span>
              <p className="text-[11px] text-stone-400 mt-0.5">Proposed bulk supply opportunity</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: PROJECT VISION AND OBJECTIVES
          ========================================================================= */}
      <section id="section-vision" className="max-w-6xl mx-auto px-4 py-12 space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-red-950/60 via-stone-900 to-amber-950/60 border border-red-500/30 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-red-400" />
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
              Project Vision and Objectives
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-stone-300 leading-relaxed">
            <div className="space-y-3">
              <p>
                Brick manufacturing is an important part of the construction industry. Demand for construction materials depends on housing, infrastructure development, market conditions and regional construction activity.
              </p>
              <p>
                A properly planned brick manufacturing unit can create employment opportunities for several people, including machine operators, production workers, supervisors, transport workers and administrative staff.
              </p>
              <p>
                With this objective, Kota Group is introducing the <strong className="text-red-300">KOTA BRICK INDUSTRY</strong> initiative as part of its self-employment and poverty-reduction mission.
              </p>
            </div>

            <div className="space-y-3 bg-stone-950/60 p-5 rounded-xl border border-red-900/40">
              <p>
                The long-term plan is to encourage brick industries in different regions of India, particularly at Taluk, Block and Mandal Headquarters.
              </p>
              <p className="font-semibold text-red-200">
                The initiative is guided by the vision of Sri Kota Narasimha Murthy, founder of Kota Education and Charitable Trust (KECT).
              </p>
              <p className="text-xs text-stone-400">
                We believe in equipping eligible unemployed individuals with technical guidance, market visibility, and investor facilitation to make them confident industrial entrepreneurs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: BRICK INDUSTRY ESTABLISHMENT PLAN
          ========================================================================= */}
      <section id="section-plan" className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-red-400">Industrial Strategy</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">Brick Industry Establishment Plan</h2>
          <p className="text-xs sm:text-sm text-stone-400 max-w-2xl mx-auto">
            Systematic setup of modern, compliant manufacturing plants that stimulate local commerce and infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Mandal & Taluk Expansion',
              desc: 'Encourage units at suitable Mandal Headquarters and gradually expand to Taluk and Block Headquarters across India.'
            },
            {
              title: 'Candidate Identification',
              desc: 'Identify eligible unemployed applicants with drive, artisanal background, or technical acumen.'
            },
            {
              title: 'Land & Market Assessment',
              desc: 'Assess site land accessibility, electricity/water availability, and regional construction demand.'
            },
            {
              title: 'Investor Facilitation',
              desc: 'Facilitate discussions between approved applicants and potential investors on mutually agreed terms.'
            },
            {
              title: 'Detailed Project Reports',
              desc: 'Prepare location-specific business proposals and production capacity plans with commercial viability.'
            },
            {
              title: 'Technical Guidance',
              desc: 'Provide operational blueprints, machinery recommendations, batch mix formulas, and safety protocols.'
            },
            {
              title: 'Local Job Generation',
              desc: 'Create direct livelihoods across 8 distinct employment categories for surrounding village youth.'
            },
            {
              title: 'Standard Quality Assurance',
              desc: 'Verify compressive strength, water absorption ratios, and shape accuracy for construction durability.'
            }
          ].map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-stone-900 border border-stone-800 hover:border-red-500/40 transition space-y-2">
              <span className="text-[11px] font-mono text-red-400 font-bold block">PHASE 0{idx + 1}</span>
              <h3 className="font-bold text-white text-xs">{item.title}</h3>
              <p className="text-[11px] text-stone-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* 8 Employment Categories */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-red-400 flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>Possible Employment Categories in Each Manufacturing Unit:</span>
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-300">
              👷 <strong>Production Workers</strong> (Batching & casting)
            </div>
            <div className="p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-300">
              ⚙️ <strong>Machine Operators</strong> (Hydraulic presses)
            </div>
            <div className="p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-300">
              📐 <strong>Technical Supervisors</strong> (Quality & curing)
            </div>
            <div className="p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-300">
              🔬 <strong>Quality-Control Staff</strong> (Testing & lab)
            </div>
            <div className="p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-300">
              📦 <strong>Packaging & Loading Workers</strong>
            </div>
            <div className="p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-300">
              🚛 <strong>Transport & Delivery Workers</strong>
            </div>
            <div className="p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-300">
              📋 <strong>Unit Managers</strong> (Operations Lead)
            </div>
            <div className="p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-300">
              💻 <strong>Administrative Staff</strong> (Billing & accounts)
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: INVESTMENT FACILITATION
          ========================================================================= */}
      <section id="section-invest" className="max-w-6xl mx-auto px-4 py-10 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-red-400">Collaborative Capital</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">INVESTMENT AND BUSINESS DEVELOPMENT</h2>
          <p className="text-xs sm:text-sm text-stone-400 max-w-3xl mx-auto">
            Kota Group is planning to hold discussions with potential investors to facilitate suitable investments for eligible brick manufacturing projects.
          </p>
        </div>

        {/* 10-step investment process */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { step: '01', title: 'Applicant Registration', desc: 'Detailed online profile submission' },
            { step: '02', title: 'Eligibility Verification', desc: 'Background & track record review' },
            { step: '03', title: 'Location Assessment', desc: 'Land suitability & approach road' },
            { step: '04', title: 'Market Demand', desc: 'Local housing & infra demand study' },
            { step: '05', title: 'Project Report Prep', desc: 'DPR with capacity & economics' },
            { step: '06', title: 'Investor Discussions', desc: 'Matching with interested investors' },
            { step: '07', title: 'Financial Evaluation', desc: 'Commercial & technical feasibility' },
            { step: '08', title: 'Agreement & Approval', desc: 'Legally vetted formal contract' },
            { step: '09', title: 'Machinery Planning', desc: 'Procurement & power installation' },
            { step: '10', title: 'Unit Establishment', desc: 'Trial run & commercial production' }
          ].map((s) => (
            <div key={s.step} className="p-3.5 rounded-xl bg-stone-900 border border-stone-800 text-center space-y-1">
              <span className="w-7 h-7 mx-auto rounded-full bg-red-950 border border-red-500/40 text-red-400 font-black text-xs flex items-center justify-center">
                {s.step}
              </span>
              <h5 className="font-bold text-white text-xs">{s.title}</h5>
              <p className="text-[10px] text-stone-400 leading-tight">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* Investment Disclaimer Notice */}
        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-600/40 text-xs text-amber-200 space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <span>Important Investment & Legal Transparency Notice:</span>
          </p>
          <p>
            Investment is not guaranteed. It depends on investor interest, financial evaluation, legal due diligence, project feasibility, and mutually agreed terms. Do not collect investments or property documents without an approved and secure official process.
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: KOTA TOWNSHIP – BRICK SUPPLY OPPORTUNITY
          ========================================================================= */}
      <section id="section-township" className="max-w-6xl mx-auto px-4 py-10 space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-red-950 via-stone-900 to-amber-950 border-2 border-red-500/40 p-6 sm:p-8 space-y-5 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-600/20 text-red-400 rounded-xl">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-red-400 bg-red-950 px-2 py-0.5 rounded-full border border-red-500/40">
                Major Market Potential
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                KOTA TOWNSHIP – A POTENTIAL MARKET OPPORTUNITY
              </h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed max-w-4xl">
            Kota Construction and Development Project is planning the development of <strong className="text-white">Kota Township</strong>. Subject to project commencement, construction requirements, product quality, commercial negotiations and applicable approvals, eligible Kota Brick Industry units may have an opportunity to supply bricks for Kota Township construction.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs text-stone-300">
            <div className="p-3.5 bg-stone-950/80 rounded-xl border border-stone-800 space-y-1">
              <strong className="text-white block">1. Requirement Assessment</strong>
              <p className="text-stone-400">Identify brick requirements of Kota Township across residential and commercial phases.</p>
            </div>
            <div className="p-3.5 bg-stone-950/80 rounded-xl border border-stone-800 space-y-1">
              <strong className="text-white block">2. Capacity Evaluation</strong>
              <p className="text-stone-400">Assess production capacity of participating units to ensure unbroken delivery schedules.</p>
            </div>
            <div className="p-3.5 bg-stone-950/80 rounded-xl border border-stone-800 space-y-1">
              <strong className="text-white block">3. Quality Specifications</strong>
              <p className="text-stone-400">Verify product quality, compressive strength, and durability specifications.</p>
            </div>
            <div className="p-3.5 bg-stone-950/80 rounded-xl border border-stone-800 space-y-1">
              <strong className="text-white block">4. Competitive Pricing</strong>
              <p className="text-stone-400">Negotiate mutually acceptable supply prices that remain commercially viable.</p>
            </div>
            <div className="p-3.5 bg-stone-950/80 rounded-xl border border-stone-800 space-y-1">
              <strong className="text-white block">5. Transparent Agreements</strong>
              <p className="text-stone-400">Establish formal purchase and supply agreements with guaranteed delivery terms.</p>
            </div>
            <div className="p-3.5 bg-stone-950/80 rounded-xl border border-stone-800 space-y-1">
              <strong className="text-white block">6. Coordinated Logistics</strong>
              <p className="text-stone-400">Coordinate production schedules, yard loading, and site offloading efficiently.</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-stone-950 border border-red-900/50 text-xs text-stone-300 space-y-1">
            <p>
              Kota Brick Industry operators may propose competitive and reasonable supply prices. If suitable quality bricks can be supplied at commercially viable rates, this may help reduce construction costs and support the objective of providing more affordable housing opportunities.
            </p>
            <p className="font-semibold text-amber-300 pt-1">
              IMPORTANT DISCLAIMER: Do not display Kota Township as a confirmed buyer or guarantee purchase orders. This is an exploratory and proposed business opportunity subject to actual project requirements, quality compliance, and signed commercial agreements.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: APPLY NOW – BRICK INDUSTRY REGISTRATION
          ========================================================================= */}
      <section id="section-apply" className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-500/40 text-red-400 text-xs font-bold uppercase">
            <Factory className="w-3.5 h-3.5" />
            <span>Official Industrial Unit Application</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">Kota Brick Industry Application Form</h2>
          <p className="text-xs sm:text-sm text-stone-400 max-w-xl mx-auto">
            Apply to establish or operate a brick manufacturing unit in your Taluk, Block, or Mandal Headquarters.
          </p>
        </div>

        {submittedAppId && (
          <div className="p-6 rounded-2xl bg-emerald-950/90 border-2 border-emerald-500 text-white space-y-3 shadow-2xl animate-fade-in">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-lg font-black text-emerald-200">Industrial Application Submitted Successfully!</h4>
                <p className="text-xs text-stone-300">Your proposal is queued for technical feasibility and site assessment.</p>
              </div>
            </div>
            <div className="p-4 bg-stone-950/80 rounded-xl border border-emerald-600/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-stone-400 block">Your Unique Application ID</span>
                <span className="text-xl font-mono font-black text-emerald-300 tracking-wider">{submittedAppId}</span>
              </div>
              <button
                onClick={() => {
                  setSearchAppId(submittedAppId);
                  scrollToSection('section-tracker');
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-stone-950 font-bold text-xs rounded-lg transition"
              >
                Track Status Now →
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="bg-stone-900 border border-red-900/40 rounded-2xl p-6 sm:p-8 space-y-8 shadow-xl">
          {formError && (
            <div className="p-4 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* A. Applicant Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-red-400 uppercase tracking-wider border-b border-stone-800 pb-2">
              A. Applicant Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-stone-300 font-semibold mb-1">Full Name (As per Aadhar / ID) *</label>
                <input
                  type="text"
                  required
                  value={formData.applicantFullName}
                  onChange={(e) => setFormData({ ...formData, applicantFullName: e.target.value })}
                  placeholder="e.g. K. Srinivasa Reddy"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Father's / Guardian's Name *</label>
                <input
                  type="text"
                  required
                  value={formData.guardianName}
                  onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                  placeholder="e.g. K. Venkat Reddy"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value.replace(/\D/g, '') })}
                  placeholder="9440xxxxxx"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={formData.whatsappNumber}
                  onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value.replace(/\D/g, '') })}
                  placeholder="9440xxxxxx"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.emailAddress}
                  onChange={(e) => setFormData({ ...formData, emailAddress: e.target.value })}
                  placeholder="applicant@gmail.com"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-300 font-semibold mb-1">Age *</label>
                  <input
                    type="number"
                    required
                    min={18}
                    max={65}
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="e.g. 40"
                    className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-stone-300 font-semibold mb-1">Gender *</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* B. Address Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-red-400 uppercase tracking-wider border-b border-stone-800 pb-2">
              B. Address Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-stone-300 font-semibold mb-1">State *</label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">District *</label>
                <input
                  type="text"
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="e.g. Guntur"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Taluk / Block / Mandal *</label>
                <input
                  type="text"
                  required
                  value={formData.talukBlockMandal}
                  onChange={(e) => setFormData({ ...formData, talukBlockMandal: e.target.value })}
                  placeholder="e.g. Mangalagiri Mandal"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Village / Town *</label>
                <input
                  type="text"
                  required
                  value={formData.villageTown}
                  onChange={(e) => setFormData({ ...formData, villageTown: e.target.value })}
                  placeholder="e.g. Atmakuru"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, '') })}
                  placeholder="522503"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-stone-300 font-semibold mb-1">Complete Residential Address *</label>
                <textarea
                  required
                  rows={2}
                  value={formData.fullAddress}
                  onChange={(e) => setFormData({ ...formData, fullAddress: e.target.value })}
                  placeholder="Survey No, Door No, Street, Landmark"
                  className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* C. Applicant Background */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-red-400 uppercase tracking-wider border-b border-stone-800 pb-2">
              C. Applicant Background & Technical Skills
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-stone-300 font-semibold mb-1">Educational Qualification *</label>
                <input
                  type="text"
                  required
                  value={formData.educationalQualification}
                  onChange={(e) => setFormData({ ...formData, educationalQualification: e.target.value })}
                  placeholder="e.g. Diploma / B.Com / ITI / 10th"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Current Employment Status *</label>
                <input
                  type="text"
                  required
                  value={formData.currentEmploymentStatus}
                  onChange={(e) => setFormData({ ...formData, currentEmploymentStatus: e.target.value })}
                  placeholder="e.g. Unemployed / Mason / Contractor"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Previous Business Experience</label>
                <textarea
                  rows={2}
                  value={formData.previousBusinessExperience}
                  onChange={(e) => setFormData({ ...formData, previousBusinessExperience: e.target.value })}
                  placeholder="Any previous trading or contracting experience"
                  className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Brick Manufacturing Experience</label>
                <textarea
                  rows={2}
                  value={formData.brickManufacturingExperience}
                  onChange={(e) => setFormData({ ...formData, brickManufacturingExperience: e.target.value })}
                  placeholder="Experience in fly-ash bricks, clay kilns, or concrete pavers"
                  className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Technical Skills</label>
                <input
                  type="text"
                  value={formData.technicalSkills}
                  onChange={(e) => setFormData({ ...formData, technicalSkills: e.target.value })}
                  placeholder="e.g. Hydraulic press operation, raw material batching"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Financial & Family Background</label>
                <input
                  type="text"
                  value={formData.financialBackground}
                  onChange={(e) => setFormData({ ...formData, financialBackground: e.target.value })}
                  placeholder="e.g. Seeking self-employment under trust guidance"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* D. Proposed Brick Industry Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-red-400 uppercase tracking-wider border-b border-stone-800 pb-2">
              D. Proposed Brick Industry Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-stone-300 font-semibold mb-1">Preferred Industry Location *</label>
                <input
                  type="text"
                  required
                  value={formData.preferredIndustryLocation}
                  onChange={(e) => setFormData({ ...formData, preferredIndustryLocation: e.target.value })}
                  placeholder="e.g. Atmakuru Industrial Zone"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Preferred Mandal Headquarters *</label>
                <input
                  type="text"
                  required
                  value={formData.preferredMandalHQ}
                  onChange={(e) => setFormData({ ...formData, preferredMandalHQ: e.target.value })}
                  placeholder="e.g. Mangalagiri Mandal HQ"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Land Available? *</label>
                <select
                  value={formData.landAvailable}
                  onChange={(e) => setFormData({ ...formData, landAvailable: e.target.value as 'Yes' | 'No' })}
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                >
                  <option value="Yes">Yes (Have Land)</option>
                  <option value="No">No (Request Trust Land Identification)</option>
                </select>
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Land Ownership *</label>
                <select
                  value={formData.landOwnership}
                  onChange={(e) => setFormData({ ...formData, landOwnership: e.target.value as 'Own' | 'Lease' | 'Proposed' })}
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                >
                  <option value="Own">Own Land</option>
                  <option value="Lease">Leased Land</option>
                  <option value="Proposed">Proposed for Acquisition</option>
                </select>
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Approximate Land Area</label>
                <input
                  type="text"
                  value={formData.approximateLandArea}
                  onChange={(e) => setFormData({ ...formData, approximateLandArea: e.target.value })}
                  placeholder="e.g. 1.5 - 3 Acres"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Estimated Daily Capacity</label>
                <input
                  type="text"
                  value={formData.estimatedProductionCapacity}
                  onChange={(e) => setFormData({ ...formData, estimatedProductionCapacity: e.target.value })}
                  placeholder="e.g. 15,000 bricks/day"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Proposed Number of Employees</label>
                <input
                  type="text"
                  value={formData.proposedEmployees}
                  onChange={(e) => setFormData({ ...formData, proposedEmployees: e.target.value })}
                  placeholder="e.g. 15 workers"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Estimated Project Investment</label>
                <input
                  type="text"
                  value={formData.estimatedProjectInvestment}
                  onChange={(e) => setFormData({ ...formData, estimatedProjectInvestment: e.target.value })}
                  placeholder="e.g. ₹25,00,000"
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-semibold mb-1">Investor Support Required? *</label>
                <select
                  value={formData.investorSupportRequired}
                  onChange={(e) => setFormData({ ...formData, investorSupportRequired: e.target.value as 'Yes' | 'No' })}
                  className="w-full px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
                >
                  <option value="Yes">Yes (Investor matching needed)</option>
                  <option value="No">No (Self-funded / Own finance)</option>
                </select>
              </div>
            </div>
          </div>

          {/* E. Document Uploads & Declaration */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-red-400 uppercase tracking-wider border-b border-stone-800 pb-2">
              E. Document Uploads & Declaration
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-stone-950 rounded-xl border border-dashed border-stone-700 flex flex-col items-center justify-center text-center space-y-1">
                <Upload className="w-5 h-5 text-red-400" />
                <span className="font-semibold text-stone-300">Identity & Address Proof</span>
                <span className="text-[10px] text-stone-500">Aadhar / Voter ID</span>
              </div>
              <div className="p-3 bg-stone-950 rounded-xl border border-dashed border-stone-700 flex flex-col items-center justify-center text-center space-y-1">
                <Upload className="w-5 h-5 text-red-400" />
                <span className="font-semibold text-stone-300">Land Title / Lease Agreement</span>
                <span className="text-[10px] text-stone-500">If available / proposed</span>
              </div>
              <div className="p-3 bg-stone-950 rounded-xl border border-dashed border-stone-700 flex flex-col items-center justify-center text-center space-y-1">
                <Upload className="w-5 h-5 text-red-400" />
                <span className="font-semibold text-stone-300">Technical / Experience Credentials</span>
                <span className="text-[10px] text-stone-500">Optional credentials</span>
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 p-3.5 bg-stone-950 rounded-xl border border-red-950/60 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.declarationAccepted}
                  onChange={(e) => setFormData({ ...formData, declarationAccepted: e.target.checked })}
                  className="mt-0.5 rounded text-red-600 focus:ring-red-500"
                />
                <span className="text-xs text-stone-300 leading-relaxed">
                  I hereby confirm that all information provided in this proposal is accurate and true to the best of my knowledge. I understand that selection is subject to land verification, environmental clearance, and project feasibility.
                </span>
              </label>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-red-600 via-amber-600 to-red-700 hover:from-red-500 hover:to-amber-500 text-white font-black text-sm uppercase tracking-wider shadow-xl transition transform hover:-translate-y-0.5 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {submitting ? (
                <span>Submitting Industrial Application...</span>
              ) : (
                <>
                  <Boxes className="w-4 h-4" />
                  <span>Submit Industrial Application & Generate ID</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* =========================================================================
          SECTION 8: APPLICATION STATUS TRACKER
          ========================================================================= */}
      <section id="section-tracker" className="max-w-4xl mx-auto px-4 py-10 space-y-6">
        <div className="rounded-2xl bg-stone-900 border border-stone-800 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-600/20 text-red-400 rounded-xl">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Live Application Tracker</h3>
              <p className="text-xs text-stone-400">Enter your Kota Brick Industry Application ID (e.g. KOTA-BRICK-2026-2001)</p>
            </div>
          </div>

          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={searchAppId}
              onChange={(e) => setSearchAppId(e.target.value)}
              placeholder="Enter Application ID (KOTA-BRICK-2026-XXXX)"
              className="flex-1 px-4 py-3 rounded-xl bg-stone-950 border border-stone-700 text-white font-mono text-xs focus:border-red-500 focus:outline-hidden"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold text-xs rounded-xl shadow-md transition shrink-0 cursor-pointer"
            >
              Track Application
            </button>
          </form>

          {searchError && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 text-xs">
              {searchError}
            </div>
          )}

          {searchedApp && (
            <div className="p-5 rounded-xl bg-stone-950 border border-red-500/30 space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-3">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase tracking-wider block">Application ID</span>
                  <span className="font-mono font-bold text-red-300 text-base">{searchedApp.applicationId}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-stone-400 uppercase tracking-wider block">Current Status</span>
                  <span className="px-3 py-1 rounded-full text-xs font-black bg-red-950 text-red-300 border border-red-500/40">
                    {searchedApp.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-stone-500 block">Applicant:</span>
                  <strong className="text-white">{searchedApp.applicantFullName}</strong>
                </div>
                <div>
                  <span className="text-stone-500 block">Location:</span>
                  <strong className="text-white">{searchedApp.talukBlockMandal}, {searchedApp.district}</strong>
                </div>
                <div>
                  <span className="text-stone-500 block">Mobile:</span>
                  <strong className="text-white font-mono">{maskPhoneDisplay(searchedApp.mobileNumber)}</strong>
                </div>
                <div>
                  <span className="text-stone-500 block">Feasibility Rating:</span>
                  <strong className="text-amber-400">{searchedApp.feasibilityRating || 'Under Review'}</strong>
                </div>
              </div>

              {searchedApp.adminNotes && (
                <div className="p-3 bg-stone-900 rounded-lg text-xs space-y-1">
                  <span className="text-red-400 font-bold block">Internal Technical Remarks:</span>
                  <p className="text-stone-300">{searchedApp.adminNotes}</p>
                </div>
              )}

              {searchedApp.investorDiscussionNotes && (
                <div className="p-3 bg-amber-950/40 border border-amber-600/30 rounded-lg text-xs space-y-1">
                  <span className="text-amber-300 font-bold block">Investor Match & Supply Notes:</span>
                  <p className="text-stone-200">{searchedApp.investorDiscussionNotes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          SECTION 9: ENVIRONMENTAL AND LEGAL COMPLIANCE
          ========================================================================= */}
      <section id="section-compliance" className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="rounded-2xl bg-stone-900 border border-red-500/30 p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-600/20 text-red-400 rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white">Environmental and Legal Compliance</h3>
              <p className="text-xs text-red-300 font-semibold">Responsible Manufacturing Framework</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs text-stone-300 pt-2">
            <div className="p-3.5 rounded-lg bg-stone-950 border border-stone-800">
              <strong className="text-white block mb-0.5">Pollution Control (PCB)</strong>
              <p className="text-stone-400">Strict adherence to State Pollution Control Board guidelines & emissions norms.</p>
            </div>
            <div className="p-3.5 rounded-lg bg-stone-950 border border-stone-800">
              <strong className="text-white block mb-0.5">Approved Eco Technology</strong>
              <p className="text-stone-400">Encouragement of high-grade fly-ash utilization and concrete interlocking blocks.</p>
            </div>
            <div className="p-3.5 rounded-lg bg-stone-950 border border-stone-800">
              <strong className="text-white block mb-0.5">Worker Safety & Labor Laws</strong>
              <p className="text-stone-400">Helmets, gloves, dust masks, ethical workplace practices, and zero child-labor policy.</p>
            </div>
            <div className="p-3.5 rounded-lg bg-stone-950 border border-stone-800">
              <strong className="text-white block mb-0.5">GST & Industrial Permits</strong>
              <p className="text-stone-400">Complete formalization with GST billing, land-use conversion, and local clearances.</p>
            </div>
          </div>

          <p className="text-[11px] text-stone-400 border-t border-stone-800 pt-3">
            * Manufacturing operations will strictly not be authorized to commence until all statutory local authority permissions and Pollution Control Board consents have been duly obtained.
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECTION 10: VERIFIED MANUFACTURING UNITS DIRECTORY
          ========================================================================= */}
      <section id="section-units" className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-red-400">Operational Footprint</span>
            <h2 className="text-2xl font-black text-white">Brick Manufacturing Plants Directory</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={unitStateFilter}
              onChange={(e) => setUnitStateFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-200"
            >
              <option value="all">All States</option>
              {INDIAN_STATES.map((s) => (
                <option key={s.name} value={s.name}>{s.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={unitSearch}
              onChange={(e) => setUnitSearch(e.target.value)}
              placeholder="Search plant or operator..."
              className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredUnits.map((u) => (
            <div key={u.id} className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-red-400">{u.unitId}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  u.operationalStatus === 'Operational'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                }`}>
                  {u.operationalStatus}
                </span>
              </div>
              <h4 className="font-bold text-white text-sm">{u.name}</h4>
              <p className="text-xs text-stone-400 flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                <span>{u.unitAddress}</span>
              </p>
              <div className="bg-stone-950 p-2.5 rounded-lg text-[11px] text-stone-300 space-y-1">
                <p><span className="text-stone-500">Taluk/Mandal:</span> {u.talukMandal}, {u.district}</p>
                <p><span className="text-stone-500">Lead Operator:</span> {u.operatorName}</p>
                <p><span className="text-stone-500">Tech / Product:</span> {u.brickType}</p>
                <p><span className="text-stone-500">Daily Capacity:</span> <strong className="text-white">{u.dailyProductionCapacity}</strong></p>
                <p><span className="text-stone-500">Clearance Ref:</span> <span className="font-mono text-red-300">{u.pollutionClearanceNumber}</span></p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 11: FOUNDER & MANAGING PARTNER DECLARATION
          ========================================================================= */}
      <section id="section-founder" className="max-w-6xl mx-auto px-4 py-12 space-y-6">
        <div className="rounded-2xl bg-stone-900 border border-red-900/40 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 shadow-xl">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div className="bg-stone-950/90 rounded-2xl p-4 border border-red-400/50 text-center space-y-3">
              <div className="text-[11px] font-black uppercase tracking-[0.2em] text-red-400 border-b border-stone-800 pb-2">
                FOUNDER
              </div>
              <div className="w-40 h-48 mx-auto rounded-xl overflow-hidden bg-white border-2 border-red-400 flex items-center justify-center p-1">
                <img
                  src="/assets/aistudio/Suvarna_dadepogu_3d5406a0.jpeg"
                  alt="Mrs. Suvarna Dadepogu — Founder, KOTA BRICK INDUSTRIES"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain bg-white rounded-lg"
                />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">
                  Mrs. Suvarna Dadepogu
                </span>
                <span className="text-[10px] font-semibold uppercase text-red-300 tracking-wider block mt-0.5">
                  Founder · KOTA BRICK INDUSTRIES
                </span>
              </div>
            </div>

            <div className="bg-stone-950/90 rounded-2xl p-4 border border-red-400/50 text-center space-y-3">
              <div className="text-[11px] font-black uppercase tracking-[0.2em] text-red-400 border-b border-stone-800 pb-2">
                MANAGING PARTNER
              </div>
              <div className="w-40 h-48 mx-auto rounded-xl overflow-hidden bg-white border-2 border-red-400 flex items-center justify-center p-1">
                <img
                  src="/assets/aistudio/photo-3_536a281c.jpeg"
                  alt="Mr. Kota Narasimha Murthy — Managing Partner, KOTA GROUP INDIA"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain bg-white rounded-lg"
                />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">
                  Mr. Kota Narasimha Murthy
                </span>
                <span className="text-[10px] font-semibold uppercase text-red-300 tracking-wider block mt-0.5">
                  Managing Partner · Kota Group &amp; KECT
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3 text-center md:text-left">
            <span className="text-xs font-black uppercase tracking-wider text-red-400 block">
              Public Declaration &amp; Commitment
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              KOTA BRICK INDUSTRIES — Business Development – Social Responsibility – Independent Management
            </h3>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed max-w-3xl">
              Founded by <strong className="text-white">Mrs. Suvarna Dadepogu</strong> with the encouragement, guidance, and support of Managing Partner <strong className="text-white">Mr. Kota Narasimha Murthy</strong> (Founder of Kota Educational and Charitable Trust &amp; Kota Group).
            </p>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed max-w-3xl">
              KOTA BRICK INDUSTRIES commits 50% of its generated income as a donation to Kota Educational and Charitable Trust for public welfare, poverty reduction, and employment generation while operating as an independently managed business entity.
            </p>
            <LeadershipVoicePlayer
              id="brick-full-leadership-statement"
              speakerName="Mrs. Suvarna Dadepogu & Mr. Kota Narasimha Murthy"
              speakerRole="Founder & Managing Partner · KOTA BRICK INDUSTRIES"
              roleTone="partner"
              variant="dark"
              messageText="KOTA BRICK INDUSTRIES — Business Development, Social Responsibility, Independent Management. Founded by Mrs. Suvarna Dadepogu with the encouragement, guidance, and support of Managing Partner Mr. Kota Narasimha Murthy. KOTA BRICK INDUSTRIES commits 50 percent of its generated income as a donation to Kota Educational and Charitable Trust for public welfare, poverty reduction, and employment generation while operating as an independently managed business entity."
            />
          </div>
        </div>
      </section>
    </div>
  );
};
