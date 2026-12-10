import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { SubCompanyConfig, GemsJewelleryStatus } from '../../../types';
import { INDIAN_STATES } from '../../../data/indianStates';
import { GeographicalDropdownBar } from '../../common/GeographicalDropdownBar';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';
import {
  Gem,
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
  TrendingUp,
  ShieldCheck,
  DollarSign,
  Scale,
  Users,
  HandCoins,
  FileCheck,
  Briefcase,
  Info
} from 'lucide-react';

// 11 Languages Supported
type GemsLang =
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

const GEMS_LANGUAGES: { code: GemsLang; label: string; nativeName: string }[] = [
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

const GEMS_TRANSLATIONS: Record<
  GemsLang,
  {
    tagline: string;
    subTagline: string;
    adTitle: string;
    adText: string;
    applyNowBtn: string;
    trackStatusBtn: string;
    modelTitle: string;
    investTitle: string;
    transparencyTitle: string;
    founderTitle: string;
    appealTitle: string;
  }
> = {
  en: {
    tagline: 'BUSINESS OPPORTUNITIES – INVESTMENT – SELF-EMPLOYMENT',
    subTagline: 'An Initiative Supported by Kota Education and Charitable Trust & Kota Group',
    adTitle: 'A BUSINESS OPPORTUNITY FOR ENTREPRENEURS – A NEW PATH TOWARDS SELF-EMPLOYMENT',
    adText: 'Kota Group is moving forward with a vision to establish Gems and Jewellery shops gradually at Mandal Headquarters across different states of India. The main objective is to develop a sustainable business system and utilize 90% of net profits generated towards supporting unemployed people and creating self-employment opportunities.',
    applyNowBtn: 'Apply Now – Start Your Business Journey',
    trackStatusBtn: 'Track Application Status',
    modelTitle: 'OUR BUSINESS DEVELOPMENT MODEL',
    investTitle: 'INVESTMENT SUPPORT THROUGH KOTA GROUP',
    transparencyTitle: '90% OF NET PROFITS – FOR UNEMPLOYMENT & SELF-EMPLOYMENT DEVELOPMENT',
    founderTitle: "OUR FOUNDER'S VISION – BUSINESS FOR SOCIAL DEVELOPMENT",
    appealTitle: 'A BUSINESS THAT CREATES OPPORTUNITIES FOR OTHERS'
  },
  te: {
    tagline: 'వ్యాపార అవకాశాలు – పెట్టుబడి – స్వయం ఉపాధి',
    subTagline: 'కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ మరియు కోట గ్రూప్ సహకారంతో',
    adTitle: 'ఔత్సాహిక పారిశ్రామికవేత్తలకు వ్యాపార అవకాశం – స్వయం ఉపాధి వైపు సరికొత్త బాట',
    adText: 'భారతదేశంలోని వివిధ రాష్ట్రాల్లో మండల కేంద్రాలలో జెమ్స్ మరియు జ్యువెలరీ దుకాణాలను ఏర్పాటు చేయడమే ఈ ప్రాజెక్ట్ ప్రధాన లక్ష్యం. వ్యాపారంలో వచ్చే నికర లాభాలలో 90% నిరుద్యోగుల సంక్షేమం మరియు స్వయం ఉపాధి పథకాలకు వినియోగిస్తారు.',
    applyNowBtn: 'ఇప్పుడే దరఖాస్తు చేయండి – మీ వ్యాపారాన్ని ప్రారంభించండి',
    trackStatusBtn: 'దరఖాస్తు స్థితిని తనిఖీ చేయండి',
    modelTitle: 'మా వ్యాపార అభివృద్ధి నమూనా',
    investTitle: 'కోట గ్రూప్ ద్వారా పెట్టుబడి మద్దతు వ్యవస్థ',
    transparencyTitle: '90% నికర లాభాలు – నిరుద్యోగ నిర్మూలన మరియు స్వయం ఉపాధి కోసం',
    founderTitle: 'వ్యవస్థాపకుల దార్శనికత – సామాజిక వికాసం కోసం వ్యాపారం',
    appealTitle: 'ఇతరులకు అవకాశాలు సృష్టించే మహోన్నత వ్యాపారం'
  },
  hi: {
    tagline: 'व्यापार के अवसर – निवेश – स्वरोजगार',
    subTagline: 'कोटा एजुकेशन एंड चैरिटेबल ट्रस्ट और कोटा ग्रुप की राष्ट्रीय पहल',
    adTitle: 'उद्यमियों के लिए व्यापार का सुनहरा अवसर – स्वरोजगार का नया मार्ग',
    adText: 'भारत के विभिन्न राज्यों में मंडल मुख्यालय स्तर पर रत्न और आभूषण दुकानें स्थापित करना और अर्जित शुद्ध लाभ का 90% बेरोजगारों की सहायता और स्वरोजगार के लिए समर्पित करना।',
    applyNowBtn: 'अभी आवेदन करें – व्यापार की शुरुआत करें',
    trackStatusBtn: 'आवेदन स्थिति जांचें',
    modelTitle: 'हमारा व्यापार विकास मॉडल',
    investTitle: 'कोटा ग्रुप द्वारा निवेश सुविधा प्रणाली',
    transparencyTitle: '90% शुद्ध लाभ – बेरोजगारी और स्वरोजगार विकास हेतु',
    founderTitle: 'संस्थापक की दूरदर्शिता – सामाजिक विकास हेतु व्यापार',
    appealTitle: 'दूसरों के लिए अवसर सृजित करने वाला व्यापार'
  },
  ta: {
    tagline: 'வணிக வாய்ப்புகள் – முதலீடு – சுயதொழில்',
    subTagline: 'கோட்டா கல்வி மற்றும் தொண்டு அறக்கட்டளையின் ஆதரவுடன்',
    adTitle: 'தொழில்முனைவோருக்கான சிறந்த வணிக வாய்ப்பு',
    adText: 'மண்டல தலைமையகங்களில் நவரத்தினம் மற்றும் தங்க நகை கடைகளை அமைத்தல்.',
    applyNowBtn: 'இப்போதே விண்ணப்பிக்கவும்',
    trackStatusBtn: 'விண்ணப்ப நிலை',
    modelTitle: 'எங்கள் வணிக மாதிரி',
    investTitle: 'முதலீட்டு ஆதரவு அமைப்பு',
    transparencyTitle: '90% நிகர லாபம் சுயதொழில் வளர்ச்சிக்காக',
    founderTitle: 'நிறுவனரின் தொலைநோக்கு',
    appealTitle: 'மற்றவர்களுக்கு வாய்ப்புகளை உருவாக்கும் வணிகம்'
  },
  kn: {
    tagline: 'ವ್ಯಾಪಾರಾವಕಾಶಗಳು – ಹೂಡಿಕೆ – ಸ್ವಯಂ ಉದ್ಯೋಗ',
    subTagline: 'ಕೋಟಾ ಎಜುಕೇಶನ್ ಅಂಡ್ ಚಾರಿಟೇಬಲ್ ಟ್ರಸ್ಟ್ ಉಪಕ್ರಮ',
    adTitle: 'ಉದ್ಯಮಿಗಳಿಗೆ ಸುವರ್ಣಾವಕಾಶ – ಸ್ವಾವಲಂಬನೆಯ ಹೊಸ ಹಾದಿ',
    adText: 'ಮಂಡಲ ಕೇಂದ್ರಗಳಲ್ಲಿ ರತ್ನ ಮತ್ತು ಆಭರಣ ಮಳಿಗೆಗಳ ಸ್ಥಾಪನೆ.',
    applyNowBtn: 'ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    trackStatusBtn: 'ಅರ್ಜಿ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ',
    modelTitle: 'ನಮ್ಮ ವ್ಯಾಪಾರ ಮಾದರಿ',
    investTitle: 'ಹೂಡಿಕೆ ನೆರವು ವ್ಯವಸ್ಥೆ',
    transparencyTitle: 'ಶೇಕಡಾ 90 ರಷ್ಟು ನಿವ್ವಳ ಲಾಭ ನಿರುದ್ಯೋಗ ನಿವಾರಣೆಗೆ',
    founderTitle: 'ಸ್ಥಾಪಕರ ದೂರದೃಷ್ಟಿ',
    appealTitle: 'ಇತರರಿಗೆ ಉದ್ಯೋಗ ಸೃಷ್ಟಿಸುವ ವ್ಯಾಪಾರ'
  },
  ml: {
    tagline: 'ബിസിനസ്സ് അവസരങ്ങൾ – നിക്ഷേപം – സ്വയം തൊഴിൽ',
    subTagline: 'കോട്ട എജ്യുക്കേഷൻ ട്രസ്റ്റിന്റെ സംരംഭം',
    adTitle: 'സംരംഭകർക്കായി മികച്ച ബിസിനസ്സ് അവസരം',
    adText: 'മണ്ഡൽ തലത്തിൽ രത്നാഭരണ ശാലകൾ സ്ഥാപിക്കുന്നു.',
    applyNowBtn: 'ഇപ്പോൾ അപേക്ഷിക്കുക',
    trackStatusBtn: 'അപേക്ഷാ സ്ഥിതി',
    modelTitle: 'ബിസിനസ്സ് മാതൃക',
    investTitle: 'നിക്ഷേപ സഹായം',
    transparencyTitle: '90% അറ്റാദായം സ്വയം തൊഴിലിനായി',
    founderTitle: 'സ്ഥാപകന്റെ കാഴ്ചപ്പാട്',
    appealTitle: 'അവസരങ്ങൾ സൃഷ്ടിക്കുന്ന സംരംഭം'
  },
  mr: {
    tagline: 'व्यवसाय संधी – गुंतवणूक – स्वयंरोजगार',
    subTagline: 'कोटा एज्युकेशन अँड चॅरिटेबल ट्रस्टचा पुढाकार',
    adTitle: 'उद्योजकांसाठी व्यवसाय संधी – स्वावलंबनाचा मार्ग',
    adText: 'मंडल स्तरावर दागिने दुकानांची स्थापना आणि सामाजिक विकास.',
    applyNowBtn: 'आता अर्ज करा',
    trackStatusBtn: 'अर्ज स्थिती तपासा',
    modelTitle: 'आमचे बिझनेस मॉडेल',
    investTitle: 'गुंतवणूक सुविधा प्रणाली',
    transparencyTitle: '९०% निव्वळ नफा स्वयंरोजगारासाठी',
    founderTitle: 'संस्थापकांचे व्हिजन',
    appealTitle: 'दुसऱ्यांसाठी संधी निर्माण करणारा व्यवसाय'
  },
  bn: {
    tagline: 'ব্যবসা সুযোগ – বিনিয়োগ – স্বকর্মসংস্থান',
    subTagline: 'কোটা এডুকেশন অ্যান্ড চ্যারিটেবল ট্রাস্ট',
    adTitle: 'উদ্যোক্তাদের জন্য নতুন ব্যবসার সুযোগ',
    adText: 'মণ্ডল স্তরে রত্ন ও গহনার দোকান স্থাপন।',
    applyNowBtn: 'এখনই আবেদন করুন',
    trackStatusBtn: 'আবেদন স্থিতি',
    modelTitle: 'আমাদের ব্যবসায়িক মডেল',
    investTitle: 'বিনিয়োগ সহায়তা ব্যবস্থা',
    transparencyTitle: '৯০% মোট নিট লাভ কর্মসংস্থানে',
    founderTitle: 'প্রতিষ্ঠাতার দূরদর্শিতা',
    appealTitle: 'অন্যদের জন্য সুযোগ সৃষ্টিকারী ব্যবসা'
  },
  gu: {
    tagline: 'વ્યાપાર તકો – રોકાણ – સ્વરોજગાર',
    subTagline: 'કોટા એજ્યુકેશન એન્ડ ચેરિટેબલ ટ્રસ્ટ',
    adTitle: 'ઉદ્યોગસાહસિકો માટે નવો વ્યવસાય માર્ગ',
    adText: 'મંડલ મથકોએ રત્ન અને ઝવેરાતની દુકાનો સ્થાપવી.',
    applyNowBtn: 'હમણાં જ અરજી કરો',
    trackStatusBtn: 'અરજી તપાસો',
    modelTitle: 'બિઝનેસ ડેવલપમેન્ટ મોડેલ',
    investTitle: 'રોકાણ સહાય પ્રક્રિયા',
    transparencyTitle: '૯૦% ચોખ્ખો નફો સ્વરોજગાર વિકાસ માટે',
    founderTitle: 'સ્થાપકનું વિઝન',
    appealTitle: 'અન્ય માટે તકોનું નિર્માણ'
  },
  pa: {
    tagline: 'ਕਾਰੋਬਾਰੀ ਮੌਕੇ – ਨਿਵੇਸ਼ – ਸਵੈ-ਰੋਜ਼ਗਾਰ',
    subTagline: 'ਕੋਟਾ ਐਜੂਕੇਸ਼ਨ ਐਂਡ ਚੈਰੀਟੇਬਲ ਟਰੱਸਟ',
    adTitle: 'ਉੱਦਮੀਆਂ ਲਈ ਕਾਰੋਬਾਰ ਦਾ ਨਵਾਂ ਮੌਕਾ',
    adText: 'ਮੰਡਲ ਪੱਧਰ ਤੇ ਗਹਿਣਿਆਂ ਦੀਆਂ ਦੁਕਾਨਾਂ ਸਥਾਪਤ ਕਰਨਾ।',
    applyNowBtn: 'ਹੁਣੇ ਅਰਜ਼ੀ ਦਿਓ',
    trackStatusBtn: 'ਅਰਜ਼ੀ ਸਥਿਤੀ',
    modelTitle: 'ਸਾਡਾ ਕਾਰੋਬਾਰੀ ਮਾਡਲ',
    investTitle: 'ਨਿਵੇਸ਼ ਸਹਾਇਤਾ ਪ੍ਰਣਾਲੀ',
    transparencyTitle: '90% ਸ਼ੁੱਧ ਮੁਨਾਫਾ ਸਵੈ-ਰੋਜ਼ਗਾਰ ਲਈ',
    founderTitle: 'ਬਾਨੀ ਦੀ ਸੋਚ',
    appealTitle: 'ਲੋਕਾਂ ਲਈ ਮੌਕੇ ਪੈਦਾ ਕਰਨ ਵਾਲਾ ਕਾਰੋਬਾਰ'
  },
  or: {
    tagline: 'ବ୍ୟବସାୟ ସୁଯୋଗ – ନିବେଶ – ସ୍ୱରୋଜଗାର',
    subTagline: 'କୋଟା ଏଜୁକେସନ ଆଣ୍ଡ ଚାରିଟେବଲ ଟ୍ରଷ୍ଟ',
    adTitle: 'ଉଦ୍ୟୋଗୀମାନଙ୍କ ପାଇଁ ନୂତନ ବ୍ୟବସାୟିକ ପଥ',
    adText: 'ମଣ୍ଡଳ ସ୍ତରରେ ରତ୍ନ ଏବଂ ଅଳଙ୍କାର ଦୋକାନ ପ୍ରତିଷ୍ଠା।',
    applyNowBtn: 'ବର୍ତ୍ତମାନ ଆବେଦନ କରନ୍ତୁ',
    trackStatusBtn: 'ସ୍ଥିତି ଯାଞ୍ଚ କରନ୍ତୁ',
    modelTitle: 'ଆମର ବ୍ୟବସାୟ ବିକାଶ ମଡେଲ୍',
    investTitle: 'ନିବେଶ ସୁବିଧା ପ୍ରଣାଳୀ',
    transparencyTitle: '୯୦% ନିଟ୍ ଲାଭ ସ୍ୱରୋଜଗାର ପାଇଁ',
    founderTitle: 'ପ୍ରତିଷ୍ଠାତାଙ୍କ ଦୂରଦୃଷ୍ଟି',
    appealTitle: 'ଜନକଲ୍ୟାଣକାରୀ ବ୍ୟବସାୟ'
  }
};

interface Props {
  company: SubCompanyConfig;
}

export const KotaGemsJewelleryFullSection: React.FC<Props> = ({ company }) => {
  const {
    gemsApplications,
    gemsInvestors,
    gemsOutlets,
    submitGemsApplication,
    selectedGeography
  } = useApp();

  React.useEffect(() => {
    if (selectedGeography.state) {
      setFormData((prev) => ({
        ...prev,
        state: selectedGeography.state,
        district: selectedGeography.parliamentaryConstituency || prev.district,
        mandalHeadquarters: selectedGeography.taluka || selectedGeography.assemblyConstituency || prev.mandalHeadquarters
      }));
    }
  }, [selectedGeography]);

  const [currentLang, setCurrentLang] = useState<GemsLang>('en');
  const t = GEMS_TRANSLATIONS[currentLang] || GEMS_TRANSLATIONS.en;

  // Active navigation tab inside section
  const [activeTab, setActiveTab] = useState<
    'home' | 'model' | 'register' | 'tracker' | 'invest' | 'transparency' | 'outlets' | 'founder' | 'appeal'
  >('home');

  // Application Form State (23 fields as requested)
  const [formData, setFormData] = useState({
    applicantFullName: '',
    mobileNumber: '',
    whatsappNumber: '',
    emailAddress: '',
    state: 'Telangana',
    district: '',
    mandalHeadquarters: '',
    villageTown: '',
    educationalQualification: 'Graduate / Degree',
    previousBusinessExperience: '',
    jewelleryBusinessExperience: '',
    preferredShopLocation: '',
    availableShopPremises: 'Yes' as 'Yes' | 'No',
    propertyOwnershipStatus: '',
    propertySecurityAvailability: 'Yes' as 'Yes' | 'No',
    propertyLocationDetails: '',
    approximatePropertyValue: '',
    financialBackground: '',
    proposedBusinessPlan: '',
    additionalInformation: '',
    declarationAccepted: false
  });

  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Status Tracker State
  const [trackerQuery, setTrackerQuery] = useState('');
  const [trackedApplication, setTrackedApplication] = useState<typeof gemsApplications[0] | null>(null);
  const [trackerSearched, setTrackerSearched] = useState(false);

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
    if (!formData.mandalHeadquarters.trim()) {
      setSubmitError('Please enter Mandal Headquarters location.');
      return;
    }
    if (!formData.propertyLocationDetails.trim()) {
      setSubmitError('Please specify Property Security details & location.');
      return;
    }
    if (!formData.declarationAccepted) {
      setSubmitError('You must confirm that all submitted information and property details are genuine.');
      return;
    }

    setIsSubmitting(true);
    try {
      const generatedId = submitGemsApplication({
        applicantFullName: formData.applicantFullName.trim(),
        mobileNumber: formData.mobileNumber.trim(),
        whatsappNumber: formData.whatsappNumber.trim() || formData.mobileNumber.trim(),
        emailAddress: formData.emailAddress.trim(),
        state: formData.state,
        district: formData.district.trim(),
        mandalHeadquarters: formData.mandalHeadquarters.trim(),
        villageTown: formData.villageTown.trim(),
        educationalQualification: formData.educationalQualification,
        previousBusinessExperience: formData.previousBusinessExperience.trim(),
        jewelleryBusinessExperience: formData.jewelleryBusinessExperience.trim(),
        preferredShopLocation: formData.preferredShopLocation.trim(),
        availableShopPremises: formData.availableShopPremises,
        propertyOwnershipStatus: formData.propertyOwnershipStatus.trim(),
        propertySecurityAvailability: formData.propertySecurityAvailability,
        propertyLocationDetails: formData.propertyLocationDetails.trim(),
        approximatePropertyValue: formData.approximatePropertyValue.trim(),
        financialBackground: formData.financialBackground.trim(),
        proposedBusinessPlan: formData.proposedBusinessPlan.trim(),
        additionalInformation: formData.additionalInformation.trim(),
        declarationAccepted: true,
        propertyDocumentsUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80',
        identityProofUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
        photographUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
      });

      setSubmittedAppId(generatedId);
      setIsSubmitting(false);
    } catch (err) {
      setSubmitError('Application submission failed. Please check inputs and retry.');
      setIsSubmitting(false);
    }
  };

  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackerSearched(true);
    const q = trackerQuery.trim().toLowerCase();
    if (!q) {
      setTrackedApplication(null);
      return;
    }
    const qDigits = q.replace(/\D/g, '');
    const found = gemsApplications.find(
      (app) =>
        app.applicationId.toLowerCase() === q ||
        (qDigits.length >= 10 && app.mobileNumber.replace(/\D/g, '') === qDigits)
    );
    setTrackedApplication(found || null);
  };

  const handleCopy = (idText: string) => {
    navigator.clipboard.writeText(idText);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="w-full bg-slate-950 text-slate-100 font-sans selection:bg-amber-600 selection:text-white">
      {/* =========================================================================
          TOP BANNER: BRAND, TRUST NOTICE & MULTILINGUAL BAR
          ========================================================================= */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-yellow-950 border-b border-amber-800/40 px-4 py-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-950/90 p-1.5 shadow-lg border border-amber-400/50 shrink-0 flex items-center justify-center text-amber-300">
              <Gem className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-amber-300 bg-amber-950/90 px-2.5 py-0.5 rounded-full border border-amber-500/40">
                  Mandal Headquarters Self-Employment
                </span>
                <span className="text-[11px] text-yellow-300 font-semibold hidden sm:inline">
                  90% Net Profit Social Allocation Project
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-1.5 mt-0.5">
                <span>KOTA GEMS & JEWELLERY</span>
                <span className="text-amber-400 text-xs font-bold px-2 py-0.5 rounded bg-amber-950 border border-amber-700/50">
                  National Business Project
                </span>
              </h1>
            </div>
          </div>

          {/* 11-Language Selector */}
          <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-amber-700/40 text-xs">
            <Globe className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-slate-400 text-[11px] font-semibold hidden sm:inline">Language:</span>
            <select
              value={currentLang}
              onChange={(e) => setCurrentLang(e.target.value as GemsLang)}
              className="bg-transparent text-amber-300 font-bold focus:outline-hidden cursor-pointer text-xs"
            >
              {GEMS_LANGUAGES.map((lang) => (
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
            { id: 'home', label: 'Home & Introduction', icon: Sparkles },
            { id: 'model', label: 'Business Model', icon: TrendingUp },
            { id: 'register', label: 'Apply Now (Registration)', icon: FileText, highlight: true },
            { id: 'tracker', label: 'Check Status', icon: Search },
            { id: 'invest', label: 'Investment Support', icon: HandCoins },
            { id: 'transparency', label: '90% Profit Transparency', icon: Scale },
            { id: 'outlets', label: 'Approved Outlets', icon: Building2 },
            { id: 'founder', label: "Founder's Vision", icon: Award },
            { id: 'appeal', label: 'Public Appeal', icon: Info }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  const el = document.getElementById(`gems-sec-${item.id}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-300'
                    : item.highlight
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black shadow-sm hover:brightness-110'
                    : 'bg-slate-900/90 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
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
          SECTION 1: HERO & MAIN PROJECT INTRODUCTION
          ========================================================================= */}
      <section id="gems-sec-home" className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/30 shadow-2xl bg-gradient-to-br from-slate-950 via-amber-950/40 to-slate-900 p-6 sm:p-10">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-900/60 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-wider">
                  <Gem className="w-4 h-4 text-amber-400" />
                  <span>{t.tagline}</span>
                </div>

                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                  KOTA GEMS & JEWELLERY
                </h2>
                <p className="text-yellow-400 font-bold text-sm sm:text-base">
                  {t.subTagline}
                </p>

                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-amber-600/40 shadow-inner space-y-2.5">
                  <div className="flex items-center gap-2 text-amber-300 font-black text-sm uppercase tracking-wide">
                    <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
                    <span>{t.adTitle}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {t.adText}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setActiveTab('register');
                      document.getElementById('gems-sec-register')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-sm tracking-wide shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{t.applyNowBtn}</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('tracker');
                      document.getElementById('gems-sec-tracker')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 hover:text-white font-bold text-sm border border-amber-700/60 transition cursor-pointer flex items-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>{t.trackStatusBtn}</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('transparency');
                      document.getElementById('gems-sec-transparency')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold text-sm border border-slate-700 transition cursor-pointer flex items-center gap-2"
                  >
                    <Scale className="w-4 h-4 text-amber-400" />
                    <span>90% Profit Transparency</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="relative rounded-2xl overflow-hidden border-2 border-amber-500/50 shadow-2xl bg-slate-950 group">
                  <img
                    src="/assets/tiles/kota_gems_and_jewellery.jpg"
                    alt="Kota Gems and Jewellery"
                    className="w-full h-56 sm:h-64 object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                  <div className="absolute top-2.5 left-2.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-amber-400/50 text-amber-300 text-[10px] font-black uppercase tracking-wider shadow-lg">
                      <Sparkles className="w-3 h-3 text-yellow-400" />
                      Mandal HQ Jewellery Initiative
                    </span>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-3 text-left bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent">
                    <p className="text-xs font-black text-white tracking-wide">
                      Gold, Silver &amp; Precious Gemstones Initiative
                    </p>
                    <p className="text-[10px] text-amber-300 leading-tight mt-0.5">
                      90% net profit utilized for self-employment &amp; unemployment welfare
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900/90 rounded-2xl p-4 border border-amber-500/30 text-center space-y-3 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white text-left">Mandal Outlets Network</h3>
                      <p className="text-xs text-amber-300 text-left">Quality &amp; Hallmarking Subject to Verification</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-400/40 text-[10px] font-bold text-amber-300">
                      Phase-Wise Expansion
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-left pt-2 border-t border-slate-800 text-xs">
                    <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                      <div className="text-amber-400 font-mono font-bold text-lg">{gemsOutlets.length}</div>
                      <div className="text-[10px] text-slate-400">Approved Outlets</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                      <div className="text-yellow-400 font-mono font-bold text-lg">{gemsInvestors.length}</div>
                      <div className="text-[10px] text-slate-400">Verified Investors</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: OUR BUSINESS DEVELOPMENT MODEL
          ========================================================================= */}
      <section id="gems-sec-model" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50 bg-slate-900/40">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Core Framework
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {t.modelTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              A sustainable business model establishing jewellery retail shops in Mandal Headquarters with transparent net profit allocation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {[
              {
                title: 'Mandal HQ Outlets',
                desc: 'Phased rollout across Mandal Headquarters in multiple states.'
              },
              {
                title: 'Investor Matching',
                desc: 'Connecting willing investors with verified eligible local entrepreneurs.'
              },
              {
                title: 'Property Security',
                desc: 'Independent verification of title and property security prior to agreements.'
              },
              {
                title: '90% Net Profit Allocation',
                desc: '90% of audited NET profit dedicated to approved self-employment programmes.'
              }
            ].map((m, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-900/90 border border-amber-700/30 space-y-2">
                <span className="text-amber-400 font-mono font-bold text-lg">0{idx + 1}</span>
                <h3 className="text-sm font-bold text-white">{m.title}</h3>
                <p className="text-slate-400 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: APPLY NOW – 23-FIELD REGISTRATION APPLICATION FORM
          ========================================================================= */}
      <section id="gems-sec-register" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50 bg-slate-950/80">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Application Portal
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              Mandal Gems & Jewellery Shop Application Form
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Submit your comprehensive details, property security verification, and business proposal.
            </p>
          </div>

          {submittedAppId && (
            <div className="p-6 rounded-2xl bg-amber-950/80 border-2 border-amber-400 text-center space-y-3 shadow-2xl animate-in fade-in">
              <CheckCircle className="w-12 h-12 text-amber-400 mx-auto" />
              <h3 className="text-lg font-black text-white">Application Successfully Submitted!</h3>
              <p className="text-xs sm:text-sm text-slate-200">
                Your jewellery shop application has been recorded in the Kota Gems & Jewellery Database.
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
            </div>
          )}

          <div className="bg-slate-900/90 rounded-3xl border border-amber-700/40 p-6 sm:p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span>Applicant & Mandal Location (Fields 1 - 8)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">1. Applicant Full Name *</label>
                    <input
                      type="text"
                      name="applicantFullName"
                      value={formData.applicantFullName}
                      onChange={handleChange}
                      placeholder="Applicant Full Name"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">2. Mobile Number *</label>
                    <input
                      type="tel"
                      name="mobileNumber"
                      value={formData.mobileNumber}
                      onChange={handleChange}
                      placeholder="10-digit mobile number"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">3. WhatsApp Number</label>
                    <input
                      type="tel"
                      name="whatsappNumber"
                      value={formData.whatsappNumber}
                      onChange={handleChange}
                      placeholder="WhatsApp contact"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">4. Email Address</label>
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
                    <label className="block font-bold text-slate-300 mb-1">5. State *</label>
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
                    <label className="block font-bold text-slate-300 mb-1">6. District *</label>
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
                    <label className="block font-bold text-slate-300 mb-1">7. Mandal Headquarters *</label>
                    <input
                      type="text"
                      name="mandalHeadquarters"
                      value={formData.mandalHeadquarters}
                      onChange={handleChange}
                      placeholder="Mandal Headquarters town/market"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">8. Village / Town</label>
                    <input
                      type="text"
                      name="villageTown"
                      value={formData.villageTown}
                      onChange={handleChange}
                      placeholder="Village / Town"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Experience & Premises (Fields 9 - 14) */}
              <div className="pt-4 border-t border-slate-800 space-y-4">
                <h3 className="text-sm font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  <span>Qualification & Premises Details (Fields 9 - 14)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">9. Educational Qualification</label>
                    <input
                      type="text"
                      name="educationalQualification"
                      value={formData.educationalQualification}
                      onChange={handleChange}
                      placeholder="Degree / Certificate"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">10. Previous Business Experience</label>
                    <input
                      type="text"
                      name="previousBusinessExperience"
                      value={formData.previousBusinessExperience}
                      onChange={handleChange}
                      placeholder="Years and type of business"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">11. Jewellery Business Experience</label>
                    <input
                      type="text"
                      name="jewelleryBusinessExperience"
                      value={formData.jewelleryBusinessExperience}
                      onChange={handleChange}
                      placeholder="e.g. Gemstone testing, retail gold counter"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">12. Preferred Shop Location</label>
                    <input
                      type="text"
                      name="preferredShopLocation"
                      value={formData.preferredShopLocation}
                      onChange={handleChange}
                      placeholder="Commercial street / market complex"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">13. Available Shop Premises *</label>
                    <select
                      name="availableShopPremises"
                      value={formData.availableShopPremises}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    >
                      <option value="Yes">Yes (Premises Ready)</option>
                      <option value="No">No (Location Assistance Needed)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">14. Property Ownership Status</label>
                    <input
                      type="text"
                      name="propertyOwnershipStatus"
                      value={formData.propertyOwnershipStatus}
                      onChange={handleChange}
                      placeholder="e.g. Freehold / Own / Leased / Ancestral"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Property Security & Financials (Fields 15 - 23) */}
              <div className="pt-4 border-t border-slate-800 space-y-4">
                <h3 className="text-sm font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Property Security & Financial Proposal (Fields 15 - 23)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">15. Property Security Availability *</label>
                    <select
                      name="propertySecurityAvailability"
                      value={formData.propertySecurityAvailability}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    >
                      <option value="Yes">Yes (Available for Verification)</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">17. Approximate Property Value</label>
                    <input
                      type="text"
                      name="approximatePropertyValue"
                      value={formData.approximatePropertyValue}
                      onChange={handleChange}
                      placeholder="e.g. ₹35,00,000"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-300 mb-1">16. Property Location and Details *</label>
                    <input
                      type="text"
                      name="propertyLocationDetails"
                      value={formData.propertyLocationDetails}
                      onChange={handleChange}
                      placeholder="Door No, Survey Number, Village/Town of Security Asset"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-300 mb-1">21. Financial Background & 22. Proposed Business Plan</label>
                    <textarea
                      rows={2}
                      name="proposedBusinessPlan"
                      value={formData.proposedBusinessPlan}
                      onChange={handleChange}
                      placeholder="Describe target market in Mandal, projected sales, and willingness to participate in 90% net profit social development"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100 resize-none"
                    />
                  </div>
                </div>

                {/* Upload Placeholders (18, 19, 20) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                    <p className="font-bold text-slate-200">18. Property Docs</p>
                    <span className="text-[10px] text-amber-400">Attached ✓</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                    <p className="font-bold text-slate-200">19. Identity Proof</p>
                    <span className="text-[10px] text-amber-400">Attached ✓</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                    <p className="font-bold text-slate-200">20. Photograph</p>
                    <span className="text-[10px] text-amber-400">Attached ✓</span>
                  </div>
                </div>

                {/* Declaration */}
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
                      I hereby declare and confirm that all 23 details and property security documents submitted are genuine. I agree that investment matching is subject to investor due diligence, property title clearance, and execution of approved legal agreements.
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
          SECTION 4: INVESTMENT FACILITATION SYSTEM (10-STEP PROCESS)
          ========================================================================= */}
      <section id="gems-sec-invest" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Intermediary System
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {t.investTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Kota Group acts as a responsible intermediary facilitating connections between verified applicants and willing social-impact investors.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            {[
              '1. Candidate Registration',
              '2. Initial Verification',
              '3. Location Feasibility',
              '4. Property Title Verification',
              '5. Proposal Evaluation',
              '6. Investor Matching',
              '7. Terms Discussion',
              '8. Legal Documentation',
              '9. Investment Approval',
              '10. Shop Commencement'
            ].map((step, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-amber-700/30 space-y-1">
                <span className="text-[10px] font-mono text-amber-400 font-bold block">STEP {idx + 1}</span>
                <p className="font-semibold text-white text-[11px]">{step.slice(3)}</p>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-700/40 text-xs text-amber-200/90 space-y-1">
            <span className="font-bold uppercase tracking-wider block text-amber-400">Important Policy & Safety Notice:</span>
            <p>
              We do not automatically approve any investment. Investment is strictly subject to investor consent, independent property title verification, and appropriate tripartite legal agreements. We do not collect or transfer investment funds through this online form.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: FINANCIAL TRANSPARENCY – 90% NET PROFIT ALLOCATION
          ========================================================================= */}
      <section id="gems-sec-transparency" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50 bg-slate-900/50">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Social Audit & Transparency
            </span>
            <h2 className="text-2xl font-black text-white font-serif-title">
              {t.transparencyTitle}
            </h2>
            <p className="text-xs text-slate-300">
              Transparent reporting of net profit calculation after accounting for Cost of Goods Sold, operating expenses, and statutory obligations.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-950 border border-amber-600/40 shadow-xl space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Calculation Base:</span>
                <span className="font-bold text-amber-300 text-sm">Audited Net Profit</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">(Not Gross Sales)</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Social Allocation:</span>
                <span className="font-bold text-emerald-400 text-sm">90%</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Approved Welfare</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Outlet Retention:</span>
                <span className="font-bold text-yellow-300 text-sm">10%</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Reserve Fund</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Audit Standard:</span>
                <span className="font-bold text-cyan-300 text-sm">Subject to Audit</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Annual Verification</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              Profit allocation is transparently executed subject to approved tripartite contracts, audited annual financial statements, applicable GST & direct taxes, and operating reserve obligations.
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: STATUS TRACKER & OUTLETS
          ========================================================================= */}
      <section id="gems-sec-tracker" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
              Live Tracker
            </span>
            <h2 className="text-2xl font-black text-white font-serif-title">
              Track Jewellery Shop Application
            </h2>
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
                    ID: {trackedApplication.applicationId}
                  </span>
                  <h3 className="text-base font-bold text-white">{trackedApplication.applicantFullName}</h3>
                  <p className="text-xs text-slate-400">
                    Mandal: {trackedApplication.mandalHeadquarters}, {trackedApplication.district}, {trackedApplication.state}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-950 border border-amber-400 text-amber-300">
                  {trackedApplication.status}
                </span>
              </div>

              {trackedApplication.adminNotes && (
                <div className="p-3 rounded-xl bg-slate-900 border border-amber-800/40 text-xs">
                  <span className="font-bold text-amber-300 block mb-0.5">Admin Review:</span>
                  <p className="text-slate-300">{trackedApplication.adminNotes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: FOUNDER'S VISION & APPEAL
          ========================================================================= */}
      <section id="gems-sec-founder" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-amber-900/50 bg-slate-950/70">
        <div className="max-w-4xl mx-auto space-y-6">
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
                Founder, Kota Education and Charitable Trust
              </p>
              <p>
                {t.founderTitle}: Kota Education and Charitable Trust Founder, Sri Kota Narasimha Murthy, has encouraged initiatives that promote self-employment, rural development, and the economic advancement of disadvantaged communities.
              </p>
              <p>
                With his guidance and encouragement, this Gems and Jewellery initiative is being developed as another step towards sustainable employment generation through a transparent business model that supports society.
              </p>
              <LeadershipVoicePlayer
                id="gems-full-founders-vision"
                speakerName="Sri Kota Narasimha Murthy"
                speakerRole="Founder, Kota Education and Charitable Trust"
                roleTone="founder"
                variant="dark"
                messageText="Kota Education and Charitable Trust Founder, Sri Kota Narasimha Murthy, has encouraged initiatives that promote self-employment, rural development, and the economic advancement of disadvantaged communities. With his guidance and encouragement, this Gems and Jewellery initiative is being developed as another step towards sustainable employment generation through a transparent business model that supports society."
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 8: PUBLIC APPEAL
          ========================================================================= */}
      <section id="gems-sec-appeal" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-950 to-amber-950/40">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-800/50">
            Social Purpose
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-serif-title">
            {t.appealTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            We invite eligible entrepreneurs who have suitable property security and an interest in establishing Gems and Jewellery shops to apply. Let us work together to establish businesses, generate employment, and support unemployed people through sustainable economic development.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                setActiveTab('register');
                document.getElementById('gems-sec-register')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-2xl transition cursor-pointer"
            >
              Apply for Jewellery Shop
            </button>
            <button
              onClick={() => {
                setActiveTab('tracker');
                document.getElementById('gems-sec-tracker')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-sm border border-amber-700/60 shadow-lg transition cursor-pointer"
            >
              Track Application Status
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
