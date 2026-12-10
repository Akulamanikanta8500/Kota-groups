import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { maskPhoneDisplay } from '../../../utils/privacyMask';
import { SubCompanyConfig, FoodCourtStatus } from '../../../types';
import { INDIAN_STATES } from '../../../data/indianStates';
import { GeographicalDropdownBar } from '../../common/GeographicalDropdownBar';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';
import {
  UtensilsCrossed,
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
  Coffee,
  Soup,
  Flame,
  BookOpen,
  Users
} from 'lucide-react';

type FoodLang =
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

const FOOD_LANGUAGES: { code: FoodLang; label: string; nativeName: string }[] = [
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

const FOOD_TRANSLATIONS: Record<
  FoodLang,
  {
    heroTag: string;
    heroHeadline: string;
    heroSubheadline: string;
    applyNowBtn: string;
    checkStatusBtn: string;
    menuVision: string;
    menuPlan: string;
    menuTraining: string;
    menuApply: string;
    menuStatus: string;
    menuSafety: string;
    menuOutlets: string;
    menuFounder: string;
  }
> = {
  en: {
    heroTag: 'National Self-Employment & Poverty Reduction Project',
    heroHeadline: 'KOTA FOOD COURT – A SELF-EMPLOYMENT OPPORTUNITY FOR UNEMPLOYED PEOPLE',
    heroSubheadline: 'Start your own Food Court at your Mandal Headquarters! Wholesome South Indian, North Indian and regional cuisines with certified training and standardized operating support.',
    applyNowBtn: 'APPLY NOW – FOOD COURT APPLICATION',
    checkStatusBtn: 'Check Application Status',
    menuVision: 'Vision & Mission',
    menuPlan: 'Establishment Plan',
    menuTraining: 'Regional Food Training',
    menuApply: 'Apply Now',
    menuStatus: 'Check Status',
    menuSafety: 'Food Safety & Hygiene',
    menuOutlets: 'Mandal Outlets',
    menuFounder: "Founder's Vision"
  },
  te: {
    heroTag: 'జాతీయ స్వయం ఉపాధి మరియు పేదరిక నిర్మూలన ప్రాజెక్ట్',
    heroHeadline: 'కోటా ఫుడ్ కోర్ట్ – నిరుద్యోగులకు గౌరవప్రదమైన స్వయం ఉపాధి అవకాశం',
    heroSubheadline: 'మీ మండల కేంద్రంలో మీరే సొంతంగా కోటా ఫుడ్ కోర్ట్ ప్రారంభించండి! దక్షిణాది, ఉత్తరాది మరియు ప్రాంతీయ వంటకాలలో ప్రత్యేక శిక్షణ మరియు నిర్వహణ సహాయం.',
    applyNowBtn: 'ఇప్పుడే దరఖాస్తు చేసుకోండి – ఫుడ్ కోర్ట్ దరఖాస్తు',
    checkStatusBtn: 'దరఖాస్తు స్థితి పరిశీలించండి',
    menuVision: 'లక్ష్యం & ఉద్దేశం',
    menuPlan: 'ఏర్పాటు ప్రణాళిక',
    menuTraining: 'ప్రాంతీయ ఆహార శిక్షణ',
    menuApply: 'దరఖాస్తు చేసుకోండి',
    menuStatus: 'స్థితి తనిఖీ',
    menuSafety: 'నాణ్యత & భద్రత',
    menuOutlets: 'మండల కేంద్రాలు',
    menuFounder: 'వ్యవస్థాపక సందేశం'
  },
  hi: {
    heroTag: 'राष्ट्रीय स्वरोजगार एवं गरीबी उन्मूलन परियोजना',
    heroHeadline: 'कोटा फूड कोर्ट – बेरोजगार व्यक्तियों के लिए स्वरोजगार का सुनहरा अवसर',
    heroSubheadline: 'अपने मंडल मुख्यालय पर अपना स्वयं का कोटा फूड कोर्ट शुरू करें! दक्षिण भारतीय, उत्तर भारतीय एवं क्षेत्रीय व्यंजनों का प्रामाणिक प्रशिक्षण एवं संचालन सहयोग।',
    applyNowBtn: 'अभी आवेदन करें – फूड कोर्ट पंजीकरण',
    checkStatusBtn: 'आवेदन स्थिति जांचें',
    menuVision: 'दृष्टि एवं उद्देश्य',
    menuPlan: 'स्थापना योजना',
    menuTraining: 'क्षेत्रीय पाक कला प्रशिक्षण',
    menuApply: 'आवेदन करें',
    menuStatus: 'स्थिति जांचें',
    menuSafety: 'गुणवत्ता व सुरक्षा',
    menuOutlets: 'मंडल आउटलेट',
    menuFounder: 'संस्थापक संदेश'
  },
  ta: {
    heroTag: 'தேசிய சுயவேலைவாய்ப்பு மற்றும் வறுமை ஒழிப்பு திட்டம்',
    heroHeadline: 'கோட்டா ஃபுட் கோர்ட் – வேலையற்றோருக்கு சுயவேலைவாய்ப்பு வாய்ப்பு',
    heroSubheadline: 'உங்கள் மண்டல தலைமையகத்தில் சொந்தமாக உணவு கூடம் தொடங்குங்கள்!',
    applyNowBtn: 'இப்போதே விண்ணப்பிக்கவும்',
    checkStatusBtn: 'விண்ணப்ப நிலை',
    menuVision: 'நோக்கம்',
    menuPlan: 'அமைப்பு திட்டம்',
    menuTraining: 'உணவு பயிற்சி',
    menuApply: 'விண்ணப்பிக்க',
    menuStatus: 'நிலை அறிய',
    menuSafety: 'உணவு பாதுகாப்பு',
    menuOutlets: 'நிலையங்கள்',
    menuFounder: 'நிறுவனர் செய்தி'
  },
  kn: {
    heroTag: 'ರಾಷ್ಟ್ರೀಯ ಸ್ವಯಂ ಉದ್ಯೋಗ ಯೋಜನೆ',
    heroHeadline: 'ಕೋಟಾ ಫುಡ್ ಕೋರ್ಟ್ – ನಿರುದ್ಯೋಗಿಗಳಿಗೆ ಸ್ವಯಂ ಉದ್ಯೋಗಾವಕಾಶ',
    heroSubheadline: 'ನಿಮ್ಮ ಮಂಡಲ ಕೇಂದ್ರದಲ್ಲಿ ಸ್ವಂತ ಫುಡ್ ಕೋರ್ಟ್ ಆರಂಭಿಸಿ!',
    applyNowBtn: 'ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    checkStatusBtn: 'ಅರ್ಜಿ ಸ್ಥಿತಿ ಪರಿಶೀಲನೆ',
    menuVision: 'ಧ್ಯೇಯೋದ್ದೇಶ',
    menuPlan: 'ಸ್ಥಾಪನೆ ಯೋಜನೆ',
    menuTraining: 'ಆಹಾರ ತರಬೇತಿ',
    menuApply: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    menuStatus: 'ಸ್ಥಿತಿ ತನಿಖೆ',
    menuSafety: 'ಗುಣಮಟ್ಟ ಮತ್ತು ಸುರಕ್ಷತೆ',
    menuOutlets: 'ಮಂಡಲ ಕೇಂದ್ರಗಳು',
    menuFounder: 'ಸಂಸ್ಥಾಪಕರ ಸಂದೇಶ'
  },
  ml: {
    heroTag: 'ദേശീയ സ്വയംതൊഴിൽ പദ്ധതി',
    heroHeadline: 'കോട്ട ഫുഡ് കോർട്ട് – തൊഴിൽരഹിതർക്ക് മികച്ച അവസരം',
    heroSubheadline: 'നിങ്ങളുടെ മണ്ഡലം ആസ്ഥാനത്ത് സ്വന്തമായി ഫുഡ് കോർട്ട് ആരംഭിക്കുക!',
    applyNowBtn: 'ഇപ്പോൾ അപേക്ഷിക്കുക',
    checkStatusBtn: 'അപേക്ഷാ സ്ഥിതി',
    menuVision: 'ലക്ഷ്യം',
    menuPlan: 'സ്ഥാപന പദ്ധതി',
    menuTraining: 'ഭക്ഷണ പരിശീലനം',
    menuApply: 'അപേക്ഷ',
    menuStatus: 'അവസ്ഥ',
    menuSafety: 'ഭക്ഷണ സുരക്ഷ',
    menuOutlets: 'ഔട്ട്ലെറ്റുകൾ',
    menuFounder: 'സ്ഥാപകന്റെ സന്ദേശം'
  },
  mr: {
    heroTag: 'राष्ट्रीय स्वयंरोजगार प्रकल्प',
    heroHeadline: 'कोटा फूड कोर्ट – सुशिक्षित बेरोजगारांसाठी स्वयंरोजगाराची संधी',
    heroSubheadline: 'आपल्या मंडल मुख्यालयात स्वतःचे फूड कोर्ट सुरू करा!',
    applyNowBtn: 'आता अर्ज करा',
    checkStatusBtn: 'अर्जाची स्थिती',
    menuVision: 'ध्येय आणि उद्दिष्टे',
    menuPlan: 'स्थापना योजना',
    menuTraining: 'पाककला प्रशिक्षण',
    menuApply: 'अर्ज करा',
    menuStatus: 'स्थिती तपासा',
    menuSafety: 'अन्न सुरक्षा',
    menuOutlets: 'केंद्रे',
    menuFounder: 'संस्थापक संदेश'
  },
  bn: {
    heroTag: 'জাতীয় স্ব-কর্মসংস্থান প্রকল্প',
    heroHeadline: 'কোটা ফুড কোর্ট – বেকার যুবকদের জন্য স্ব-কর্মসংস্থানের সুযোগ',
    heroSubheadline: 'আপনার মণ্ডল সদরে নিজের ফুড কোর্ট প্রতিষ্ঠা করুন!',
    applyNowBtn: 'এখনই আবেদন করুন',
    checkStatusBtn: 'আবেদনের অবস্থা',
    menuVision: 'লক্ষ্য ও উদ্দেশ্য',
    menuPlan: 'পরিকল্পনা',
    menuTraining: 'খাদ্য প্রশিক্ষণ',
    menuApply: 'আবেদন',
    menuStatus: 'অবস্থা জানুন',
    menuSafety: 'খাদ্য নিরাপত্তা',
    menuOutlets: 'আউটলেট',
    menuFounder: 'প্রতিষ্ঠাতা বার্তা'
  },
  gu: {
    heroTag: 'રાષ્ટ્રીય સ્વરોજગાર યોજના',
    heroHeadline: 'કોટા ફૂડ કોર્ટ – બેરોજગારો માટે આત્મનિર્ભરતાની તક',
    heroSubheadline: 'તમારા મંડલ મુખ્યાલય પર તમારું પોતાનું ફૂડ કોર્ટ શરૂ કરો!',
    applyNowBtn: 'હમણાં અરજી કરો',
    checkStatusBtn: 'અરજીની સ્થિતિ',
    menuVision: 'ધ્યેય',
    menuPlan: 'યોજના',
    menuTraining: 'ફૂડ ટ્રેનિંગ',
    menuApply: 'અરજી',
    menuStatus: 'સ્થિતિ',
    menuSafety: 'ગુણવત્તા સુરક્ષા',
    menuOutlets: 'કેન્દ્રો',
    menuFounder: 'સ્થાપક સંદેશ'
  },
  pa: {
    heroTag: 'ਰਾਸ਼ਟਰੀ ਸਵੈ-ਰੋਜ਼ਗਾਰ ਪ੍ਰੋਜੈਕਟ',
    heroHeadline: 'ਕੋਟਾ ਫੂਡ ਕੋਰਟ – ਬੇਰੋਜ਼ਗਾਰਾਂ ਲਈ ਸਵੈ-ਰੋਜ਼ਗਾਰ ਦਾ ਮੌਕਾ',
    heroSubheadline: 'ਆਪਣੇ ਮੰਡਲ ਹੈੱਡਕੁਆਰਟਰ ਵਿਖੇ ਆਪਣਾ ਫੂਡ ਕੋਰਟ ਸ਼ੁਰੂ ਕਰੋ!',
    applyNowBtn: 'ਹੁਣੇ ਅਰਜ਼ੀ ਦਿਓ',
    checkStatusBtn: 'ਸਥਿਤੀ ਚੈੱਕ ਕਰੋ',
    menuVision: 'ਵਿਜ਼ਨ',
    menuPlan: 'ਯੋਜਨਾ',
    menuTraining: 'ਸਿਖਲਾਈ',
    menuApply: 'ਅਰਜ਼ੀ',
    menuStatus: 'ਸਥਿਤੀ',
    menuSafety: 'ਸੁਰੱਖਿਆ ਨਿਯਮ',
    menuOutlets: 'ਕੇਂਦਰ',
    menuFounder: 'ਸੰਸਥਾਪਕ ਦਾ ਸੁਨੇਹਾ'
  },
  or: {
    heroTag: 'ଜାତୀୟ ଆତ୍ମନିଯୁକ୍ତି ଯୋଜନା',
    heroHeadline: 'କୋଟା ଫୁଡ୍ କୋର୍ଟ – ବେରୋଜଗାରଙ୍କ ପାଇଁ ଆତ୍ମନିଯୁକ୍ତି ସୁଯୋଗ',
    heroSubheadline: 'ଆପଣଙ୍କ ମଣ୍ଡଳ ମୁଖ୍ୟାଳୟରେ ନିଜସ୍ୱ ଫୁଡ୍ କୋର୍ଟ ସ୍ଥାପନ କରନ୍ତୁ!',
    applyNowBtn: 'ବର୍ତ୍ତମାନ ଆବେଦନ କରନ୍ତୁ',
    checkStatusBtn: 'ସ୍ଥିତି ଯାଞ୍ଚ କରନ୍ତୁ',
    menuVision: 'ଦୃଷ୍ଟିକୋଣ',
    menuPlan: 'ପ୍ରତିଷ୍ଠା ଯୋଜନା',
    menuTraining: 'ତାଲିମ',
    menuApply: 'ଆବେଦନ',
    menuStatus: 'ସ୍ଥିତି',
    menuSafety: 'ଖାଦ୍ୟ ସୁରକ୍ଷା',
    menuOutlets: 'ଆଉଟଲେଟ୍',
    menuFounder: 'ପ୍ରତିଷ୍ଠାତାଙ୍କ ବାର୍ତ୍ତା'
  }
};

interface KotaFoodCourtFullSectionProps {
  company: SubCompanyConfig;
}

export const KotaFoodCourtFullSection: React.FC<KotaFoodCourtFullSectionProps> = ({ company }) => {
  const {
    foodCourtApplications,
    foodCourtTrainings,
    foodCourtOutlets,
    submitFoodCourtApplication,
    selectedGeography
  } = useApp();

  React.useEffect(() => {
    if (selectedGeography.state) {
      setFormData((prev) => ({
        ...prev,
        state: selectedGeography.state,
        district: selectedGeography.parliamentaryConstituency || prev.district,
        mandalTaluk: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.mandalTaluk,
        preferredMandalHQ: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.preferredMandalHQ
      }));
    }
  }, [selectedGeography]);

  const [activeLang, setActiveLang] = useState<FoodLang>('en');
  const t = FOOD_TRANSLATIONS[activeLang];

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
    mandalTaluk: '',
    villageTown: '',
    fullAddress: '',
    pincode: '',
    educationalQualification: 'Intermediate (10+2)',
    currentEmploymentStatus: 'Unemployed',
    previousWorkExperience: '',
    foodPreparationExperience: '',
    hotelRestaurantExperience: '',
    familyBackground: '',
    financialBackground: '',
    preferredMandalHQ: '',
    preferredLocation: '',
    availablePremises: 'No' as 'Yes' | 'No',
    hasFoodPrepExperience: 'Yes' as 'Yes' | 'No',
    willingToAttendTraining: 'Yes' as 'Yes' | 'No',
    preferredFoodCategories: ['South Indian Food', 'North Indian Food'],
    estimatedInvestment: '₹1,00,000 - ₹2,00,000',
    identityProofUrl: '',
    addressProofUrl: '',
    photoUrl: '',
    experienceCertUrl: '',
    otherDocsUrl: '',
    declarationAccepted: false
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Filter outlets
  const [outletStateFilter, setOutletStateFilter] = useState('all');
  const [outletSearch, setOutletSearch] = useState('');

  const filteredOutlets = foodCourtOutlets.filter((out) => {
    const matchState = outletStateFilter === 'all' || out.state === outletStateFilter;
    const matchSearch =
      out.name.toLowerCase().includes(outletSearch.toLowerCase()) ||
      out.mandalHeadquarters.toLowerCase().includes(outletSearch.toLowerCase()) ||
      out.district.toLowerCase().includes(outletSearch.toLowerCase()) ||
      out.outletId.toLowerCase().includes(outletSearch.toLowerCase());
    return matchState && matchSearch;
  });

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    if (!searchAppId.trim()) {
      setSearchError('Please enter your Application ID');
      return;
    }

    const found = foodCourtApplications.find(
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

  const handleCategoryToggle = (category: string) => {
    setFormData((prev) => {
      const exists = prev.preferredFoodCategories.includes(category);
      if (exists) {
        return {
          ...prev,
          preferredFoodCategories: prev.preferredFoodCategories.filter((c) => c !== category)
        };
      } else {
        return {
          ...prev,
          preferredFoodCategories: [...prev.preferredFoodCategories, category]
        };
      }
    });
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
    if (!formData.mandalTaluk.trim() || !formData.preferredMandalHQ.trim()) {
      setFormError('Please specify your Mandal / Taluk and Preferred Mandal Headquarters.');
      return;
    }
    if (formData.preferredFoodCategories.length === 0) {
      setFormError('Please select at least one preferred food category.');
      return;
    }
    if (!formData.declarationAccepted) {
      setFormError('Please check the declaration box confirming that all details are accurate.');
      return;
    }

    setSubmitting(true);
    try {
      const generatedId = submitFoodCourtApplication({
        ...formData,
        photoUrl: formData.photoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80'
      });
      setSubmittedAppId(generatedId);
      setSubmitting(false);
      // Scroll to confirmation box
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
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-orange-600 selection:text-white">
      {/* =========================================================================
          TOP LANGUAGE SELECTOR BAR
          ========================================================================= */}
      <div className="bg-slate-900/90 border-b border-orange-950/60 sticky top-0 z-40 backdrop-blur-md px-3 py-2">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-orange-400 font-semibold">
            <Globe className="w-4 h-4 text-orange-400 shrink-0" />
            <span className="hidden sm:inline">Select Language / భాష ఎంపిక:</span>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar max-w-full">
            {FOOD_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setActiveLang(lang.code)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer shrink-0 ${
                  activeLang === lang.code
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-sm font-extrabold'
                    : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700'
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
      <div className="bg-slate-900 border-b border-orange-900/40 sticky top-9 z-30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
            <span className="text-[11px] font-black tracking-wider uppercase text-orange-300">
              Food Court Nav:
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <GeographicalDropdownBar variant="navbar" />
            <button
              onClick={() => scrollToSection('section-vision')}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-orange-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
            >
              {t.menuVision}
            </button>
            <button
              onClick={() => scrollToSection('section-plan')}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-orange-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
            >
              {t.menuPlan}
            </button>
            <button
              onClick={() => scrollToSection('section-training')}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-orange-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
            >
              {t.menuTraining}
            </button>
            <button
              onClick={() => scrollToSection('section-apply')}
              className="px-3.5 py-1 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs rounded-lg shadow-sm hover:from-orange-400 hover:to-amber-400 transition"
            >
              ✨ {t.menuApply}
            </button>
            <button
              onClick={() => scrollToSection('section-tracker')}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-orange-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
            >
              🔍 {t.menuStatus}
            </button>
            <button
              onClick={() => scrollToSection('section-safety')}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-orange-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
            >
              🛡️ {t.menuSafety}
            </button>
            <button
              onClick={() => scrollToSection('section-outlets')}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-orange-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
            >
              🏪 {t.menuOutlets}
            </button>
            <button
              onClick={() => scrollToSection('section-founder')}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-orange-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
            >
              {t.menuFounder}
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          HERO BANNER & MAIN PROJECT ADVERTISEMENT
          ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-orange-950/40 to-slate-950 border-b border-orange-900/30 py-10 sm:py-16 px-4">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-900/50 border border-orange-500/40 text-orange-300 text-xs font-black uppercase tracking-wider">
            <UtensilsCrossed className="w-3.5 h-3.5 text-orange-400" />
            <span>{t.heroTag}</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
              {t.heroHeadline}
            </h1>
            <p className="text-base sm:text-xl font-bold text-orange-400">
              START YOUR OWN FOOD COURT AT YOUR MANDAL HEADQUARTERS!
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-4xl">
              Kota Education and Charitable Trust (KECT), guided by the vision of its founder, <span className="text-orange-300 font-bold">Sri Kota Narasimha Murthy</span>, is introducing the Kota Food Court initiative as part of its self-employment and poverty-reduction mission.
            </p>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-4xl">
              Applications are invited from poor and unemployed individuals who are interested in operating food courts. The objective is to gradually establish Kota Food Courts at Mandal Headquarters across India and create local self-employment opportunities.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => scrollToSection('section-apply')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-400 hover:to-amber-500 text-slate-950 font-black text-sm shadow-xl transition transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>{t.applyNowBtn}</span>
            </button>
            <button
              onClick={() => scrollToSection('section-tracker')}
              className="px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-orange-300 hover:text-white font-bold text-sm border border-orange-700/50 transition cursor-pointer flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-orange-400" />
              <span>{t.checkStatusBtn}</span>
            </button>
          </div>

          {/* Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-orange-900/40">
              <span className="text-[10px] text-orange-400 font-bold uppercase tracking-wider block">Target Footprint</span>
              <span className="text-lg font-black text-white">Mandal HQs</span>
              <p className="text-[11px] text-slate-400 mt-0.5">Phased national coverage across all states</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-orange-900/40">
              <span className="text-[10px] text-orange-400 font-bold uppercase tracking-wider block">Training Assistance</span>
              <span className="text-lg font-black text-white">Structured Guidance</span>
              <p className="text-[11px] text-slate-400 mt-0.5">Recipes, hygiene &amp; business operations</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-orange-900/40">
              <span className="text-[10px] text-orange-400 font-bold uppercase tracking-wider block">Cuisine Variety</span>
              <span className="text-lg font-black text-white">South &amp; North</span>
              <p className="text-[11px] text-slate-400 mt-0.5">Regional breakfast, meals &amp; snacks</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-orange-900/40">
              <span className="text-[10px] text-orange-400 font-bold uppercase tracking-wider block">Food Safety</span>
              <span className="text-lg font-black text-white">Hygiene Focused</span>
              <p className="text-[11px] text-slate-400 mt-0.5">Registrations &amp; approvals subject to verification</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: OUR VISION AND MISSION
          ========================================================================= */}
      <section id="section-vision" className="max-w-6xl mx-auto px-4 py-12 space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-orange-950/60 via-slate-900 to-amber-950/60 border border-orange-500/30 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-orange-400" />
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
              Our Vision and Mission
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-300 leading-relaxed">
            <div className="space-y-3">
              <p>
                Providing employment opportunities to every citizen is an important responsibility of society and government. However, many unemployed families continue to face economic difficulties.
              </p>
              <p>
                A family becomes stronger when its members have opportunities to earn a livelihood with dignity and build a better future.
              </p>
              <p>
                With this objective, <strong className="text-white">Sri Kota Narasimha Murthy</strong> introduced <strong className="text-orange-300">Kota Education and Charitable Trust (KECT)</strong> as a responsible platform for social development and self-employment initiatives.
              </p>
            </div>
            <div className="space-y-3 bg-slate-950/60 p-5 rounded-xl border border-orange-900/40">
              <p>
                Kota Group aims to encourage local business opportunities, improve access to affordable essential goods and support economically disadvantaged communities.
              </p>
              <p className="font-semibold text-orange-200">
                Kota Food Court is one of these initiatives.
              </p>
              <p className="text-xs text-slate-400">
                We invite everyone to cooperate in developing this initiative and creating sustainable livelihood opportunities for deserving youth, homemakers, and culinary workers across India.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: FOOD COURT ESTABLISHMENT PLAN
          ========================================================================= */}
      <section id="section-plan" className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-orange-400">Implementation Framework</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">Food Court Establishment Plan</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto">
            A standardized, disciplined approach to setting up hygienic community food courts at Mandal Headquarters.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: 'Mandal Headquarters Phased Rollout',
              desc: 'Gradually establish Kota Food Courts at suitable Mandal Headquarters across India, selecting locations with high daily public footfall.'
            },
            {
              title: 'Empowering Poor & Unemployed',
              desc: 'Invite direct online applications from economically disadvantaged and unemployed individuals keen on running their own food businesses.'
            },
            {
              title: 'Hands-On Culinary & Business Training',
              desc: 'Provide comprehensive food preparation, recipe grammage measurements, customer service, and management training to selected applicants.'
            },
            {
              title: 'Consistent Quality & Hygiene',
              desc: 'Maintain unwavering food freshness, sanitized cooking areas, safe purified drinking water, and professional staff grooming standards.'
            },
            {
              title: 'Pan-Indian Regional Varieties',
              desc: 'Introduce multi-regional breakfast, authentic lunch thalis, wholesome dinners, and healthy snacks under a single recognizable umbrella.'
            },
            {
              title: 'Affordable Pricing for Citizens',
              desc: 'Provide hygienic, delicious, and nutritious food options at regulated, affordable rates accessible to students, workers, and families.'
            }
          ].map((item, idx) => (
            <div key={idx} className="p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-orange-500/40 transition space-y-2">
              <div className="w-8 h-8 rounded-lg bg-orange-950 border border-orange-500/40 flex items-center justify-center text-orange-400 font-bold text-xs">
                0{idx + 1}
              </div>
              <h3 className="font-bold text-white text-sm">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-600/40 flex items-start gap-3 text-xs text-amber-200">
          <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p>
            <strong>Important Operational Notice:</strong> Food Court establishment depends strictly on location suitability, applicant eligibility, premises availability, verifiable resources, and final authorized trust approval.
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: REGIONAL FOOD TRAINING PROGRAMME
          ========================================================================= */}
      <section id="section-training" className="max-w-6xl mx-auto px-4 py-10 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-orange-400">Culinary Skill Standardization</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            ONE FOOD COURT – DIFFERENT REGIONAL FOOD EXPERIENCES
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-3xl mx-auto">
            The objective is to train food court operators to prepare popular food varieties from different regions of India with strict recipe consistency and hygiene.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* A. South Indian Food */}
          <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-orange-950/40 border border-orange-800/40 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-orange-600/20 text-orange-400 rounded-lg">
                <Coffee className="w-5 h-5" />
              </div>
              <h3 className="font-black text-base text-white">A. South Indian Food</h3>
            </div>
            <ul className="text-xs text-slate-300 space-y-2">
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-orange-400" /> Idli (Soft steamed rice cakes)</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-orange-400" /> Dosa (Plain, Masala, Onion, Rava)</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-orange-400" /> Medu Vada & Sambar Vada</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-orange-400" /> Upma & Ravva Kichadi</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-orange-400" /> Pongal & Tamarind Rice</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-orange-400" /> South Indian Meals (Sambar, Rasam, Curries)</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-orange-400" /> Authentic Filter Coffee & Chutneys</li>
            </ul>
          </div>

          {/* B. North Indian Food */}
          <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-amber-950/40 border border-amber-800/40 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-amber-600/20 text-amber-400 rounded-lg">
                <Flame className="w-5 h-5" />
              </div>
              <h3 className="font-black text-base text-white">B. North Indian Food</h3>
            </div>
            <ul className="text-xs text-slate-300 space-y-2">
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> Phulka Roti & Tawa Chapati</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> Stuffed Paratha (Aloo, Gobi, Paneer)</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> Basmati Rice Varieties & Jeera Rice</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> Dal Makhani & Dal Tadka</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> Paneer Butter Masala & Chole</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> Popular North Indian Thali</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> Lassi & Masala Chaas</li>
            </ul>
          </div>

          {/* C. Other Regional Indian Foods */}
          <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-red-950/40 border border-red-800/40 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-red-600/20 text-red-400 rounded-lg">
                <Soup className="w-5 h-5" />
              </div>
              <h3 className="font-black text-base text-white">C. Other Regional Specialties</h3>
            </div>
            <ul className="text-xs text-slate-300 space-y-2">
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-red-400" /> East Indian Rice & Dal Varieties</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-red-400" /> West Indian Pav Bhaji & Thepla</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-red-400" /> Healthy Evening Snacks & Pakoras</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-red-400" /> Fresh Vegetable Sandwiches & Rolls</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-red-400" /> Fresh Fruit Juices & Shakes</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-red-400" /> Popular Local Mandi Delicacies</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-red-400" /> Seasonal Festival Dishes</li>
            </ul>
          </div>
        </div>

        {/* Cross-Regional Integration Story Card */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed space-y-2">
          <h4 className="font-bold text-white text-sm flex items-center gap-2">
            <Globe className="w-4 h-4 text-orange-400" />
            <span>Universal Comfort for Travelers and Local Communities:</span>
          </h4>
          <p>
            For example, when North Indian travelers or workers visit South Indian towns, they should effortlessly find familiar, freshly prepared rotis, dals, and sabzis at Kota Food Courts. Likewise, when South Indian families visit northern or eastern states, wholesome idlis, dosas, and filter coffee will be ready to welcome them.
          </p>
          <p className="text-orange-300 font-semibold pt-1">
            Training covers food preparation methods, standard recipe grammages, ingredient measurements, safe cooking temperatures, personal hygiene, food safety, polite customer service, billing software, and overall court management.
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: 10-STEP APPLICATION PROCESS
          ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-orange-400">Step-by-Step Pathway</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">Application to Operation Process</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { step: '01', title: 'Online Application', desc: 'Submit completed profile & documents' },
            { step: '02', title: 'Unique ID', desc: 'Receive KOTA-FOOD-2026-XXXX ref' },
            { step: '03', title: 'Verification', desc: 'Background & address validation' },
            { step: '04', title: 'Location Review', desc: 'Mandal HQ premises suitability' },
            { step: '05', title: 'Training Selection', desc: 'Enrollment in culinary batch' },
            { step: '06', title: 'Culinary Training', desc: 'Recipes, hygiene & service drills' },
            { step: '07', title: 'Assessment', desc: 'Quality & speed audit' },
            { step: '08', title: 'Final Approval', desc: 'Trust authorization issued' },
            { step: '09', title: 'Setup Planning', desc: 'Equipment & counter layout' },
            { step: '10', title: 'Grand Launch', desc: 'Official food court operations' }
          ].map((s) => (
            <div key={s.step} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
              <span className="w-7 h-7 mx-auto rounded-full bg-orange-950 border border-orange-500/40 text-orange-400 font-black text-xs flex items-center justify-center">
                {s.step}
              </span>
              <h5 className="font-bold text-white text-xs">{s.title}</h5>
              <p className="text-[10px] text-slate-400 leading-tight">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: APPLY NOW – REGISTRATION FORM
          ========================================================================= */}
      <section id="section-apply" className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-950/80 border border-orange-500/40 text-orange-400 text-xs font-bold uppercase">
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>Official Candidate Enrollment</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">Kota Food Court Application Form</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Please fill in all details truthfully. Only candidates who successfully complete the required training and receive final approval may operate under the Kota Food Court programme.
          </p>
        </div>

        {/* Confirmation banner if submitted */}
        {submittedAppId && (
          <div className="p-6 rounded-2xl bg-emerald-950/90 border-2 border-emerald-500 text-white space-y-3 shadow-2xl animate-fade-in">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-lg font-black text-emerald-200">Application Submitted Successfully!</h4>
                <p className="text-xs text-slate-300">Your registration has been logged securely in the trust records.</p>
              </div>
            </div>
            <div className="p-4 bg-slate-950/80 rounded-xl border border-emerald-600/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Your Unique Application ID</span>
                <span className="text-xl font-mono font-black text-emerald-300 tracking-wider">{submittedAppId}</span>
              </div>
              <button
                onClick={() => {
                  setSearchAppId(submittedAppId);
                  scrollToSection('section-tracker');
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs rounded-lg transition"
              >
                Track Status Now →
              </button>
            </div>
            <p className="text-[11px] text-emerald-300/80">
              * Please note down your Application ID. You will be contacted by the regional training coordinator following initial document verification.
            </p>
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="bg-slate-900 border border-orange-900/40 rounded-2xl p-6 sm:p-8 space-y-8 shadow-xl">
          {formError && (
            <div className="p-4 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* 1. Applicant Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-orange-400 uppercase tracking-wider border-b border-slate-800 pb-2">
              1. Applicant Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Full Name (As per Aadhar / ID) *</label>
                <input
                  type="text"
                  required
                  value={formData.applicantFullName}
                  onChange={(e) => setFormData({ ...formData, applicantFullName: e.target.value })}
                  placeholder="e.g. B. Venkata Ramana Rao"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Father's / Guardian's Name *</label>
                <input
                  type="text"
                  required
                  value={formData.guardianName}
                  onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                  placeholder="e.g. B. Satyanarayana"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Mobile Number (10 digits) *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value.replace(/\D/g, '') })}
                  placeholder="9849xxxxxx"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={formData.whatsappNumber}
                  onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value.replace(/\D/g, '') })}
                  placeholder="9849xxxxxx"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.emailAddress}
                  onChange={(e) => setFormData({ ...formData, emailAddress: e.target.value })}
                  placeholder="applicant@gmail.com"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Age *</label>
                  <input
                    type="number"
                    required
                    min={18}
                    max={65}
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="e.g. 32"
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Gender *</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Address Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-orange-400 uppercase tracking-wider border-b border-slate-800 pb-2">
              2. Address & Location Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">State *</label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">District *</label>
                <input
                  type="text"
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="e.g. East Godavari"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Mandal / Taluk *</label>
                <input
                  type="text"
                  required
                  value={formData.mandalTaluk}
                  onChange={(e) => setFormData({ ...formData, mandalTaluk: e.target.value })}
                  placeholder="e.g. Rajahmundry Urban"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Village / Town *</label>
                <input
                  type="text"
                  required
                  value={formData.villageTown}
                  onChange={(e) => setFormData({ ...formData, villageTown: e.target.value })}
                  placeholder="e.g. Danavaipeta"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, '') })}
                  placeholder="e.g. 533103"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-slate-300 font-semibold mb-1">Full Residential Address *</label>
                <textarea
                  required
                  rows={2}
                  value={formData.fullAddress}
                  onChange={(e) => setFormData({ ...formData, fullAddress: e.target.value })}
                  placeholder="Door No, Street, Landmark, Village/Town"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* 3. Employment & Background */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-orange-400 uppercase tracking-wider border-b border-slate-800 pb-2">
              3. Employment, Background & Culinary Experience
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Educational Qualification *</label>
                <input
                  type="text"
                  required
                  value={formData.educationalQualification}
                  onChange={(e) => setFormData({ ...formData, educationalQualification: e.target.value })}
                  placeholder="e.g. 10th / Intermediate / Degree"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Current Employment Status *</label>
                <input
                  type="text"
                  required
                  value={formData.currentEmploymentStatus}
                  onChange={(e) => setFormData({ ...formData, currentEmploymentStatus: e.target.value })}
                  placeholder="e.g. Unemployed / Part-time worker"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Previous Work Experience</label>
                <textarea
                  rows={2}
                  value={formData.previousWorkExperience}
                  onChange={(e) => setFormData({ ...formData, previousWorkExperience: e.target.value })}
                  placeholder="Details of previous employment or business experience"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Food Preparation Experience</label>
                <textarea
                  rows={2}
                  value={formData.foodPreparationExperience}
                  onChange={(e) => setFormData({ ...formData, foodPreparationExperience: e.target.value })}
                  placeholder="Mention dishes you know how to prepare (e.g. tiffin, curries, rotis, snacks)"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Hotel / Restaurant Experience</label>
                <input
                  type="text"
                  value={formData.hotelRestaurantExperience}
                  onChange={(e) => setFormData({ ...formData, hotelRestaurantExperience: e.target.value })}
                  placeholder="Years worked in canteen, hotel, catering, or none"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Family & Financial Background</label>
                <input
                  type="text"
                  value={formData.financialBackground}
                  onChange={(e) => setFormData({ ...formData, financialBackground: e.target.value })}
                  placeholder="Family dependents, economic category, etc."
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* 4. Food Court Business Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-orange-400 uppercase tracking-wider border-b border-slate-800 pb-2">
              4. Food Court Proposed Business Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Preferred Mandal Headquarters *</label>
                <input
                  type="text"
                  required
                  value={formData.preferredMandalHQ}
                  onChange={(e) => setFormData({ ...formData, preferredMandalHQ: e.target.value })}
                  placeholder="e.g. Rajahmundry Urban Mandal HQ"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Preferred Food Court Location / Landmark *</label>
                <input
                  type="text"
                  required
                  value={formData.preferredLocation}
                  onChange={(e) => setFormData({ ...formData, preferredLocation: e.target.value })}
                  placeholder="e.g. Near Bus Stand, Market Yard, Hospital Road"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Whether suitable premises are available? *</label>
                <select
                  value={formData.availablePremises}
                  onChange={(e) => setFormData({ ...formData, availablePremises: e.target.value as 'Yes' | 'No' })}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                >
                  <option value="Yes">Yes (Have shop / open space / lease)</option>
                  <option value="No">No (Request Trust location facilitation)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Are you willing to attend mandatory training? *</label>
                <select
                  value={formData.willingToAttendTraining}
                  onChange={(e) => setFormData({ ...formData, willingToAttendTraining: e.target.value as 'Yes' | 'No' })}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                >
                  <option value="Yes">Yes (Full attendance guaranteed)</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-slate-300 font-semibold">Preferred Food Categories (Select all that apply) *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['South Indian Food', 'North Indian Food', 'Regional Snacks', 'Beverages & Juices'].map((cat) => {
                    const isSelected = formData.preferredFoodCategories.includes(cat);
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => handleCategoryToggle(cat)}
                        className={`p-2.5 rounded-lg text-xs font-semibold text-left border transition cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-orange-950/80 border-orange-500 text-orange-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>{cat}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-orange-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Estimated Business Investment Capacity</label>
                <input
                  type="text"
                  value={formData.estimatedInvestment}
                  onChange={(e) => setFormData({ ...formData, estimatedInvestment: e.target.value })}
                  placeholder="e.g. ₹50,000 - ₹1,50,000 or Trust Support"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* 5. Document Uploads & Declaration */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-orange-400 uppercase tracking-wider border-b border-slate-800 pb-2">
              5. Document Uploads & Declaration
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-dashed border-slate-700 flex flex-col items-center justify-center text-center space-y-1">
                <Upload className="w-5 h-5 text-orange-400" />
                <span className="font-semibold text-slate-300">Identity Proof (Aadhar)</span>
                <span className="text-[10px] text-slate-500">Auto-verified document</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-dashed border-slate-700 flex flex-col items-center justify-center text-center space-y-1">
                <Upload className="w-5 h-5 text-orange-400" />
                <span className="font-semibold text-slate-300">Address Proof</span>
                <span className="text-[10px] text-slate-500">Ration Card / Voter ID</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-dashed border-slate-700 flex flex-col items-center justify-center text-center space-y-1">
                <Upload className="w-5 h-5 text-orange-400" />
                <span className="font-semibold text-slate-300">Applicant Photograph</span>
                <span className="text-[10px] text-slate-500">Passport Size Picture</span>
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 p-3.5 bg-slate-950 rounded-xl border border-orange-950/60 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.declarationAccepted}
                  onChange={(e) => setFormData({ ...formData, declarationAccepted: e.target.checked })}
                  className="mt-0.5 rounded text-orange-600 focus:ring-orange-500"
                />
                <span className="text-xs text-slate-300 leading-relaxed">
                  I hereby declare that all the information provided above is true and complete to the best of my knowledge. I understand that selection is subject to verification, location feasibility, and mandatory completion of the Kota Food Court food preparation, hygiene, and management training programme.
                </span>
              </label>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-400 hover:to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-xl transition transform hover:-translate-y-0.5 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {submitting ? (
                <span>Submitting Application...</span>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>Submit Online Application & Generate ID</span>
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
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-600/20 text-orange-400 rounded-xl">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Live Application Tracker</h3>
              <p className="text-xs text-slate-400">Enter your Kota Food Court Application ID (e.g. KOTA-FOOD-2026-1042)</p>
            </div>
          </div>

          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={searchAppId}
              onChange={(e) => setSearchAppId(e.target.value)}
              placeholder="Enter Application ID (KOTA-FOOD-2026-XXXX)"
              className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:border-orange-500 focus:outline-hidden"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition shrink-0 cursor-pointer"
            >
              Check Status
            </button>
          </form>

          {searchError && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 text-xs">
              {searchError}
            </div>
          )}

          {searchedApp && (
            <div className="p-5 rounded-xl bg-slate-950 border border-orange-500/30 space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Application ID</span>
                  <span className="font-mono font-bold text-orange-300 text-base">{searchedApp.applicationId}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Current Status</span>
                  <span className="px-3 py-1 rounded-full text-xs font-black bg-orange-950 text-orange-300 border border-orange-500/40">
                    {searchedApp.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">Applicant:</span>
                  <strong className="text-white">{searchedApp.applicantFullName}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Location:</span>
                  <strong className="text-white">{searchedApp.mandalTaluk}, {searchedApp.district}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Mobile:</span>
                  <strong className="text-white font-mono">{maskPhoneDisplay(searchedApp.mobileNumber)}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Applied At:</span>
                  <span className="text-slate-300">{searchedApp.appliedAt}</span>
                </div>
              </div>

              {searchedApp.adminNotes && (
                <div className="p-3 bg-slate-900 rounded-lg text-xs space-y-1">
                  <span className="text-orange-400 font-bold block">Administrative Remarks:</span>
                  <p className="text-slate-300">{searchedApp.adminNotes}</p>
                </div>
              )}

              {searchedApp.trainingBatch && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-600/30 rounded-lg text-xs flex items-center justify-between">
                  <div>
                    <span className="text-emerald-400 font-bold block">Assigned Training Batch</span>
                    <span className="text-white font-semibold">{searchedApp.trainingBatch}</span>
                  </div>
                  {searchedApp.assessmentResult && (
                    <span className="px-2.5 py-1 bg-emerald-900 text-emerald-200 font-bold rounded-md">
                      {searchedApp.assessmentResult}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          SECTION 9: FOOD QUALITY AND SAFETY POLICY (FSSAI)
          ========================================================================= */}
      <section id="section-safety" className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-orange-950/40 to-slate-900 border border-orange-500/30 p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-600/20 text-orange-400 rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white">Food Quality and Safety Policy</h3>
              <p className="text-xs text-orange-300 font-semibold">Common Operating Standards Across All Kota Food Courts</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs text-slate-300 pt-2">
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
              <strong className="text-white block mb-0.5">1. Standardized Recipes</strong>
              <p className="text-slate-400">Strict grammage measurements and standardized spice blends for identical taste everywhere.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
              <strong className="text-white block mb-0.5">2. Purified Drinking Water</strong>
              <p className="text-slate-400">RO/UV filtered drinking water provided free to every dining customer.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
              <strong className="text-white block mb-0.5">3. Sanitize Cooking Areas</strong>
              <p className="text-slate-400">Stainless steel tables, clean utensils, and scheduled daily hygiene sanitization.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
              <strong className="text-white block mb-0.5">4. Safe Storage Practices</strong>
              <p className="text-slate-400">Refrigeration for dairy, chutneys, and batters; FIFO inventory rotation.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
              <strong className="text-white block mb-0.5">5. Personal Hygiene Protocol</strong>
              <p className="text-slate-400">Hair nets, aprons, gloves, clean uniforms, and regular medical check-ups.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
              <strong className="text-white block mb-0.5">6. Applicable Food Safety Registrations</strong>
              <p className="text-slate-400">Food court operators must obtain all applicable municipal permissions and food safety registrations prior to launch (subject to verification).</p>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-3">
            * Registration and statutory approval details for proposed units remain subject to verification before commencement of operations.
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECTION 10: VERIFIED MANDAL OUTLETS DIRECTORY
          ========================================================================= */}
      <section id="section-outlets" className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-orange-400">Verified Network</span>
            <h2 className="text-2xl font-black text-white">Mandal Food Court Outlets Directory</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={outletStateFilter}
              onChange={(e) => setOutletStateFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
            >
              <option value="all">All States</option>
              {INDIAN_STATES.map((s) => (
                <option key={s.name} value={s.name}>{s.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={outletSearch}
              onChange={(e) => setOutletSearch(e.target.value)}
              placeholder="Search outlet or mandal..."
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredOutlets.map((outlet) => (
            <div key={outlet.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-orange-400">{outlet.outletId}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  outlet.operationalStatus === 'Operational'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                }`}>
                  {outlet.operationalStatus}
                </span>
              </div>
              <h4 className="font-bold text-white text-sm">{outlet.name}</h4>
              <p className="text-xs text-slate-400 flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                <span>{outlet.address}</span>
              </p>
              <div className="bg-slate-950 p-2.5 rounded-lg text-[11px] text-slate-300 space-y-1">
                <p><span className="text-slate-500">Mandal HQ:</span> {outlet.mandalHeadquarters}, {outlet.district}</p>
                <p><span className="text-slate-500">Operator:</span> {outlet.operatorName}</p>
                <p><span className="text-slate-500">Cuisines:</span> {outlet.cuisinesOffered}</p>
                <p><span className="text-slate-500">Registration Status:</span> <span className="text-orange-300">Subject to verification</span></p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 11: FOUNDER'S VISION AND PUBLIC APPEAL
          ========================================================================= */}
      <section id="section-founder" className="max-w-6xl mx-auto px-4 py-12 space-y-6">
        <div className="rounded-2xl bg-slate-900 border border-orange-900/40 p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 shadow-xl">
          <div className="w-28 sm:w-36 h-28 sm:h-36 rounded-full overflow-hidden border-2 border-orange-400 shrink-0 shadow-lg bg-slate-950">
            <img
              src="/assets/tiles/founder_kota_narasimha_murthy.jpg"
              alt="Sri Kota Narasimha Murthy"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-3 text-center md:text-left">
            <span className="text-xs font-black uppercase tracking-wider text-orange-400 block">Founder's Message & Public Appeal</span>
            <h3 className="text-xl sm:text-2xl font-black text-white">Sri Kota Narasimha Murthy</h3>
            <p className="text-xs font-bold text-orange-300">
              Founder & Visionary Leader, Kota Education and Charitable Trust (KECT) & Kota Group
            </p>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
              "Providing employment opportunities to every citizen is an important responsibility of society and government. When a family is empowered through honest, dignified self-employment, generations rise above poverty. Kota Food Court is dedicated to giving our unemployed brothers and sisters the recipes, training, and operational backing to build prosperous food businesses at their own Mandal Headquarters."
            </p>
            <p className="text-xs text-slate-400 italic">
              We warmly invite local entrepreneurs, culinary workers, women self-help groups, and well-wishers across India to participate and cooperate in this national self-employment mission.
            </p>
            <LeadershipVoicePlayer
              id="foodcourt-full-founders-message"
              speakerName="Sri Kota Narasimha Murthy"
              speakerRole="Founder & Visionary Leader, KECT & Kota Group"
              roleTone="founder"
              variant="dark"
              messageText="Providing employment opportunities to every citizen is an important responsibility of society and government. When a family is empowered through honest, dignified self-employment, generations rise above poverty. Kota Food Court is dedicated to giving our unemployed brothers and sisters the recipes, training, and operational backing to build prosperous food businesses at their own Mandal Headquarters."
            />
          </div>
        </div>
      </section>
    </div>
  );
};
