import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Globe2,
  HeartHandshake,
  Menu,
  MessageCircle,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  Upload,
  Users,
  X
} from 'lucide-react';
import { apiUrl } from '../../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../../utils/safeJson';
import { OFFICIAL_WHATSAPP_DISPLAY, buildOfficialWhatsAppChatUrl } from '../../../utils/whatsappHelper';
import { useApp } from '../../../context/AppContext';
import { CircleIndependentGallery } from '../../gallery/CircleIndependentGallery';

type Lang = 'te' | 'en';

export type KieModuleId =
  | 'home'
  | 'about'
  | 'founder'
  | 'import_products'
  | 'export_products'
  | 'raw_materials'
  | 'indian_manufacturers'
  | 'international_suppliers'
  | 'buyers_sellers'
  | 'business_opportunities'
  | 'self_employment'
  | 'gallery'
  | 'contact'
  | 'registrations';

export type KieRegCategory =
  | 'importers'
  | 'exporters'
  | 'manufacturers'
  | 'raw_material_suppliers'
  | 'international_buyers'
  | 'indian_buyers'
  | 'self_employment_partners';

interface ApprovedListing {
  applicationId: string;
  category: KieRegCategory;
  organizationName: string;
  country: string;
  state: string;
  productsScope: string;
  publicSummary: string;
  approvedAt: string | null;
}

interface UploadedDocDraft {
  docLabel: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
}

interface KotaImportExportCompanyPortalProps {
  onBack: () => void;
}

const PARTNER_PHOTO = './assets/aistudio/IMG-20261122-WA0008_8942c5c3.jpg';

const NAV_MODULES: Array<{ id: KieModuleId; en: string; te: string }> = [
  { id: 'home', en: 'Home', te: 'హోమ్' },
  { id: 'about', en: 'About Company', te: 'సంస్థ గురించి' },
  { id: 'founder', en: "Founder's Message", te: 'వ్యవస్థాపకుల సందేశం' },
  { id: 'import_products', en: 'Import Products', te: 'దిగుమతి ఉత్పత్తులు' },
  { id: 'export_products', en: 'Export Products', te: 'ఎగుమతి ఉత్పత్తులు' },
  { id: 'raw_materials', en: 'Raw Materials', te: 'ముడి సరుకులు' },
  { id: 'indian_manufacturers', en: 'Indian Manufacturers', te: 'భారతీయ తయారీదారులు' },
  { id: 'international_suppliers', en: 'International Suppliers', te: 'అంతర్జాతీయ సరఫరాదారులు' },
  { id: 'buyers_sellers', en: 'Buyers and Sellers', te: 'కొనుగోలుదారులు & విక్రేతలు' },
  { id: 'business_opportunities', en: 'Business Opportunities', te: 'వ్యాపార అవకాశాలు' },
  { id: 'self_employment', en: 'Self Employment', te: 'స్వయం ఉపాధి' },
  { id: 'gallery', en: 'Gallery & Docs', te: 'గ్యాలరీ & పత్రాలు' },
  { id: 'contact', en: 'Contact Us', te: 'సంప్రదించండి' },
  { id: 'registrations', en: 'Registrations & Track', te: 'నమోదు & స్థితి ట్రాకర్' }
];

const OBJECTIVES: Array<{ num: string; enTitle: string; enBody: string; teTitle: string; teBody: string }> = [
  {
    num: '01',
    enTitle: 'Import of Affordable Raw Materials from Suitable International Markets',
    enBody:
      'Sourcing cost-effective, quality raw materials from verified international markets after documentary verification to lower production costs for local producers.',
    teTitle: 'అనుకూలమైన అంతర్జాతీయ మార్కెట్ల నుండి తక్కువ ధరలకు ముడి సరుకుల దిగుమతి',
    teBody:
      'స్థానిక ఉత్పత్తిదారుల ఖర్చును తగ్గించడానికి తగిన అంతర్జాతీయ మార్కెట్ల నుండి పత్రాల ధృవీకరణ అనంతరం నాణ్యమైన ముడి సరుకులను సమీకరించడం.'
  },
  {
    num: '02',
    enTitle: 'Export of Indian Manufactured Products',
    enBody:
      'Opening structured global trade pathways for goods produced in India, strictly subject to applicable export laws and Main Admin compliance review.',
    teTitle: 'భారతదేశంలో తయారైన ఉత్పత్తుల ఎగుమతి',
    teBody:
      'భారతదేశంలో తయారైన వస్తువులకు నిబంధనలు మరియు ప్రధాన నిర్వాహకుల సమీక్షకు లోబడి అంతర్జాతీయ ఎగుమతి మార్గాలను అందించడం.'
  },
  {
    num: '03',
    enTitle: 'Supporting Indian Small-Scale Manufacturers',
    enBody:
      'Assisting small and micro domestic manufacturers with raw material availability, trade documentation coordination, and market visibility.',
    teTitle: 'భారతీయ చిన్న తరహా తయారీదారులకు మద్దతు',
    teBody:
      'చిన్న మరియు సూక్ష్మ స్థాయి దేశీయ తయారీదారులకు ముడి సరుకుల లభ్యత, వాణిజ్య సమన్వయం మరియు మార్కెట్ అనుసంధానంలో సహకరించడం.'
  },
  {
    num: '04',
    enTitle: 'Supporting Self-Employment Centres',
    enBody:
      'Linking community self-employment centres with practical supply chains so skilled artisans and units can achieve sustainable commercial orders.',
    teTitle: 'స్వయం ఉపాధి కేంద్రాలకు సహకారం',
    teBody:
      'స్వయం ఉపాధి కేంద్రాల ఉత్పత్తులకు స్థిరమైన వాణిజ్య మార్గాలు మరియు ముడి సరుకుల సరఫరా సహాయాన్ని అందించడం.'
  },
  {
    num: '05',
    enTitle: 'Supplying Essential Commodities at Affordable Prices',
    enBody:
      'Coordinating responsible procurement channels aimed at supplying essential commodities fairly without inflated intermediary costs.',
    teTitle: 'అవసరమైన నిత్యావసర వస్తువులను అందుబాటు ధరల్లో సరఫరా చేయడం',
    teBody:
      'అనవసర మధ్యవర్తి ఖర్చులు లేకుండా అవసరమైన నిత్యావసర వస్తువులను న్యాయమైన ధరల్లో అందించడానికి సమన్వయం చేయడం.'
  },
  {
    num: '06',
    enTitle: 'Creating Employment Opportunities for Unemployed People',
    enBody:
      'Expanding packaging, warehousing, trade coordination, and self-employment partner networks to create livelihood pathways for unemployed youth and women.',
    teTitle: 'నిరుద్యోగులకు ఉపాధి అవకాశాల కల్పన',
    teBody:
      'ప్యాకేజింగ్, వాణిజ్య సమన్వయం మరియు స్వయం ఉపాధి భాగస్వామ్యాల ద్వారా నిరుద్యోగ యువత మరియు మహిళలకు జీవనోపాధి అవకాశాలు సృష్టించడం.'
  },
  {
    num: '07',
    enTitle: 'Connecting Indian Manufacturers with International Buyers and Markets',
    enBody:
      'Serving as a verified bridge between Main Admin-approved domestic manufacturers and international buyers seeking reliable Indian supply partners.',
    teTitle: 'భారతీయ తయారీదారులను అంతర్జాతీయ కొనుగోలుదారులతో అనుసంధానించడం',
    teBody:
      'ప్రధాన నిర్వాహకుల ఆమోదం పొందిన భారతీయ తయారీదారులను విశ్వసనీయ అంతర్జాతీయ కొనుగోలుదారులు మరియు మార్కెట్లతో అనుసంధానించడం.'
  }
];

const REGISTRATION_CATEGORIES: Array<{
  id: KieRegCategory;
  en: string;
  te: string;
  enDesc: string;
  teDesc: string;
}> = [
  {
    id: 'importers',
    en: 'Importers',
    te: 'దిగుమతిదారులు',
    enDesc: 'Businesses and authorized trade entities applying as approved import partners.',
    teDesc: 'ఆమోదించబడిన దిగుమతి భాగస్వాములుగా దరఖాస్తు చేసే వ్యాపార సంస్థలు.'
  },
  {
    id: 'exporters',
    en: 'Exporters',
    te: 'ఎగుమతిదారులు',
    enDesc: 'Indian export houses or merchant exporters coordinating overseas shipments.',
    teDesc: 'విదేశీ ఎగుమతుల సమన్వయం కోసం దరఖాస్తు చేసే భారతీయ ఎగుమతిదారులు.'
  },
  {
    id: 'manufacturers',
    en: 'Manufacturers',
    te: 'తయారీదారులు',
    enDesc: 'Indian small-scale and regional manufacturing units seeking raw inputs or export links.',
    teDesc: 'ముడి సరుకులు లేదా ఎగుమతి అవకాశాల కోసం దరఖాస్తు చేసే భారతీయ తయారీ యూనిట్లు.'
  },
  {
    id: 'raw_material_suppliers',
    en: 'Raw Material Suppliers',
    te: 'ముడి సరుకుల సరఫరాదారులు',
    enDesc: 'Domestic or international entities supplying verified raw materials and inputs.',
    teDesc: 'ధృవీకరించబడిన ముడి సరుకులను సరఫరా చేసే దేశీయ లేదా అంతర్జాతీయ సరఫరాదారులు.'
  },
  {
    id: 'international_buyers',
    en: 'International Buyers',
    te: 'అంతర్జాతీయ కొనుగోలుదారులు',
    enDesc: 'Overseas buyers seeking Main Admin-verified Indian manufactured products.',
    teDesc: 'ధృవీకరించబడిన భారతీయ ఉత్పత్తులను కొనుగోలు చేయగోరే విదేశీ కొనుగోలుదారులు.'
  },
  {
    id: 'indian_buyers',
    en: 'Indian Buyers',
    te: 'భారతీయ కొనుగోలుదారులు',
    enDesc: 'Domestic wholesalers, retailers, and institutional buyers across India.',
    teDesc: 'భారతదేశ వ్యాప్తంగా ఉన్న టోకు, చిల్లర మరియు సంస్థాగత కొనుగోలుదారులు.'
  },
  {
    id: 'self_employment_partners',
    en: 'Self-employment partners',
    te: 'స్వయం ఉపాధి భాగస్వాములు',
    enDesc: 'Self-employment centres, artisan groups, and individuals applying to collaborate.',
    teDesc: 'స్వయం ఉపాధి కేంద్రాలు, కళాకారుల బృందాలు మరియు భాగస్వాములు.'
  }
];

const TRADE_SCOPES = {
  import_products: [
    {
      enTitle: 'Agricultural & Agro-Processing Inputs',
      teTitle: 'వ్యవసాయ మరియు ఆగ్రో-ప్రాసెసింగ్ ముడి వస్తువులు',
      enNote: 'Evaluated per seasonal demand, customs classification, and verified supplier standing.',
      teNote: 'కాలానుగుణ అవసరం మరియు నిబంధనల ధృవీకరణ ఆధారంగా పరిశీలించబడుతుంది.'
    },
    {
      enTitle: 'Packaging Machinery & Small-Scale Workshop Equipment',
      teTitle: 'ప్యాకేజింగ్ యంత్రాలు & చిన్న పరిశ్రమల పరికరాలు',
      enNote: 'Supportive tools and light machinery for self-employment and manufacturing units.',
      teNote: 'స్వయం ఉపాధి మరియు తయారీ కేంద్రాల కోసం అవసరమైన పరికరాలు.'
    },
    {
      enTitle: 'Essential Commodity Sourcing',
      teTitle: 'నిత్యావసర వస్తువుల సమీకరణ',
      enNote: 'Affordable essential goods channels coordinated strictly under statutory rules.',
      teNote: 'అందుబాటు ధరల్లో నిత్యావసర వస్తువుల సరఫరా మార్గాలు.'
    }
  ],
  export_products: [
    {
      enTitle: 'Indian Handicrafts, Textiles & Apparel',
      teTitle: 'భారతీయ హస్తకళలు, వస్త్రాలు మరియు దుస్తులు',
      enNote: 'Crafted by regional artisans and small-scale manufacturing partners.',
      teNote: 'ప్రాంతీయ కళాకారులు మరియు చిన్న తరహా యూనిట్లు తయారు చేసిన ఉత్పత్తులు.'
    },
    {
      enTitle: 'Processed Spices, Dry Goods & Agro Produce',
      teTitle: 'సుగంధ ద్రవ్యాలు మరియు ఆగ్రో ఉత్పత్తులు',
      enNote: 'Subject to quality inspection and destination-country legal requirements.',
      teNote: 'నాణ్యతా పరీక్ష మరియు దిగుమతి దేశ నిబంధనలకు లోబడి ఎగుమతి చేయబడతాయి.'
    },
    {
      enTitle: 'Leather Craft & Consumer Goods',
      teTitle: 'లెదర్ ఉత్పత్తులు మరియు వినియోగ వస్తువులు',
      enNote: 'Prepared by verified domestic producers and self-employment units.',
      teNote: 'ధృవీకరించబడిన దేశీయ ఉత్పత్తిదారులు మరియు స్వయం ఉపాధి యూనిట్ల ఉత్పత్తులు.'
    }
  ],
  raw_materials: [
    {
      enTitle: 'Textile Yarns, Fabrics & Tailoring Inputs',
      teTitle: 'వస్త్ర దారాలు, ఫ్యాబ్రిక్ మరియు టైలరింగ్ ముడి సరుకులు',
      enNote: 'Affordable inputs supporting tailoring & fashion self-employment centres.',
      teNote: 'స్వయం ఉపాధి కేంద్రాలకు తక్కువ ధరలో వస్త్ర ముడి సరుకులు.'
    },
    {
      enTitle: 'Food-Grade Packaging & Agro Raw Inputs',
      teTitle: 'ప్యాకేజింగ్ మెటీరియల్ మరియు ఆహార తయారీ ముడి పదార్థాలు',
      enNote: 'Clean packaging materials and basic production inputs for local processors.',
      teNote: 'స్థానిక తయారీదారులకు నాణ్యమైన ప్యాకేజింగ్ మరియు ముడి పదార్థాలు.'
    },
    {
      enTitle: 'Light Industrial & Construction Inputs',
      teTitle: 'చిన్న పరిశ్రమలు మరియు నిర్మాణ సంబంధిత ముడి వస్తువులు',
      enNote: 'Sourced only through approved vendors with transparent terms.',
      teNote: 'ఆమోదించబడిన సరఫరాదారుల ద్వారా మాత్రమే పారదర్శక విధానంలో సమకూర్చబడుతుంది.'
    }
  ]
};

export const KotaImportExportCompanyPortal: React.FC<KotaImportExportCompanyPortalProps> = ({
  onBack
}) => {
  const { allStatesData } = useApp();
  const [lang, setLang] = useState<Lang>('te');
  const [activeModule, setActiveModule] = useState<KieModuleId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Public approved listings fetched from backend
  const [approvedListings, setApprovedListings] = useState<ApprovedListing[]>([]);
  const [loadingListings, setLoadingListings] = useState(false);

  // Registration Form State
  const [regCategory, setRegCategory] = useState<KieRegCategory>('importers');
  const [applicantName, setApplicantName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [country, setCountry] = useState('India');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [districtName, setDistrictName] = useState('');
  const [mandalName, setMandalName] = useState('');
  const [villageName, setVillageName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [productsScope, setProductsScope] = useState('');
  const [capacityOrNotes, setCapacityOrNotes] = useState('');
  const [declarationsAccepted, setDeclarationsAccepted] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocDraft[]>([]);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    applicationId: string;
    category: KieRegCategory;
    status: string;
    submittedAt: string;
    documentsCount: number;
  } | null>(null);

  // Public Application Status Tracker State
  const [trackQuery, setTrackQuery] = useState('');
  const [trackBusy, setTrackBusy] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackResult, setTrackResult] = useState<{
    found: boolean;
    applicationId: string;
    category: KieRegCategory;
    status: 'Pending' | 'Approved' | 'Rejected';
    submittedAt: string;
    reviewedAt: string | null;
    publishedToDirectory: boolean;
  } | null>(null);

  const t = useCallback((te: string, en: string) => (lang === 'te' ? te : en), [lang]);

  const districtOptions = useMemo(() => {
    const found = allStatesData.find((s) => s.name === stateName);
    if (!found) return [] as string[];
    const set = new Set<string>();
    found.parliamentaryConstituencies.forEach((pc) => {
      pc.districts?.forEach((d) => set.add(d));
      if (!pc.districts || pc.districts.length === 0) set.add(pc.name);
    });
    return Array.from(set).sort();
  }, [allStatesData, stateName]);

  const fetchApprovedListings = useCallback(async () => {
    setLoadingListings(true);
    try {
      const resp = await fetch(apiUrl('/api/import-export-company/approved-listings'));
      if (resp.ok) {
        const body = await tryReadJsonResponse<{ listings?: any[] }>(resp);
        if (body) setApprovedListings(Array.isArray(body.listings) ? body.listings : []);
      }
    } catch {
      // keep empty list on transient offline state
    } finally {
      setLoadingListings(false);
    }
  }, []);

  useEffect(() => {
    void fetchApprovedListings();
  }, [fetchApprovedListings]);

  const navigateModule = (mod: KieModuleId, presetRegCat?: KieRegCategory) => {
    if (presetRegCat) {
      setRegCategory(presetRegCat);
    }
    setActiveModule(mod);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setSubmitError(null);

    const remaining = 3 - uploadedDocs.length;
    if (remaining <= 0) {
      setSubmitError(
        t(
          'ఒక దరఖాస్తుకు గరిష్టంగా 3 పత్రాలు మాత్రమే అప్‌లోడ్ చేయవచ్చు.',
          'Maximum 3 supporting documents allowed per application.'
        )
      );
      return;
    }

    const allowed = new Set(['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
    const chosen = files.slice(0, remaining);

    for (const file of chosen) {
      if (!allowed.has(file.type.toLowerCase())) {
        setSubmitError(
          t(
            'PDF, JPG, PNG లేదా WEBP ఫార్మాట్ ఫైళ్ళను మాత్రమే ఎంచుకోండి.',
            'Only PDF, JPG, PNG, or WEBP files are accepted.'
          )
        );
        continue;
      }
      if (file.size > 4 * 1024 * 1024) {
        setSubmitError(
          t(
            `${file.name} ఫైల్ పరిమాణం 4 MB కంటే తక్కువగా ఉండాలి.`,
            `${file.name} exceeds the 4 MB file size limit.`
          )
        );
        continue;
      }

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => reject(new Error('File read failed'));
        reader.readAsDataURL(file);
      });

      if (dataUrl) {
        setUploadedDocs((prev) => [
          ...prev,
          {
            docLabel: file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Supporting Document',
            fileName: file.name,
            mimeType: file.type.toLowerCase(),
            sizeBytes: file.size,
            dataUrl
          }
        ]);
      }
    }
    e.target.value = '';
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/import-export-company/applications'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: regCategory,
          applicantName,
          organizationName,
          country,
          state: country.toLowerCase() === 'india' ? stateName : stateName || 'International',
          district: country.toLowerCase() === 'india' ? districtName : districtName || 'International',
          mandal: mandalName,
          village: villageName,
          mobile,
          whatsapp: whatsapp || mobile,
          email,
          productsScope,
          capacityOrNotes,
          declarationsAccepted,
          documents: uploadedDocs.map((d) => ({
            docLabel: d.docLabel,
            fileName: d.fileName,
            dataUrl: d.dataUrl
          }))
        })
      });
      const body = await readJsonResponse(resp, 'Submission failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'Submission failed.');
      }
      setSubmittedReceipt(body.receipt);
      setTrackQuery(body.receipt.applicationId);
      setApplicantName('');
      setOrganizationName('');
      setDistrictName('');
      setMandalName('');
      setVillageName('');
      setMobile('');
      setWhatsapp('');
      setEmail('');
      setProductsScope('');
      setCapacityOrNotes('');
      setUploadedDocs([]);
      setDeclarationsAccepted(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit registration.');
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleTrackStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackQuery.trim().toUpperCase();
    if (!cleaned) return;
    setTrackBusy(true);
    setTrackError(null);
    setTrackResult(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/import-export-company/track?applicationId=${encodeURIComponent(cleaned)}`)
      );
      const body = await readJsonResponse(resp, 'Application not found.');
      if (!resp.ok) {
        throw new Error(body.error || 'Application not found.');
      }
      setTrackResult(body);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Unable to check status.');
    } finally {
      setTrackBusy(false);
    }
  };

  const categoryLabel = (cat: KieRegCategory) => {
    const item = REGISTRATION_CATEGORIES.find((c) => c.id === cat);
    return item ? (lang === 'te' ? `${item.te} (${item.en})` : item.en) : cat;
  };

  const renderApprovedListingsPanel = (
    categories: KieRegCategory[],
    emptyTitleTe: string,
    emptyTitleEn: string,
    ctaCat: KieRegCategory
  ) => {
    const matching = approvedListings.filter((item) => categories.includes(item.category));
    return (
      <div className="bg-white rounded-2xl border border-emerald-200 p-5 sm:p-6 space-y-4 text-slate-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {t('ప్రధాన నిర్వాహకుల ఆమోదం పొందిన జాబితా', 'Main Admin Approved Directory')}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {t(
                'పత్రాల ధృవీకరణ మరియు ప్రధాన నిర్వాహకుల ఆమోదం తర్వాత మాత్రమే వ్యాపార సంస్థలు ఇక్కడ ప్రదర్శించబడతాయి. ధృవీకరించబడని ధరలు లేదా సరఫరాదారులు ప్రదర్శించబడరు.',
                'Only listings approved by Main Admin after documentary verification appear publicly here. Unverified suppliers and unverified prices are never displayed.'
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={fetchApprovedListings}
              className="min-h-[44px] px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingListings ? 'animate-spin' : ''}`} />
              <span>{t('రిఫ్రెష్', 'Refresh')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigateModule('registrations', ctaCat)}
              className="min-h-[44px] px-4 py-2 bg-[#065f46] hover:bg-[#047857] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{t('ఇప్పుడు నమోదు చేసుకోండి', 'Apply to Register')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {matching.length === 0 ? (
          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-5 space-y-2">
            <h4 className="text-sm font-bold text-slate-900">{t(emptyTitleTe, emptyTitleEn)}</h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              {t(
                'ప్రస్తుతం ఈ విభాగంలో ప్రచురించబడిన ఆమోదిత జాబితాలు లేవు. నకిలీ లేదా ధృవీకరించని సరఫరాదారులు మరియు ఉత్పత్తి ధరలను మేము ప్రదర్శించము. ఆసక్తి గల భాగస్వాములు నమోదు ఫారమ్ ద్వారా దరఖాస్తు చేసుకోవచ్చు.',
                'No approved public listings have been published in this category yet. We strictly do not publish unverified international suppliers or unverified prices. Eligible applicants may submit their credentials for Main Admin review.'
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matching.map((entry) => (
              <div
                key={entry.applicationId}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-emerald-800 font-bold">
                  <span>{entry.applicationId}</span>
                  <span>{categoryLabel(entry.category)}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">{entry.organizationName}</h4>
                <p className="text-xs text-slate-600">
                  {entry.state && entry.state !== '-' ? `${entry.state}, ` : ''}
                  {entry.country}
                </p>
                <p className="text-xs text-slate-800">
                  <strong>{t('ఉత్పత్తులు / సేవలు:', 'Scope:')}</strong> {entry.productsScope}
                </p>
                {entry.publicSummary && (
                  <p className="text-xs text-slate-600 leading-relaxed">{entry.publicSummary}</p>
                )}
                <p className="text-[11px] text-slate-500 pt-1">
                  {t(
                    'వాణిజ్య వివరాల కోసం ప్రధాన కార్యాలయ సమన్వయ డెస్క్ ద్వారా సంప్రదించండి.',
                    'Trade enquiries are coordinated exclusively through the Head Office Contact Desk.'
                  )}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#022c22] text-slate-100 flex flex-col font-sans">
      {/* Top Bar: Back to KOTA GROUP INDIA + Bilingual Toggle */}
      <div className="bg-[#011c16] border-b border-emerald-800/80 px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 py-1.5 inline-flex items-center gap-2 text-amber-300 hover:text-white text-xs font-bold rounded-lg hover:bg-emerald-950 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('కోట గ్రూప్ ఇండియా ప్రధాన వెబ్‌సైట్‌కు తిరిగి వెళ్ళండి', 'Back to KOTA GROUP INDIA Main Website')}</span>
        </button>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex rounded-xl bg-emerald-950 border border-emerald-700 p-1"
          >
            <button
              type="button"
              onClick={() => setLang('te')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition cursor-pointer ${
                lang === 'te' ? 'bg-[#fbbf24] text-[#022c22]' : 'text-emerald-200 hover:text-white'
              }`}
            >
              తెలుగు
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition cursor-pointer ${
                lang === 'en' ? 'bg-[#fbbf24] text-[#022c22]' : 'text-emerald-200 hover:text-white'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Corporate Header */}
      <header className="sticky top-0 z-40 bg-[#fefce8] text-slate-900 border-b border-amber-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-slate-100 border border-amber-400 shrink-0">
                <img
                  src={PARTNER_PHOTO}
                  alt="Y. Kiranmayi — Managing Partner"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-lg font-black tracking-tight text-[#022c22] truncate">
                  KOTA IMPORT &amp; EXPORT COMPANY
                </h1>
                <p className="text-[11px] sm:text-xs font-semibold text-emerald-900 truncate">
                  {t(
                    'మేనేజింగ్ పార్టనర్: వై. కిరణ్మయి · కోట గ్రూప్ ఇండియా స్వతంత్ర వ్యాపార సర్కిల్',
                    'Managing Partner: Y. Kiranmayi · Independent Circle inside KOTA GROUP INDIA'
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigateModule('registrations')}
                className="hidden sm:inline-flex min-h-[44px] px-4 py-2 bg-[#065f46] hover:bg-[#047857] text-white text-xs font-bold rounded-xl items-center gap-1.5 cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4 text-[#fbbf24]" />
                <span>{t('నమోదు & స్థితి', 'Register & Track')}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle module navigation"
                className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-amber-100 text-[#022c22] border border-amber-300 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Desktop Module Strip (All 12 Business Modules + Registrations) */}
          <nav
            aria-label="Kota Import & Export Company Modules"
            className="hidden lg:flex items-center gap-1 overflow-x-auto pb-2.5 text-xs font-semibold"
          >
            {NAV_MODULES.map((m) => {
              const active = activeModule === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => navigateModule(m.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#022c22] text-[#fbbf24] font-bold'
                      : 'text-slate-700 hover:bg-amber-100 hover:text-[#022c22]'
                  }`}
                >
                  {lang === 'te' ? m.te : m.en}
                </button>
              );
            })}
          </nav>

          {/* Mobile Horizontal Quick Scroll + Collapsible Full Module Drawer */}
          <div className="lg:hidden pb-2.5 flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
            {NAV_MODULES.map((m) => {
              const active = activeModule === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => navigateModule(m.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#022c22] text-[#fbbf24] font-bold'
                      : 'bg-amber-100/70 text-slate-800'
                  }`}
                >
                  {lang === 'te' ? m.te : m.en}
                </button>
              );
            })}
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-amber-200 px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {NAV_MODULES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => navigateModule(m.id)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-bold cursor-pointer ${
                  activeModule === m.id
                    ? 'bg-[#022c22] text-[#fbbf24]'
                    : 'bg-slate-50 text-slate-800 hover:bg-amber-50'
                }`}
              >
                {lang === 'te' ? `${m.te} — ${m.en}` : m.en}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* MODULE 1: HOME */}
        {activeModule === 'home' && (
          <div className="space-y-6">
            {/* Hero Profile & Company Introduction */}
            <section className="bg-[#064e3b] border border-[#fbbf24]/40 rounded-2xl p-5 sm:p-8 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6 items-center">
              <div className="mx-auto md:mx-0 w-48 sm:w-52 bg-slate-100 rounded-2xl overflow-hidden border-2 border-[#fbbf24]/60 p-1.5">
                <img
                  src={PARTNER_PHOTO}
                  alt="Y. Kiranmayi — Managing Partner, KOTA IMPORT & EXPORT COMPANY"
                  className="w-full h-60 object-contain rounded-xl bg-white"
                />
                <div className="pt-2 pb-1 text-center text-[#022c22]">
                  <p className="text-sm font-black">Y. Kiranmayi</p>
                  <p className="text-[11px] font-bold text-emerald-900">
                    {t('మేనేజింగ్ పార్టనర్', 'Managing Partner')}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
                    KOTA GROUP INDIA · {t('స్వతంత్ర వ్యాపార సర్కిల్', 'Independent Business Circle')}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-black text-white mt-1 leading-tight">
                    KOTA IMPORT &amp; EXPORT COMPANY
                  </h2>
                </div>

                {/* Founder Statement Summary in Telugu (always visible prominently) */}
                <div className="bg-[#fefce8] text-slate-900 rounded-xl p-4 sm:p-5 space-y-2">
                  <h3 className="text-sm font-black text-[#022c22]">
                    {t(
                      'మేనేజింగ్ పార్టనర్ వై. కిరణ్మయి గారి పరిచయ సందేశం (తెలుగు)',
                      'Managing Partner Y. Kiranmayi — Telugu Introduction'
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-800">
                    కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ (KECT) అందించిన ప్రోత్సాహం మరియు విలువైన మార్గదర్శకత్వంతో నేను దిగుమతి మరియు ఎగుమతి వ్యాపార రంగంలోకి అడుగుపెట్టాను. కంపెనీ నమోదు ప్రక్రియ, న్యాయపరమైన మార్గదర్శకత్వం, ఆర్థిక మార్గదర్శకత్వం మరియు వ్యాపార అభివృద్ధి విషయంలో ట్రస్ట్ అందించిన సహకారంతో, ట్రస్ట్ యొక్క నియమ నిబంధనలకు పూర్తిగా లోబడి పారదర్శకతతో ఈ సంస్థను నిర్వహించాలని నిర్ణయించుకున్నాను.
                  </p>
                  {lang === 'en' && (
                    <p className="text-xs leading-relaxed text-slate-600 pt-2 border-t border-amber-200">
                      With the encouragement and guidance of Kota Education and Charitable Trust (KECT)—including support regarding company registration procedures, legal guidance, financial guidance, and business development—I entered the Import &amp; Export business and resolved to operate transparently in accordance with the Trust&apos;s applicable rules and regulations.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigateModule('founder')}
                    className="min-h-[44px] px-5 py-2.5 bg-[#fbbf24] hover:bg-amber-300 text-[#022c22] text-xs font-black rounded-xl inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>{t('పూర్తి సందేశం చదవండి', "Read Full Founder's Message")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateModule('registrations')}
                    className="min-h-[44px] px-5 py-2.5 bg-[#022c22] hover:bg-emerald-950 text-white border border-[#fbbf24]/50 text-xs font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4 text-[#fbbf24]" />
                    <span>{t('7 విభాగాల్లో నమోదు చేసుకోండి', 'Register Across 7 Categories')}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* 7 Main Objectives Overview */}
            <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-5 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#022c22]">
                    {t('ప్రధాన లక్ష్యాలు (7 విభాగాలు)', 'Main Objectives (7 Core Sections)')}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    {t(
                      'భారతీయ తయారీదారులు, స్వయం ఉపాధి కేంద్రాలు మరియు నిరుద్యోగులకు ఉపాధి అవకాశాల కోసం రూపొందించబడిన 7 ప్రధాన లక్ష్యాలు.',
                      'Seven structured objectives connecting raw material sourcing, domestic small-scale manufacturing, self-employment, and global trade.'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateModule('business_opportunities')}
                  className="text-xs font-bold text-[#065f46] hover:underline inline-flex items-center gap-1 cursor-pointer self-start"
                >
                  <span>{t('వ్యాపార అవకాశాలు చూడండి', 'Explore Business Opportunities')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {OBJECTIVES.map((obj) => (
                  <div
                    key={obj.num}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2"
                  >
                    <span className="text-xs font-black font-mono text-[#065f46]">{obj.num}</span>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {lang === 'te' ? obj.teTitle : obj.enTitle}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {lang === 'te' ? obj.teBody : obj.enBody}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Financial & Trust Support + Compliance Notice */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-[#fefce8] text-slate-900 rounded-2xl border border-amber-300 p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center gap-2 text-[#065f46] font-black text-xs uppercase tracking-wider">
                  <HeartHandshake className="w-4 h-4" />
                  <span>{t('ఆర్థిక మరియు ట్రస్ట్ సహకారం', 'Financial & Trust Support')}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {t(
                    'నికర లాభాల్లో ట్రస్ట్ సహకారానికి అంగీకారం',
                    'Commitment Toward Kota Education and Charitable Trust (KECT)'
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {t(
                    'సంస్థ యొక్క నికర లాభాలలో పరస్పర అంగీకరించిన ఒక భాగాన్ని కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ (KECT) సేవా కార్యక్రమాలకు అందించాలనే ఉద్దేశాన్ని మేనేజింగ్ పార్టనర్ ప్రకటించారు. ఈ సహకారం లిఖితపూర్వక ఒప్పందం మరియు అమలులో ఉన్న చట్టపరమైన నిబంధనలకు లోబడి మాత్రమే అమలు చేయబడుతుంది.',
                    'The Managing Partner has stated her intention to contribute an agreed portion of the company’s net profits to Kota Education and Charitable Trust (KECT). Any such contribution is strictly subject to a formal written agreement and compliance with all applicable legal requirements.'
                  )}
                </p>
              </div>

              <div className="bg-white text-slate-900 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center gap-2 text-[#065f46] font-black text-xs uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t('పారదర్శకత & చట్టపరమైన నిబంధనలు', 'Legal & Verification Standards')}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {t(
                    'ధృవీకరణ తర్వాతే వ్యాపార జాబితాల ప్రచురణ',
                    'Strict Documentary Review Before Listing'
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {t(
                    'ఈ పోర్టల్‌లో ధృవీకరించబడని అంతర్జాతీయ సరఫరాదారులు లేదా అంచనా ధరలు ప్రదర్శించబడవు. అన్ని దరఖాస్తులు మరియు పత్రాలు రహస్యంగా భద్రపరచబడి, ప్రధాన నిర్వాహకుల (Main Admin) ధృవీకరణ పూర్తయిన తర్వాతే ఆమోదిత వ్యాపార జాబితాలు ప్రచురించబడతాయి.',
                    'We do not display unverified international suppliers, unverified prices, or unverified regulatory/government approvals. All applications and documents are stored confidentially on secure backend servers for exclusive Main Admin review.'
                  )}
                </p>
              </div>
            </section>

            {/* Quick Navigation Across Business Modules */}
            <section className="bg-[#064e3b] border border-emerald-700 rounded-2xl p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-black text-white">
                {t('అన్ని వ్యాపార విభాగాలు (12 మాడ్యూల్స్)', 'Explore All Business Modules')}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {NAV_MODULES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => navigateModule(m.id)}
                    className="min-h-[46px] px-3.5 py-2.5 bg-[#022c22] hover:bg-emerald-950 border border-emerald-600/60 hover:border-[#fbbf24] rounded-xl text-left text-xs font-bold text-white flex items-center justify-between gap-2 cursor-pointer transition"
                  >
                    <span className="truncate">{lang === 'te' ? m.te : m.en}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* MODULE 2: ABOUT COMPANY */}
        {activeModule === 'about' && (
          <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#065f46]">
                {t('సంస్థ పరిచయం', 'About Company')}
              </p>
              <h2 className="text-2xl font-black text-slate-900">
                KOTA IMPORT &amp; EXPORT COMPANY
              </h2>
              <p className="text-xs text-slate-600">
                {t(
                  'మేనేజింగ్ పార్టనర్: వై. కిరణ్మయి · కోట గ్రూప్ ఇండియాలోని స్వతంత్ర వ్యాపార సర్కిల్',
                  'Managing Partner: Y. Kiranmayi · Independent Circle inside KOTA GROUP INDIA'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center space-y-3">
                <img
                  src={PARTNER_PHOTO}
                  alt="Y. Kiranmayi"
                  className="w-40 h-48 object-contain mx-auto rounded-xl bg-white border border-slate-200"
                />
                <div>
                  <h3 className="font-black text-sm text-slate-900">Y. Kiranmayi</h3>
                  <p className="text-xs text-slate-600">
                    {t('మేనేజింగ్ పార్టనర్', 'Managing Partner')}
                  </p>
                </div>
              </div>

              <div className="md:col-span-2 space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                  {t(
                    'కోట ఇంపోర్ట్ & ఎక్స్‌పోర్ట్ కంపెనీ (KOTA IMPORT & EXPORT COMPANY) కోట గ్రూప్ ఇండియా పరిధిలో ఒక స్వతంత్ర వ్యాపార సర్కిల్‌గా స్థాపించబడింది. కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ (KECT) అందించిన ప్రోత్సాహం మరియు మార్గదర్శకత్వంతో మేనేజింగ్ పార్టనర్ వై. కిరణ్మయి గారు ఈ సంస్థను నిర్వహిస్తున్నారు.',
                    'KOTA IMPORT & EXPORT COMPANY operates as an independent business circle inside KOTA GROUP INDIA, led by Managing Partner Y. Kiranmayi with guidance and encouragement from Kota Education and Charitable Trust (KECT).'
                  )}
                </p>
                <p>
                  {t(
                    'తక్కువ ధరలకు నాణ్యమైన ముడి సరుకులను దిగుమతి చేసుకోవడం, భారతీయ చిన్న తరహా తయారీదారులు మరియు స్వయం ఉపాధి కేంద్రాల ఉత్పత్తులను అంతర్జాతీయ మార్కెట్లకు చేర్చడం, మరియు నిరుద్యోగులకు ఉపాధి మార్గాలను సృష్టించడం మా ప్రధాన ధ్యేయం.',
                    'Our core mission is facilitating affordable raw material procurement, supporting Indian small-scale manufacturers and self-employment centres, connecting domestic producers with verified buyers, and expanding employment opportunities.'
                  )}
                </p>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-slate-800 space-y-2">
                  <p className="font-bold text-slate-900">
                    {t('చట్టపరమైన మరియు నిబంధనల ప్రకటన', 'Statutory, Common Founder & Independent Governance Notice')}
                  </p>
                  <p>
                    {t(
                      'కోట గ్రూప్ ఇండియా, KECTINDIA ట్రస్ట్ మరియు బిజినెస్ సర్కిల్స్ వ్యవస్థకు శ్రీ కోట నరసింహ మూర్తి గారు కామన్ ఫౌండర్ (Common Founder) గా వ్యవహరిస్తారు. అయితే కామన్ ఫౌండర్ ఉన్నంతమాత్రాన చట్టపరమైన రిజిస్ట్రేషన్లు, యాజమాన్య పత్రాలు లేదా నిర్వహణ ఒకటేనని కాదు. KOTA IMPORT & EXPORT COMPANY మేనేజింగ్ పార్టనర్ వై. కిరణ్మయి గారి స్వతంత్ర నాయకత్వంలో, ప్రత్యేక చట్టపరమైన రిజిస్ట్రేషన్, స్వతంత్ర నిర్వహణ, వాణిజ్య ప్రాజెక్టులు మరియు ప్రత్యేక డేటాబేస్ (kota_import_export_company.db) ద్వారా నిర్వహించబడుతుంది.',
                      'Sri Kota Narasimha Murthy serves as the One Common Founder across KOTA GROUP INDIA (Reg. No. 29/2017), KECTINDIA Trust (Reg. No. 176/2008), and the Business Circle ecosystem. A common Founder does not mean common legal registration, merged ownership records, or identical management: KOTA IMPORT & EXPORT COMPANY retains its independent legal registration, management, Managing Partner leadership (Y. Kiranmayi), commercial trade projects, and isolated database (kota_import_export_company.db).'
                    )}
                  </p>
                  <p>
                    {t(
                      'అన్ని అంతర్జాతీయ మరియు దేశీయ వాణిజ్య కార్యకలాపాలు, భాగస్వామ్య నమోదులు మరియు లాభాల సహకార ప్రణాళికలు భారతదేశ మరియు సంబంధిత దేశాల వర్తించే చట్టాలు, అవసరమైన అనుమతులు, లిఖితపూర్వక ఒప్పందాలు మరియు పత్రాల ధృవీకరణకు లోబడి మాత్రమే నిర్వహించబడతాయి.',
                      'All trade activities, registrations, and proposed charitable profit contributions are subject to applicable Indian and international laws, statutory compliance requirements, formal written agreements, and Main Admin verification. No unverified governmental approvals or certifications are claimed.'
                    )}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* MODULE 3: FOUNDER'S MESSAGE */}
        {activeModule === 'founder' && (
          <section className="bg-[#fefce8] text-slate-900 rounded-2xl border border-amber-300 p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="w-40 sm:w-44 rounded-2xl overflow-hidden bg-white border border-amber-300 p-1.5 shrink-0">
                <img
                  src={PARTNER_PHOTO}
                  alt="Y. Kiranmayi — Managing Partner"
                  className="w-full h-52 object-contain rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#065f46]">
                  {t('వ్యవస్థాపక & మేనేజింగ్ పార్టనర్ సందేశం', "Founder & Managing Partner's Statement")}
                </p>
                <h2 className="text-2xl font-black text-[#022c22]">Y. Kiranmayi</h2>
                <p className="text-xs font-semibold text-slate-600">
                  Managing Partner · KOTA IMPORT &amp; EXPORT COMPANY
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-black text-[#022c22]">
                తెలుగు ప్రకటన — మేనేజింగ్ పార్టనర్ వై. కిరణ్మయి
              </h3>
              <div className="space-y-3 text-sm text-slate-800 leading-relaxed">
                <p>
                  గౌరవనీయ ప్రజలకు, భారతీయ తయారీదారులకు, వ్యాపార భాగస్వాములకు మరియు స్వయం ఉపాధి కేంద్రాలకు నమస్కారం.
                </p>
                <p>
                  కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ (Kota Education and Charitable Trust - KECT) అందించిన ప్రోత్సాహం మరియు విలువైన మార్గదర్శకత్వంతో నేను దిగుమతి మరియు ఎగుమతి (Import &amp; Export) వ్యాపార రంగంలోకి అడుగుపెట్టడం జరిగింది.
                </p>
                <p>
                  కంపెనీ నమోదు ప్రక్రియకు సంబంధించిన వివరాలు, న్యాయపరమైన మార్గదర్శకత్వం (Legal Guidance), ఆర్థిక మార్గదర్శకత్వం (Financial Guidance) మరియు వ్యాపార అభివృద్ధి (Business Development) విషయాలలో ట్రస్ట్ నాకు సంపూర్ణ సహకారం మరియు దిశానిర్దేశం అందించింది.
                </p>
                <p>
                  ట్రస్ట్ యొక్క ఆశయాలకు అనుగుణంగా, ట్రస్ట్ నిర్దేశించిన వర్తించే నియమ నిబంధనలకు లోబడి, అత్యంత బాధ్యతాయుతంగా మరియు పారదర్శకంగా KOTA IMPORT &amp; EXPORT COMPANY ను నిర్వహించాలని నేను దృఢంగా నిర్ణయించుకున్నాను.
                </p>
                <p>
                  చిన్న తరహా భారతీయ తయారీదారులకు అండగా నిలవడం, స్వయం ఉపాధి కేంద్రాలకు సరసమైన ధరలలో ముడి సరుకులు అందించడం, నిరుద్యోగులకు ఉపాధి అవకాశాలను కల్పించడం మరియు సంస్థ యొక్క నికర లాభాలలో పరస్పర అంగీకరించిన ఒక భాగాన్ని — లిఖితపూర్వక ఒప్పందం మరియు చట్టపరమైన నిబంధనలకు లోబడి — కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ సేవా కార్యక్రమాలకు అందించడం మా సంకల్పం.
                </p>
              </div>
            </div>

            <div className="bg-white/80 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
              <h3 className="text-sm font-black text-slate-900">
                English Translation Summary — Y. Kiranmayi
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                With the encouragement and guidance of Kota Education and Charitable Trust (KECT), I stepped into the Import &amp; Export business. The Trust guided and supported me on company registration procedures, legal guidance, financial guidance, and business development. In response, I have resolved to operate KOTA IMPORT &amp; EXPORT COMPANY responsibly and transparently in compliance with the Trust&apos;s applicable rules and regulations. It is also my stated intention to contribute an agreed portion of the company&apos;s net profits to Kota Education and Charitable Trust, strictly subject to a formal written agreement and applicable legal requirements.
              </p>
            </div>
          </section>
        )}

        {/* MODULE 4: IMPORT PRODUCTS */}
        {activeModule === 'import_products' && (
          <div className="space-y-6">
            <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#065f46] font-bold text-xs uppercase tracking-wider">
                <Globe2 className="w-4 h-4" />
                <span>{t('దిగుమతి ఉత్పత్తులు', 'Import Products')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {t('అనుకూల అంతర్జాతీయ మార్కెట్ల నుండి దిగుమతి విభాగాలు', 'Import Product Categories & Verification Policy')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t(
                  'చిన్న తరహా పరిశ్రమలు మరియు స్వయం ఉపాధి కేంద్రాలకు అవసరమైన వస్తువులు మరియు పరికరాల దిగుమతి సమన్వయం. ఆమోదిత వ్యాపార కొటేషన్లు మాత్రమే సంబంధిత పత్రాల పరిశీలన తర్వాత అందించబడతాయి.',
                  'Import coordination covers supportive raw inputs, machinery, and essential goods strictly subject to legal compliance. No unverified product prices are quoted publicly.'
                )}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {TRADE_SCOPES.import_products.map((s) => (
                  <div key={s.enTitle} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                    <h3 className="text-sm font-bold text-slate-900">{lang === 'te' ? s.teTitle : s.enTitle}</h3>
                    <p className="text-xs text-slate-600">{lang === 'te' ? s.teNote : s.enNote}</p>
                  </div>
                ))}
              </div>
            </section>
            {renderApprovedListingsPanel(
              ['importers'],
              'ఆమోదించబడిన దిగుమతి జాబితాలు ఇంకా ప్రచురించబడలేదు',
              'No Main Admin-approved Import Product listings published yet',
              'importers'
            )}
          </div>
        )}

        {/* MODULE 5: EXPORT PRODUCTS */}
        {activeModule === 'export_products' && (
          <div className="space-y-6">
            <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#065f46] font-bold text-xs uppercase tracking-wider">
                <Package className="w-4 h-4" />
                <span>{t('ఎగుమతి ఉత్పత్తులు', 'Export Products')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {t('భారతీయ తయారీ ఉత్పత్తుల ఎగుమతి విభాగాలు', 'Indian Export Categories')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t(
                  'భారతదేశంలో తయారైన ఉత్పత్తులను ప్రధాన నిర్వాహకుల ఆమోదం మరియు వర్తించే ఎగుమతి నిబంధనల ప్రకారం అంతర్జాతీయ మార్కెట్లకు అనుసంధానించే విభాగం.',
                  'Supporting verified Indian manufactured goods for export inquiries, subject to product verification, regulatory requirements, and Main Admin approval.'
                )}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {TRADE_SCOPES.export_products.map((s) => (
                  <div key={s.enTitle} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                    <h3 className="text-sm font-bold text-slate-900">{lang === 'te' ? s.teTitle : s.enTitle}</h3>
                    <p className="text-xs text-slate-600">{lang === 'te' ? s.teNote : s.enNote}</p>
                  </div>
                ))}
              </div>
            </section>
            {renderApprovedListingsPanel(
              ['exporters'],
              'ఆమోదించబడిన ఎగుమతిదారుల జాబితాలు ఇంకా ప్రచురించబడలేదు',
              'No Main Admin-approved Exporter listings published yet',
              'exporters'
            )}
          </div>
        )}

        {/* MODULE 6: RAW MATERIALS */}
        {activeModule === 'raw_materials' && (
          <div className="space-y-6">
            <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#065f46] font-bold text-xs uppercase tracking-wider">
                <Truck className="w-4 h-4" />
                <span>{t('ముడి సరుకులు', 'Raw Materials')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {t('తక్కువ ధరలకు ముడి సరుకుల సరఫరా విభాగం', 'Raw Materials Sourcing & Supplier Directory')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {TRADE_SCOPES.raw_materials.map((s) => (
                  <div key={s.enTitle} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                    <h3 className="text-sm font-bold text-slate-900">{lang === 'te' ? s.teTitle : s.enTitle}</h3>
                    <p className="text-xs text-slate-600">{lang === 'te' ? s.teNote : s.enNote}</p>
                  </div>
                ))}
              </div>
            </section>
            {renderApprovedListingsPanel(
              ['raw_material_suppliers'],
              'ఆమోదించబడిన ముడి సరుకుల సరఫరాదారులు ఇంకా ప్రచురించబడలేదు',
              'No Main Admin-approved Raw Material Suppliers published yet',
              'raw_material_suppliers'
            )}
          </div>
        )}

        {/* MODULE 7: INDIAN MANUFACTURERS */}
        {activeModule === 'indian_manufacturers' && (
          <div className="space-y-6">
            <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#065f46] font-bold text-xs uppercase tracking-wider">
                <Building2 className="w-4 h-4" />
                <span>{t('భారతీయ తయారీదారులు', 'Indian Manufacturers')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {t('భారతీయ చిన్న తరహా తయారీదారుల నెట్‌వర్క్', 'Indian Small-Scale & Regional Manufacturers')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t(
                  'భారతీయ తయారీదారులకు నాణ్యమైన ముడి సరుకుల సహకారం మరియు అంతర్జాతీయ కొనుగోలుదారులతో ప్రత్యక్ష అనుసంధానం కల్పించడానికి నమోదు చేసుకోండి.',
                  'Connecting small-scale and regional Indian manufacturers with verified raw input suppliers and international buyers upon Main Admin approval.'
                )}
              </p>
            </section>
            {renderApprovedListingsPanel(
              ['manufacturers'],
              'ఆమోదించబడిన భారతీయ తయారీదారులు ఇంకా ప్రచురించబడలేదు',
              'No Main Admin-approved Indian Manufacturers published yet',
              'manufacturers'
            )}
          </div>
        )}

        {/* MODULE 8: INTERNATIONAL SUPPLIERS */}
        {activeModule === 'international_suppliers' && (
          <div className="space-y-6">
            <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#065f46] font-bold text-xs uppercase tracking-wider">
                <Globe2 className="w-4 h-4" />
                <span>{t('అంతర్జాతీయ సరఫరాదారులు', 'International Suppliers')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {t('ధృవీకరించబడిన అంతర్జాతీయ సరఫరాదారులు', 'Verified International Suppliers')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t(
                  'ధృవీకరించబడని అంతర్జాతీయ సరఫరాదారుల పేర్లు లేదా ధరలు ఈ పోర్టల్‌లో ప్రదర్శించబడవు. పూర్తి పత్రాల పరిశీలన తర్వాత ప్రధాన నిర్వాహకులు ఆమోదించిన సరఫరాదారులు మాత్రమే ఇక్కడ కనిపిస్తారు.',
                  'To protect Indian buyers and manufacturers, unverified international suppliers and unverified prices are never listed here. Only international raw material suppliers verified and approved by Main Admin appear below.'
                )}
              </p>
            </section>
            {renderApprovedListingsPanel(
              ['raw_material_suppliers', 'importers'],
              'ఆమోదించబడిన అంతర్జాతీయ సరఫరాదారులు ఇంకా ప్రచురించబడలేదు',
              'No Main Admin-approved International Suppliers published yet',
              'raw_material_suppliers'
            )}
          </div>
        )}

        {/* MODULE 9: BUYERS AND SELLERS */}
        {activeModule === 'buyers_sellers' && (
          <div className="space-y-6">
            <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#065f46] font-bold text-xs uppercase tracking-wider">
                <Users className="w-4 h-4" />
                <span>{t('కొనుగోలుదారులు & విక్రేతలు', 'Buyers and Sellers')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {t('ఆమోదిత కొనుగోలుదారులు మరియు విక్రేతల వేదిక', 'Approved Buyers & Sellers Exchange')}
              </h2>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => navigateModule('registrations', 'international_buyers')}
                  className="min-h-[44px] px-4 py-2 bg-[#065f46] text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('అంతర్జాతీయ కొనుగోలుదారు నమోదు', 'Register: International Buyer')}
                </button>
                <button
                  type="button"
                  onClick={() => navigateModule('registrations', 'indian_buyers')}
                  className="min-h-[44px] px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('భారతీయ కొనుగోలుదారు నమోదు', 'Register: Indian Buyer')}
                </button>
              </div>
            </section>
            {renderApprovedListingsPanel(
              ['international_buyers', 'indian_buyers', 'exporters', 'importers'],
              'ఆమోదించబడిన కొనుగోలుదారులు & విక్రేతలు ఇంకా ప్రచురించబడలేదు',
              'No Main Admin-approved Buyers or Sellers published yet',
              'indian_buyers'
            )}
          </div>
        )}

        {/* MODULE 10: BUSINESS OPPORTUNITIES */}
        {activeModule === 'business_opportunities' && (
          <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#065f46]">
                {t('వ్యాపార అవకాశాలు', 'Business Opportunities')}
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {t('7 ప్రధాన వ్యాపార లక్ష్యాలు & భాగస్వామ్య మార్గాలు', 'All 7 Objectives & Partnership Pathways')}
              </h2>
            </div>

            <div className="space-y-4">
              {OBJECTIVES.map((obj) => (
                <div
                  key={obj.num}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#022c22] text-[#fbbf24] font-black text-sm flex items-center justify-center shrink-0">
                    {obj.num}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {lang === 'te' ? obj.teTitle : obj.enTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {lang === 'te' ? obj.teBody : obj.enBody}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigateModule('registrations')}
                className="min-h-[44px] px-5 py-2.5 bg-[#065f46] hover:bg-[#047857] text-white text-xs font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{t('వ్యాపార నమోదు ఫారమ్ తెరవండి', 'Proceed to Registration Categories')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        )}

        {/* MODULE 11: SELF EMPLOYMENT */}
        {activeModule === 'self_employment' && (
          <div className="space-y-6">
            <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-[#065f46] font-bold text-xs uppercase tracking-wider">
                <Users className="w-4 h-4" />
                <span>{t('స్వయం ఉపాధి', 'Self Employment')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {t(
                  'స్వయం ఉపాధి కేంద్రాలు మరియు నిరుద్యోగులకు ఉపాధి అవకాశాలు',
                  'Self-Employment Centres & Livelihood Support'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {t(
                  'ట్రస్ట్ ఆధ్వర్యంలోని మరియు ఇతర స్వయం ఉపాధి కేంద్రాలకు ముడి సరుకుల సహకారం అందించడం, వారు తయారు చేసిన వస్తువులను మార్కెట్లతో అనుసంధానించడం మరియు నిరుద్యోగ యువతకు జీవనోపాధి మార్గాలు కల్పించడం ఈ విభాగం యొక్క ప్రధాన ఉద్దేశం.',
                  'We coordinate raw material access, packaging guidance, and market linkages for self-employment centres and aspiring self-employment partners so unemployed individuals can build sustainable livelihoods.'
                )}
              </p>
              <button
                type="button"
                onClick={() => navigateModule('registrations', 'self_employment_partners')}
                className="min-h-[44px] px-5 py-2.5 bg-[#065f46] hover:bg-[#047857] text-white text-xs font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{t('స్వయం ఉపాధి భాగస్వామిగా నమోదు చేసుకోండి', 'Apply as Self-Employment Partner')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </section>
            {renderApprovedListingsPanel(
              ['self_employment_partners'],
              'ఆమోదించబడిన స్వయం ఉపాధి భాగస్వాములు ఇంకా ప్రచురించబడలేదు',
              'No Main Admin-approved Self-Employment Partners published yet',
              'self_employment_partners'
            )}
          </div>
        )}

        {/* MODULE 12: CONTACT US */}
        {activeModule === 'contact' && (
          <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#065f46]">
                {t('సంప్రదించండి', 'Contact Us')}
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                KOTA IMPORT &amp; EXPORT COMPANY — {t('సమన్వయ డెస్క్', 'Coordination Desk')}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-2.5 text-sm">
                <h3 className="font-bold text-slate-900">
                  {t('మేనేజింగ్ పార్టనర్ & ప్రధాన కార్యాలయ సమన్వయం', 'Managing Partner & Head Office Desk')}
                </h3>
                <p className="text-xs text-slate-700">
                  <strong>{t('మేనేజింగ్ పార్టనర్:', 'Managing Partner:')}</strong> Y. Kiranmayi
                </p>
                <p className="text-xs text-slate-700">
                  <strong>{t('అధికారిక వాట్సాప్ నంబర్:', 'Official WhatsApp Contact:')}</strong>{' '}
                  {OFFICIAL_WHATSAPP_DISPLAY}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {t(
                    'గమనిక: సంస్థ పేరుతో ఎవరికైనా నేరుగా నగదు చెల్లించవద్దు. అన్ని దరఖాస్తులు మరియు పత్రాలు అధికారిక పోర్టల్ ద్వారా మాత్రమే సమర్పించాలి.',
                    'Notice: Never pay cash to unauthorized intermediaries claiming to represent this company. Submit all registrations and documents only through this official portal.'
                  )}
                </p>
              </div>

              <div className="rounded-xl bg-[#fefce8] border border-amber-300 p-5 space-y-3">
                <h3 className="font-bold text-sm text-slate-900">
                  {t('అధికారిక వాట్సాప్ ద్వారా సంప్రదించండి', 'Direct Official WhatsApp Chat')}
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {t(
                    'వ్యాపార విచారణలు లేదా దరఖాస్తు సహాయం కోసం కోట గ్రూప్ అధికారిక వాట్సాప్ నంబర్ ద్వారా ప్రధాన కార్యాలయాన్ని సంప్రదించండి.',
                    'Reach the official Kota Group coordination desk on WhatsApp for verified enquiries or application support.'
                  )}
                </p>
                <a
                  href={buildOfficialWhatsAppChatUrl(
                    'Hello Kota Group India, I have an enquiry regarding KOTA IMPORT & EXPORT COMPANY (Managing Partner: Y. Kiranmayi).'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('WhatsApp లో చాట్ చేయండి', 'Chat on Official WhatsApp')}</span>
                </a>
              </div>
            </div>
          </section>
        )}

        {/* REGISTRATIONS (7 SEPARATE CATEGORIES) + DOCUMENT UPLOAD + STATUS TRACKER */}
        {activeModule === 'registrations' && (
          <div className="space-y-6">
            {/* Public Application Status Tracker */}
            <section className="bg-[#fefce8] text-slate-900 rounded-2xl border border-amber-300 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#022c22]">
                    {t('దరఖాస్తు స్థితిని తనిఖీ చేయండి (Application Tracker)', 'Public Application Status Tracker')}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {t(
                      'గోప్యత కోసం ఇక్కడ దరఖాస్తు స్థితి (Pending / Approved / Rejected) మాత్రమే చూపబడుతుంది. వ్యక్తిగత వివరాలు మరియు పత్రాలు ప్రధాన నిర్వాహకులకు మాత్రమే కనిపిస్తాయి.',
                      'For confidentiality, only Application ID, category, and review status (Pending / Approved / Rejected) are shown publicly. Confidential records and documents remain restricted to Main Admin.'
                    )}
                  </p>
                </div>
              </div>

              <form onSubmit={handleTrackStatus} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={trackQuery}
                    onChange={(e) => setTrackQuery(e.target.value)}
                    placeholder={t(
                      'మీ Application ID నమోదు చేయండి (ఉదా: KIE-IMP-2026-...)',
                      'Enter Application ID (e.g., KIE-IMP-2026-...)'
                    )}
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-white border border-amber-300 rounded-xl text-xs font-mono text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackBusy}
                  className="min-h-[44px] px-5 py-2 bg-[#022c22] hover:bg-emerald-950 text-[#fbbf24] text-xs font-bold rounded-xl cursor-pointer disabled:opacity-60"
                >
                  {trackBusy ? t('వెతుకుతోంది...', 'Checking...') : t('స్థితిని చూడండి', 'Track Status')}
                </button>
              </form>

              {trackError && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                  {trackError}
                </p>
              )}

              {trackResult && (
                <div className="rounded-xl bg-white border border-emerald-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Application ID</span>
                    <strong className="font-mono text-slate-900">{trackResult.applicationId}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">{t('విభాగం', 'Category')}</span>
                    <strong className="text-slate-900">{categoryLabel(trackResult.category)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">{t('స్థితి', 'Status')}</span>
                    <strong
                      className={
                        trackResult.status === 'Approved'
                          ? 'text-emerald-700'
                          : trackResult.status === 'Rejected'
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }
                    >
                      {trackResult.status}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">{t('సమర్పించిన తేదీ', 'Submitted')}</span>
                    <strong className="text-slate-800">
                      {new Date(trackResult.submittedAt).toLocaleDateString()}
                    </strong>
                  </div>
                </div>
              )}
            </section>

            {/* 7 Separate Category Selector + Registration Form */}
            <section className="bg-white text-slate-900 rounded-2xl border border-emerald-200 p-5 sm:p-7 space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-black text-[#022c22]">
                  {t(
                    'వ్యాపార భాగస్వామ్య నమోదు (7 ప్రత్యేక విభాగాలు)',
                    'Business Registration System (7 Separate Categories)'
                  )}
                </h2>
                <p className="text-xs text-slate-600">
                  {t(
                    'మీ విభాగాన్ని ఎంచుకుని, పత్రాలతో దరఖాస్తు సమర్పించండి. ప్రతి దరఖాస్తుకు ప్రత్యేక Application ID కేటాయించబడుతుంది.',
                    'Choose your registration category below. Every submission receives a unique Application ID and is stored securely for Main Admin review.'
                  )}
                </p>
              </div>

              {/* 7 Category Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {REGISTRATION_CATEGORIES.map((cat) => {
                  const selected = regCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setRegCategory(cat.id);
                        setSubmittedReceipt(null);
                      }}
                      className={`min-h-[60px] p-3.5 rounded-xl border text-left transition cursor-pointer ${
                        selected
                          ? 'bg-[#022c22] text-white border-[#022c22]'
                          : 'bg-slate-50 hover:bg-emerald-50 text-slate-900 border-slate-200'
                      }`}
                    >
                      <span className={`block text-xs font-black ${selected ? 'text-[#fbbf24]' : 'text-[#065f46]'}`}>
                        {lang === 'te' ? cat.te : cat.en}
                      </span>
                      <span className={`block text-[11px] mt-0.5 ${selected ? 'text-emerald-100' : 'text-slate-600'}`}>
                        {lang === 'te' ? cat.en : cat.enDesc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {submittedReceipt ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-6 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 font-black text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>
                      {t(
                        'మీ దరఖాస్తు సురక్షితంగా నమోదు చేయబడింది!',
                        'Application Submitted Securely!'
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">
                    {t('మీ ప్రత్యేక దరఖాస్తు ఐడి:', 'Your Unique Application ID:')}{' '}
                    <strong className="font-mono text-sm text-[#022c22]">
                      {submittedReceipt.applicationId}
                    </strong>
                  </p>
                  <p className="text-xs text-slate-600">
                    {t('విభాగం:', 'Category:')} <strong>{categoryLabel(submittedReceipt.category)}</strong> ·{' '}
                    {t('ప్రస్తుత స్థితి:', 'Current Status:')} <strong>{submittedReceipt.status}</strong> ·{' '}
                    {t('జతచేసిన పత్రాలు:', 'Uploaded Documents:')} <strong>{submittedReceipt.documentsCount}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedReceipt(null)}
                    className="min-h-[44px] px-4 py-2 bg-[#022c22] text-[#fbbf24] text-xs font-bold rounded-xl cursor-pointer"
                  >
                    {t('మరో దరఖాస్తు సమర్పించండి', 'Submit Another Registration')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitRegistration} className="space-y-4">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700">
                    <strong>{t('ఎంచుకున్న విభాగం:', 'Selected Category:')}</strong>{' '}
                    {categoryLabel(regCategory)}
                  </div>

                  {submitError && (
                    <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs font-semibold text-red-700">
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <label className="space-y-1.5 block">
                      <span className="font-bold text-slate-800">
                        {t('దరఖాస్తుదారుని / ప్రతినిధి పూర్తి పేరు *', 'Applicant / Representative Full Name *')}
                      </span>
                      <input
                        type="text"
                        required
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </label>

                    <label className="space-y-1.5 block">
                      <span className="font-bold text-slate-800">
                        {t('సంస్థ / వ్యాపార / కేంద్రం పేరు *', 'Company / Enterprise / Partner Name *')}
                      </span>
                      <input
                        type="text"
                        required
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </label>

                    <label className="space-y-1.5 block">
                      <span className="font-bold text-slate-800">
                        {t('దేశం *', 'Country *')}
                      </span>
                      <input
                        type="text"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </label>

                    {country.trim().toLowerCase() === 'india' ? (
                      <label className="space-y-1.5 block">
                        <span className="font-bold text-slate-800">
                          {t('రాష్ట్రం / కేంద్రపాలిత ప్రాంతం *', 'State / UT *')}
                        </span>
                        <select
                          value={stateName}
                          onChange={(e) => {
                            setStateName(e.target.value);
                            setDistrictName('');
                          }}
                          className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                        >
                          {allStatesData.map((s) => (
                            <option key={s.code} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <label className="space-y-1.5 block">
                        <span className="font-bold text-slate-800">
                          {t('ప్రాంతం / ప్రావిన్స్', 'Region / Province')}
                        </span>
                        <input
                          type="text"
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                        />
                      </label>
                    )}

                    {country.trim().toLowerCase() === 'india' ? (
                      <label className="space-y-1.5 block">
                        <span className="font-bold text-slate-800">
                          {t('జిల్లా *', 'District *')}
                        </span>
                        {districtOptions.length > 0 ? (
                          <select
                            required
                            value={districtName}
                            onChange={(e) => setDistrictName(e.target.value)}
                            className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                          >
                            <option value="">{t('జిల్లా ఎంచుకోండి', 'Select District')}</option>
                            {districtOptions.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            required
                            value={districtName}
                            onChange={(e) => setDistrictName(e.target.value)}
                            className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                          />
                        )}
                      </label>
                    ) : (
                      <label className="space-y-1.5 block">
                        <span className="font-bold text-slate-800">{t('నగరం', 'City')}</span>
                        <input
                          type="text"
                          value={districtName}
                          onChange={(e) => setDistrictName(e.target.value)}
                          className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                        />
                      </label>
                    )}

                    <label className="space-y-1.5 block">
                      <span className="font-bold text-slate-800">
                        {t('మండలం / బ్లాక్ / తాలూకా', 'Mandal / Block / Taluka')}
                      </span>
                      <input
                        type="text"
                        value={mandalName}
                        onChange={(e) => setMandalName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </label>

                    <label className="space-y-1.5 block">
                      <span className="font-bold text-slate-800">
                        {t('గ్రామం / పట్టణం', 'Village / Town')}
                      </span>
                      <input
                        type="text"
                        value={villageName}
                        onChange={(e) => setVillageName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </label>

                    <label className="space-y-1.5 block">
                      <span className="font-bold text-slate-800">
                        {t('మొబైల్ నంబర్ *', 'Contact Phone / Mobile *')}
                      </span>
                      <input
                        type="tel"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </label>

                    <label className="space-y-1.5 block">
                      <span className="font-bold text-slate-800">
                        {t('వాట్సాప్ నంబర్', 'WhatsApp Number')}
                      </span>
                      <input
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </label>

                    <label className="space-y-1.5 block">
                      <span className="font-bold text-slate-800">
                        {t('ఈమెయిల్ చిరునామా *', 'Email Address *')}
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </label>
                  </div>

                  <label className="space-y-1.5 block text-xs">
                    <span className="font-bold text-slate-800">
                      {t(
                        'ఉత్పత్తులు / ముడి సరుకులు / వ్యాపార వివరాలు *',
                        'Products / Raw Materials / Business Scope *'
                      )}
                    </span>
                    <input
                      type="text"
                      required
                      value={productsScope}
                      onChange={(e) => setProductsScope(e.target.value)}
                      placeholder={t(
                        'ఉదా: వస్త్ర ముడి సరుకులు, వ్యవసాయ ఉత్పత్తులు, హస్తకళలు...',
                        'e.g., Textile inputs, handicrafts, agro commodities...'
                      )}
                      className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
                    />
                  </label>

                  <label className="space-y-1.5 block text-xs">
                    <span className="font-bold text-slate-800">
                      {t('సామర్థ్యం / అదనపు వివరాలు', 'Production Capacity / Additional Details')}
                    </span>
                    <textarea
                      rows={3}
                      value={capacityOrNotes}
                      onChange={(e) => setCapacityOrNotes(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white"
                    />
                  </label>

                  {/* Document Upload Block */}
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-3 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-900">
                          {t(
                            'సహాయక పత్రాల అప్‌లోడ్ (రహస్యంగా భద్రపరచబడతాయి)',
                            'Supporting Documents Upload (Stored Confidentially)'
                          )}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          {t(
                            'PDF, JPG, PNG, WEBP (గరిష్టంగా 3 ఫైళ్ళు, ఒక్కొక్కటి గరిష్టంగా 4 MB). ప్రధాన నిర్వాహకులు మాత్రమే వీటిని చూడగలరు.',
                            'PDF, JPG, PNG, WEBP (max 3 files, 4 MB each). Accessible strictly to Main Admin only.'
                          )}
                        </p>
                      </div>
                      <label className="min-h-[44px] px-4 py-2 bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 rounded-xl font-bold inline-flex items-center gap-2 cursor-pointer shrink-0">
                        <Upload className="w-4 h-4 text-[#065f46]" />
                        <span>{t('పత్రం ఎంచుకోండి', 'Attach Document')}</span>
                        <input
                          type="file"
                          accept=".pdf,image/jpeg,image/png,image/webp"
                          onChange={handleFileAttach}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {uploadedDocs.length > 0 && (
                      <div className="space-y-2">
                        {uploadedDocs.map((doc, idx) => (
                          <div
                            key={`${doc.fileName}-${idx}`}
                            className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2"
                          >
                            <span className="truncate font-mono text-[11px] text-slate-800">
                              {doc.fileName} ({Math.max(1, Math.round(doc.sizeBytes / 1024))} KB)
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setUploadedDocs((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-red-700 font-bold text-[11px] cursor-pointer"
                            >
                              {t('తొలగించు', 'Remove')}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={declarationsAccepted}
                      onChange={(e) => setDeclarationsAccepted(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-slate-300"
                    />
                    <span>
                      {t(
                        'నేను అందించిన వివరాలు మరియు పత్రాలు వాస్తవమైనవని ధృవీకరిస్తున్నాను. ప్రధాన నిర్వాహకుల ఆమోదం మరియు చట్టపరమైన నిబంధనలకు లోబడి మాత్రమే నా జాబితా ప్రచురించబడుతుందని అంగీకరిస్తున్నాను.',
                        'I confirm that all submitted details and documents are accurate, and understand that listing publication requires Main Admin verification, approval, and compliance with applicable legal requirements.'
                      )}
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitBusy}
                    className="min-h-[46px] px-6 py-2.5 bg-[#065f46] hover:bg-[#047857] text-white text-xs font-black rounded-xl cursor-pointer disabled:opacity-60"
                  >
                    {submitBusy
                      ? t('సమర్పిస్తోంది...', 'Submitting Securely...')
                      : t('దరఖాస్తు సమర్పించండి & Application ID పొందండి', 'Submit Application & Generate ID')}
                  </button>
                </form>
              )}
            </section>
          </div>
        )}

        {/* GALLERY & DOCUMENTS MODULE */}
        {activeModule === 'gallery' && (
          <div className="bg-[#f8fafc] min-h-[65vh]">
            <CircleIndependentGallery
              circleId="kota_import_export_company"
              circleName="KOTA IMPORT & EXPORT COMPANY"
              lang={lang}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#011c16] border-t border-emerald-900 py-6 px-4 sm:px-6 text-xs text-emerald-200/80">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <p className="font-bold text-white">KOTA IMPORT &amp; EXPORT COMPANY</p>
            <p className="text-[11px] mt-0.5">
              {t(
                'మేనేజింగ్ పార్టనర్: వై. కిరణ్మయి · కామన్ ఫౌండర్ ఎకోసిస్టమ్: శ్రీ కోట నరసింహ మూర్తి · స్వతంత్ర రిజిస్ట్రేషన్, నిర్వహణ & డేటాబేస్ (kota_import_export_company.db)',
                'Managing Partner: Y. Kiranmayi · Common Founder Ecosystem: Sri Kota Narasimha Murthy · Independent Registration, Management & Isolated Database (kota_import_export_company.db)'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-4 py-2 bg-emerald-950 hover:bg-emerald-900 text-[#fbbf24] font-bold rounded-xl border border-emerald-800 cursor-pointer"
          >
            {t('కోట గ్రూప్ ఇండియాకు తిరిగి వెళ్ళండి', 'Back to KOTA GROUP INDIA')}
          </button>
        </div>
      </footer>
    </div>
  );
};
