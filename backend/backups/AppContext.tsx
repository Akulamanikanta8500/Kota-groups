import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  CompanyTile,
  SubCompanyConfig,
  PartnerApplication,
  ApprovedPartner,
  PartnerAgreement,
  LandApplication,
  LandMisconductReport,
  LandProposalType,
  MiniStoreApplication,
  MiniStoreAppStatus,
  ManpowerApplication,
  ManpowerVacancy,
  ManpowerAppStatus,
  MfgProductCategory,
  MfgProduct,
  MfgTeamMember,
  MfgLocationCenter,
  MfgApplication,
  MfgRegistrationCategory,
  MfgRegistrationStatus,
  MfgEnquiry,
  MfgMDProfile,
  FashionApplication,
  FashionApplicationStatus,
  FashionAdminRole,
  FashionBeneficiaryUnit,
  FashionAnnouncement,
  SionaPharmacyApplication,
  SionaPharmacyStatus,
  SionaPharmacyOutlet,
  SionaPharmacyAnnouncement,
  LeatherFootwearApplication,
  LeatherFootwearStatus,
  LeatherBusinessUnit,
  GemsJewelleryApplication,
  GemsJewelleryStatus,
  GemsInvestor,
  GemsOutlet,
  FoodCourtApplication,
  FoodCourtStatus,
  FoodCourtTrainingRecord,
  FoodCourtOutlet,
  BrickIndustryApplication,
  BrickIndustryStatus,
  BrickInvestmentRecord,
  BrickManufacturingUnit,
  TransportCustomerCategory,
  TransportServiceOption,
  TransportBookingStatus,
  TransportRequirementBooking,
  TravelVehicleOwner,
  RegisteredTravelAgency,
  VGSApplicationStatus,
  VGSSchoolStaffPosition,
  VGSTeacherApplication,
  VGSStaffApplication,
  VGSSchoolProposal,
  IndianStateData,
  SelectedGeography
} from '../types';
import { INDIAN_STATES } from '../data/indianStates';
import {
  INITIAL_TILES,
  SUB_COMPANIES_DATA,
  INITIAL_APPROVED_PARTNERS,
  INITIAL_APPLICATIONS,
  INITIAL_AGREEMENTS,
  DEFAULT_AGREEMENT_TEMPLATES,
  KOTA_GROUP_DIRECT_LINK,
  INITIAL_LAND_APPLICATIONS,
  INITIAL_LAND_MISCONDUCT_REPORTS,
  INITIAL_MINI_STORE_APPLICATIONS,
  INITIAL_MANPOWER_APPLICATIONS,
  INITIAL_MANPOWER_VACANCIES
} from '../data/initialData';
import {
  INITIAL_MFG_CATEGORIES,
  INITIAL_MFG_PRODUCTS,
  INITIAL_MFG_MD_PROFILE,
  INITIAL_MFG_TEAM,
  INITIAL_MFG_LOCATIONS,
  INITIAL_MFG_APPLICATIONS,
  INITIAL_MFG_ENQUIRIES
} from '../data/mfgInitialData';
import {
  INITIAL_FASHION_APPLICATIONS,
  INITIAL_FASHION_BENEFICIARIES,
  INITIAL_FASHION_ANNOUNCEMENTS
} from '../data/fashionInitialData';
import {
  INITIAL_SIONA_APPLICATIONS,
  INITIAL_SIONA_OUTLETS,
  INITIAL_SIONA_ANNOUNCEMENTS
} from '../data/sionaInitialData';
import {
  INITIAL_LEATHER_APPLICATIONS,
  INITIAL_LEATHER_UNITS
} from '../data/leatherInitialData';
import {
  INITIAL_GEMS_APPLICATIONS,
  INITIAL_GEMS_INVESTORS,
  INITIAL_GEMS_OUTLETS
} from '../data/gemsInitialData';
import {
  INITIAL_FOOD_COURT_APPLICATIONS,
  INITIAL_FOOD_COURT_TRAININGS,
  INITIAL_FOOD_COURT_OUTLETS
} from '../data/foodCourtInitialData';
import {
  INITIAL_BRICK_APPLICATIONS,
  INITIAL_BRICK_INVESTMENTS,
  INITIAL_BRICK_UNITS
} from '../data/brickInitialData';
import {
  INITIAL_TRANSPORT_BOOKINGS,
  INITIAL_TRAVEL_VEHICLE_OWNERS,
  INITIAL_REGISTERED_TRAVEL_AGENCIES
} from '../data/travelInitialData';
import {
  INITIAL_VGS_TEACHER_APPLICATIONS,
  INITIAL_VGS_STAFF_APPLICATIONS,
  INITIAL_VGS_SCHOOL_PROPOSALS
} from '../data/victoriaSchoolInitialData';

interface AppContextType {
  // Tile launcher state
  tiles: CompanyTile[];
  bannerImage: string;
  bannerLink: string;
  bannerActive: boolean;
  updateTile: (tileId: string, updates: Partial<CompanyTile>) => void;
  updateBanner: (updates: { image?: string; link?: string; active?: boolean }) => void;
  resetToDefaults: () => void;

  // Active view / portal navigation
  activePortalId: string | null;
  openPortal: (companyId: string) => void;
  closePortal: () => void;

  // Land Navigation & Proposal shortcut
  openLandPortal: (proposalType?: LandProposalType) => void;
  selectedLandProposalType: LandProposalType | null;
  setSelectedLandProposalType: (t: LandProposalType | null) => void;

  // Admin authentication
  isAdminLoggedIn: boolean;
  loginAdmin: (pin: string) => boolean;
  logoutAdmin: () => void;

  // Partner registrations & approval workflow
  applications: PartnerApplication[];
  approvedPartners: ApprovedPartner[];
  agreements: PartnerAgreement[];
  agreementTemplates: Record<string, string>;
  submitApplication: (appData: Omit<PartnerApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>) => string;
  approveApplication: (appId: string, customPartnerId?: string) => { partnerId: string; agreementId: string };
  rejectApplication: (appId: string, reason?: string) => void;
  setApplicationPending: (appId: string) => void;
  updateAgreementStatus: (agreementId: string, status: PartnerAgreement['status']) => void;
  updateAgreementTemplate: (category: string, content: string) => void;

  // Land For Sale & Joint Venture Applications
  landApplications: LandApplication[];
  landMisconductReports: LandMisconductReport[];
  submitLandApplication: (data: Omit<LandApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>) => string;
  updateLandApplicationStatus: (appId: string, status: LandApplication['status'], inspectionNotes?: string) => void;
  submitLandMisconductReport: (data: Omit<LandMisconductReport, 'id' | 'refNo' | 'status' | 'submittedAt'>) => string;
  updateMisconductReportStatus: (repId: string, status: LandMisconductReport['status'], actionTaken?: string) => void;

  // Mini Departmental Store (Arian Trade Agency)
  miniStoreApplications: MiniStoreApplication[];
  submitMiniStoreApplication: (data: Omit<MiniStoreApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>) => string;
  updateMiniStoreAppStatus: (appId: string, status: MiniStoreAppStatus, adminNotes?: string) => void;
  deleteMiniStoreApplication: (appId: string) => void;
  selectedRegistrationCategory: string | null;
  setSelectedRegistrationCategory: (cat: string | null) => void;
  openMiniStoreRegistration: () => void;
  openMiniStorePortal: () => void;

  // Kota Manpower and Security Services
  manpowerApplications: ManpowerApplication[];
  manpowerVacancies: ManpowerVacancy[];
  selectedManpowerCategory: string | null;
  setSelectedManpowerCategory: (cat: string | null) => void;
  submitManpowerApplication: (data: Omit<ManpowerApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateManpowerAppStatus: (
    appId: string,
    status: ManpowerAppStatus,
    adminNotes?: string,
    interviewDetails?: { date?: string; venue?: string; matchedVacancyId?: string }
  ) => void;
  deleteManpowerApplication: (appId: string) => void;
  addManpowerVacancy: (data: Omit<ManpowerVacancy, 'id' | 'postedDate' | 'isActive'>) => void;
  updateManpowerVacancy: (vacId: string, updates: Partial<ManpowerVacancy>) => void;
  deleteManpowerVacancy: (vacId: string) => void;
  openManpowerPortal: (initialCategory?: string) => void;

  // Kota Manufacturing Units
  mfgCategories: MfgProductCategory[];
  mfgProducts: MfgProduct[];
  mfgMDProfile: MfgMDProfile;
  mfgTeam: MfgTeamMember[];
  mfgLocations: MfgLocationCenter[];
  mfgApplications: MfgApplication[];
  mfgEnquiries: MfgEnquiry[];
  selectedMfgCategory: string | null;
  setSelectedMfgCategory: (cat: string | null) => void;
  selectedMfgRegCategory: MfgRegistrationCategory | null;
  setSelectedMfgRegCategory: (cat: MfgRegistrationCategory | null) => void;
  submitMfgApplication: (data: Omit<MfgApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateMfgAppStatus: (
    appId: string,
    status: MfgRegistrationStatus,
    adminNotes?: string,
    assignedCenter?: string
  ) => void;
  deleteMfgApplication: (appId: string) => void;
  submitMfgEnquiry: (data: Omit<MfgEnquiry, 'id' | 'status' | 'submittedAt'>) => string;
  updateMfgEnquiryStatus: (enqId: string, status: MfgEnquiry['status']) => void;
  deleteMfgEnquiry: (enqId: string) => void;
  updateMfgMDProfile: (updates: Partial<MfgMDProfile>) => void;
  addMfgCategory: (data: Omit<MfgProductCategory, 'id'>) => void;
  updateMfgCategory: (catId: string, updates: Partial<MfgProductCategory>) => void;
  deleteMfgCategory: (catId: string) => void;
  addMfgProduct: (data: Omit<MfgProduct, 'id'>) => void;
  updateMfgProduct: (prodId: string, updates: Partial<MfgProduct>) => void;
  deleteMfgProduct: (prodId: string) => void;
  addMfgTeamMember: (data: Omit<MfgTeamMember, 'id'>) => void;
  updateMfgTeamMember: (memberId: string, updates: Partial<MfgTeamMember>) => void;
  deleteMfgTeamMember: (memberId: string) => void;
  addMfgLocation: (data: Omit<MfgLocationCenter, 'id'>) => void;
  updateMfgLocation: (locId: string, updates: Partial<MfgLocationCenter>) => void;
  deleteMfgLocation: (locId: string) => void;
  openMfgPortal: (tab?: string, categoryId?: string) => void;

  // Kota Fashion Designing - Self-Employment Project
  fashionApplications: FashionApplication[];
  fashionBeneficiaries: FashionBeneficiaryUnit[];
  fashionAnnouncements: FashionAnnouncement[];
  submitFashionApplication: (data: Omit<FashionApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateFashionAppStatus: (
    appId: string,
    status: FashionApplicationStatus,
    adminNotes?: string,
    supportProvided?: string,
    reviewedBy?: string
  ) => void;
  deleteFashionApplication: (appId: string) => void;
  addFashionBeneficiary: (data: Omit<FashionBeneficiaryUnit, 'id' | 'beneficiaryId'>) => string;
  updateFashionBeneficiary: (benId: string, updates: Partial<FashionBeneficiaryUnit>) => void;
  deleteFashionBeneficiary: (benId: string) => void;
  addFashionAnnouncement: (data: Omit<FashionAnnouncement, 'id'>) => void;
  deleteFashionAnnouncement: (annId: string) => void;
  openFashionPortal: (tab?: string) => void;

  // Siona Pharmacy - National Self-Employment Project
  sionaApplications: SionaPharmacyApplication[];
  sionaOutlets: SionaPharmacyOutlet[];
  sionaAnnouncements: SionaPharmacyAnnouncement[];
  submitSionaApplication: (data: Omit<SionaPharmacyApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateSionaAppStatus: (
    appId: string,
    status: SionaPharmacyStatus,
    adminNotes?: string,
    assignedTeam?: string,
    reviewedBy?: string
  ) => void;
  deleteSionaApplication: (appId: string) => void;
  addSionaOutlet: (data: Omit<SionaPharmacyOutlet, 'id'>) => string;
  updateSionaOutlet: (outletId: string, updates: Partial<SionaPharmacyOutlet>) => void;
  deleteSionaOutlet: (outletId: string) => void;
  addSionaAnnouncement: (data: Omit<SionaPharmacyAnnouncement, 'id'>) => void;
  deleteSionaAnnouncement: (annId: string) => void;
  openSionaPortal: (tab?: string) => void;

  // Kota Leather & Footwear - National Self-Employment Project
  leatherApplications: LeatherFootwearApplication[];
  leatherUnits: LeatherBusinessUnit[];
  submitLeatherApplication: (data: Omit<LeatherFootwearApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateLeatherAppStatus: (
    appId: string,
    status: LeatherFootwearStatus,
    adminNotes?: string,
    assignedOfficer?: string,
    supportProvided?: string
  ) => void;
  deleteLeatherApplication: (appId: string) => void;
  addLeatherUnit: (data: Omit<LeatherBusinessUnit, 'id' | 'businessId'> & { businessId?: string }) => string;
  updateLeatherUnit: (unitId: string, updates: Partial<LeatherBusinessUnit>) => void;
  deleteLeatherUnit: (unitId: string) => void;
  openLeatherPortal: (tab?: string) => void;

  // Kota Gems & Jewellery - National Self-Employment Project
  gemsApplications: GemsJewelleryApplication[];
  gemsInvestors: GemsInvestor[];
  gemsOutlets: GemsOutlet[];
  submitGemsApplication: (data: Omit<GemsJewelleryApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateGemsAppStatus: (
    appId: string,
    status: GemsJewelleryStatus,
    adminNotes?: string,
    assignedManagement?: string,
    matchedInvestorId?: string
  ) => void;
  deleteGemsApplication: (appId: string) => void;
  addGemsInvestor: (data: Omit<GemsInvestor, 'id' | 'investorId'> & { investorId?: string }) => string;
  addGemsOutlet: (data: Omit<GemsOutlet, 'id' | 'outletId'> & { outletId?: string }) => string;
  openGemsPortal: (tab?: string) => void;

  // Kota Food Court - National Self-Employment Project
  foodCourtApplications: FoodCourtApplication[];
  foodCourtTrainings: FoodCourtTrainingRecord[];
  foodCourtOutlets: FoodCourtOutlet[];
  submitFoodCourtApplication: (data: Omit<FoodCourtApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateFoodCourtAppStatus: (
    appId: string,
    status: FoodCourtStatus,
    adminNotes?: string,
    trainingBatch?: string,
    assessmentResult?: string,
    assignedOfficer?: string
  ) => void;
  deleteFoodCourtApplication: (appId: string) => void;
  addFoodCourtTraining: (data: Omit<FoodCourtTrainingRecord, 'id' | 'trainingId'> & { trainingId?: string }) => string;
  addFoodCourtOutlet: (data: Omit<FoodCourtOutlet, 'id' | 'outletId'> & { outletId?: string }) => string;
  openFoodCourtPortal: (tab?: string) => void;

  // Kota Brick Industry - National Self-Employment Project
  brickApplications: BrickIndustryApplication[];
  brickInvestments: BrickInvestmentRecord[];
  brickUnits: BrickManufacturingUnit[];
  submitBrickApplication: (data: Omit<BrickIndustryApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateBrickAppStatus: (
    appId: string,
    status: BrickIndustryStatus,
    adminNotes?: string,
    investorDiscussionNotes?: string,
    feasibilityRating?: string,
    assignedOfficer?: string
  ) => void;
  deleteBrickApplication: (appId: string) => void;
  addBrickInvestment: (data: Omit<BrickInvestmentRecord, 'id' | 'recordId'> & { recordId?: string }) => string;
  addBrickUnit: (data: Omit<BrickManufacturingUnit, 'id' | 'unitId'> & { unitId?: string }) => string;
  openBrickPortal: (tab?: string) => void;

  // Kota Travels - Public & Private Transport Requirements
  transportBookings: TransportRequirementBooking[];
  travelVehicleOwners: TravelVehicleOwner[];
  registeredAgencies: RegisteredTravelAgency[];
  submitTransportBooking: (data: Omit<TransportRequirementBooking, 'id' | 'requestId' | 'status' | 'submittedAt'>) => string;
  updateTransportBookingStatus: (id: string, status: TransportBookingStatus, details?: Partial<TransportRequirementBooking>) => void;
  deleteTransportBooking: (id: string) => void;
  addTravelVehicleOwner: (data: Omit<TravelVehicleOwner, 'id' | 'ownerId'> & { ownerId?: string }) => string;
  addRegisteredAgency: (data: Omit<RegisteredTravelAgency, 'id' | 'agencyId'> & { agencyId?: string }) => string;
  openTravelPortal: (tab?: string) => void;

  // Victoria Global School - Rural Education & Employment Project
  vgsTeacherApplications: VGSTeacherApplication[];
  vgsStaffApplications: VGSStaffApplication[];
  vgsSchoolProposals: VGSSchoolProposal[];
  submitVGSTeacherApplication: (data: Omit<VGSTeacherApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateVGSTeacherAppStatus: (id: string, status: VGSApplicationStatus, details?: Partial<VGSTeacherApplication>) => void;
  deleteVGSTeacherApplication: (id: string) => void;
  submitVGSStaffApplication: (data: Omit<VGSStaffApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>) => string;
  updateVGSStaffAppStatus: (id: string, status: VGSApplicationStatus, details?: Partial<VGSStaffApplication>) => void;
  deleteVGSStaffApplication: (id: string) => void;
  addVGSSchoolProposal: (data: Omit<VGSSchoolProposal, 'id' | 'schoolId'> & { schoolId?: string }) => string;
  updateVGSSchoolProposal: (id: string, updates: Partial<VGSSchoolProposal>) => void;
  openVictoriaSchoolPortal: (tab?: string) => void;

  // Sub-company editable profiles
  companyConfigs: Record<string, SubCompanyConfig>;
  updateCompanyConfig: (companyId: string, updates: Partial<SubCompanyConfig>) => void;

  // Direct modal for viewing / printing agreement
  viewAgreement: PartnerAgreement | null;
  setViewAgreement: (agr: PartnerAgreement | null) => void;

  // India-Wide Geographical Dropdown System (Common across all circles & layouts)
  selectedGeography: SelectedGeography;
  setSelectedGeography: (geo: Partial<SelectedGeography> | ((prev: SelectedGeography) => SelectedGeography)) => void;
  clearGeography: () => void;
  allStatesData: IndianStateData[];
  updateGeographyRecord: (updatedState: IndianStateData) => void;
  addGeographyRecord: (newState: IndianStateData) => void;
  deleteGeographyRecord: (stateCode: string) => void;
  resetGeographyToMaster: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  TILES: 'kota_group_tiles_v1',
  BANNER: 'kota_group_banner_v1',
  APPLICATIONS: 'kota_group_applications_v1',
  PARTNERS: 'kota_group_partners_v1',
  AGREEMENTS: 'kota_group_agreements_v1',
  CONFIGS: 'kota_group_configs_v1',
  TEMPLATES: 'kota_group_templates_v1',
  ADMIN_AUTH: 'kota_group_admin_auth_v1',
  LAND_APPLICATIONS: 'kota_group_land_apps_v1',
  LAND_MISCONDUCT: 'kota_group_land_misconduct_v1',
  MINI_STORE_APPLICATIONS: 'kota_group_mini_store_apps_v1',
  MANPOWER_APPLICATIONS: 'kota_group_manpower_apps_v1',
  MANPOWER_VACANCIES: 'kota_group_manpower_vacancies_v1',
  MFG_CATEGORIES: 'kota_group_mfg_categories_v1',
  MFG_PRODUCTS: 'kota_group_mfg_products_v1',
  MFG_MD_PROFILE: 'kota_group_mfg_md_profile_v1',
  MFG_TEAM: 'kota_group_mfg_team_v1',
  MFG_LOCATIONS: 'kota_group_mfg_locations_v1',
  MFG_APPLICATIONS: 'kota_group_mfg_applications_v1',
  MFG_ENQUIRIES: 'kota_group_mfg_enquiries_v1',
  FASHION_APPLICATIONS: 'kota_group_fashion_apps_v1',
  FASHION_BENEFICIARIES: 'kota_group_fashion_beneficiaries_v1',
  FASHION_ANNOUNCEMENTS: 'kota_group_fashion_announcements_v1',
  SIONA_APPLICATIONS: 'kota_group_siona_apps_v1',
  SIONA_OUTLETS: 'kota_group_siona_outlets_v1',
  SIONA_ANNOUNCEMENTS: 'kota_group_siona_announcements_v1',
  LEATHER_APPLICATIONS: 'kota_group_leather_apps_v1',
  LEATHER_UNITS: 'kota_group_leather_units_v1',
  GEMS_APPLICATIONS: 'kota_group_gems_apps_v1',
  GEMS_INVESTORS: 'kota_group_gems_investors_v1',
  GEMS_OUTLETS: 'kota_group_gems_outlets_v1',
  FOOD_COURT_APPLICATIONS: 'kota_group_food_court_apps_v1',
  FOOD_COURT_TRAININGS: 'kota_group_food_court_trainings_v1',
  FOOD_COURT_OUTLETS: 'kota_group_food_court_outlets_v1',
  BRICK_APPLICATIONS: 'kota_group_brick_apps_v1',
  BRICK_INVESTMENTS: 'kota_group_brick_investments_v1',
  BRICK_UNITS: 'kota_group_brick_units_v1',
  TRANSPORT_BOOKINGS: 'kota_group_transport_bookings_v1',
  TRAVEL_VEHICLE_OWNERS: 'kota_group_travel_vehicle_owners_v1',
  REGISTERED_AGENCIES: 'kota_group_registered_agencies_v1',
  VGS_TEACHER_APPS: 'kota_group_vgs_teacher_apps_v1',
  VGS_STAFF_APPS: 'kota_group_vgs_staff_apps_v1',
  VGS_SCHOOL_PROPOSALS: 'kota_group_vgs_school_proposals_v1',
  SELECTED_GEOGRAPHY: 'kota_group_selected_geography_v1',
  GEOGRAPHICAL_MASTER: 'kota_group_geographical_master_v1'
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize state from localStorage or fallback
  const [tiles, setTiles] = useState<CompanyTile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TILES);
    let parsed: CompanyTile[] = saved ? JSON.parse(saved) : INITIAL_TILES;
    if (!parsed.some((t) => t.id === 'kota_manufacturing_units')) {
      parsed = INITIAL_TILES;
    }
    return parsed.map((t) => {
      if (t.id === 'kota_education_and_charitable_trust') {
        return { ...t, targetUrl: '', actionType: 'none', isDirectApp: false };
      }
      if (t.id === 'kota_construction_and_infra' && t.image === '/assets/tiles/kota_construction_and_infra.jpg') {
        return { ...t, image: '/assets/aistudio/WhatsApp_Image_2026-11-02_at_5.30.27_PM_d0bca227.jpeg' };
      }
      if (t.id === 'arian_trade_agency' && (t.image === '/assets/tiles/arian_trade_agency.jpg' || !t.image)) {
        return { ...t, image: '/assets/aistudio/arian_836a0715.jpeg' };
      }
      if (t.id === 'brick_industries' && (t.image === '/assets/tiles/brick_industries.jpg' || !t.image)) {
        return { ...t, image: '/assets/aistudio/brick-1__2__0d493900.jpeg' };
      }
      if (t.id === 'kota_manufacturing_units') {
        return { ...t, image: '/assets/aistudio/kota-7_1259023a.jpeg' };
      }
      if (t.id === 'kota_fashion_design') {
        return { ...t, image: '/assets/aistudio/fashion_1542059d.jpeg' };
      }
      return t;
    });
  });

  const [bannerConfig, setBannerConfig] = useState<{ image: string; link: string; active: boolean }>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BANNER);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.image === '/assets/tiles/kota_group_banner.jpg') {
          parsed.image = '/assets/aistudio/kota_group-home_9da87e40.jpeg';
        }
        if (parsed.link && parsed.link.includes('8fd82ddd-cc19-4609-9856-46e2207d4191')) {
          parsed.link = '';
        }
        return parsed;
      } catch {
        // ignore and fallback
      }
    }
    return {
      image: '/assets/aistudio/kota_group-home_9da87e40.jpeg',
      link: '',
      active: true
    };
  });

  const [activePortalId, setActivePortalId] = useState<string | null>(null);

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
  });

  const [applications, setApplications] = useState<PartnerApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
  });

  const [approvedPartners, setApprovedPartners] = useState<ApprovedPartner[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PARTNERS);
    return saved ? JSON.parse(saved) : INITIAL_APPROVED_PARTNERS;
  });

  const [agreements, setAgreements] = useState<PartnerAgreement[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AGREEMENTS);
    return saved ? JSON.parse(saved) : INITIAL_AGREEMENTS;
  });

  const [companyConfigs, setCompanyConfigs] = useState<Record<string, SubCompanyConfig>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CONFIGS);
    const initial: Record<string, SubCompanyConfig> = saved ? JSON.parse(saved) : SUB_COMPANIES_DATA;
    if (initial?.kota_construction_and_infra) {
      if (!initial.kota_construction_and_infra.heroBackgroundImage) {
        initial.kota_construction_and_infra.heroBackgroundImage = '/assets/aistudio/WhatsApp_Image_2026-11-02_at_5.30.27_PM_d0bca227.jpeg';
      }
      initial.kota_construction_and_infra.logoImage = '/assets/aistudio/logo__constraction_81dd36b5.jpeg';
    }
    if (initial?.arian_trade_agency) {
      initial.arian_trade_agency.heroBackgroundImage = '/assets/aistudio/arian_836a0715.jpeg';
      initial.arian_trade_agency.logoImage = '/assets/aistudio/arian__2__2c1c8765.jpeg';
    }
    if (initial?.kota_manpower_and_security) {
      initial.kota_manpower_and_security.heroBackgroundImage = '/assets/aistudio/man_powar_cfbaf194.jpeg';
    }
    if (initial?.brick_industries) {
      initial.brick_industries.logoImage = '/assets/aistudio/brick-1__2__0d493900.jpeg';
      initial.brick_industries.heroBackgroundImage = '/assets/aistudio/brick-1__2__0d493900.jpeg';
    }
    if (initial?.kota_institute_of_health_and_medical_sciences) {
      initial.kota_institute_of_health_and_medical_sciences.logoImage = '/assets/aistudio/kota-8_0066320f.jpeg';
      initial.kota_institute_of_health_and_medical_sciences.heroBackgroundImage = '/assets/aistudio/kota-8_0066320f.jpeg';
    }
    if (!initial?.kota_manufacturing_units && SUB_COMPANIES_DATA.kota_manufacturing_units) {
      initial.kota_manufacturing_units = SUB_COMPANIES_DATA.kota_manufacturing_units;
    }
    if (initial?.kota_manufacturing_units) {
      initial.kota_manufacturing_units.logoImage = '/assets/aistudio/kota-5_79651f4c.jpeg';
      initial.kota_manufacturing_units.heroBackgroundImage = '/assets/aistudio/kota-7_1259023a.jpeg';
    }
    if (initial?.kota_fashion_design) {
      initial.kota_fashion_design.logoImage = '/assets/aistudio/kota10_78e25dbd.jpeg';
      initial.kota_fashion_design.heroBackgroundImage = '/assets/aistudio/fashion_1542059d.jpeg';
    }
    return initial;
  });

  const [agreementTemplates, setAgreementTemplates] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
    return saved ? JSON.parse(saved) : DEFAULT_AGREEMENT_TEMPLATES;
  });

  const [viewAgreement, setViewAgreement] = useState<PartnerAgreement | null>(null);

  // Land state
  const [landApplications, setLandApplications] = useState<LandApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LAND_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_LAND_APPLICATIONS;
  });

  const [landMisconductReports, setLandMisconductReports] = useState<LandMisconductReport[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LAND_MISCONDUCT);
    return saved ? JSON.parse(saved) : INITIAL_LAND_MISCONDUCT_REPORTS;
  });

  const [selectedLandProposalType, setSelectedLandProposalType] = useState<LandProposalType | null>(null);

  // Mini Departmental Store state
  const [miniStoreApplications, setMiniStoreApplications] = useState<MiniStoreApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MINI_STORE_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_MINI_STORE_APPLICATIONS;
  });

  const [selectedRegistrationCategory, setSelectedRegistrationCategory] = useState<string | null>(null);

  // Manpower & Security state
  const [manpowerApplications, setManpowerApplications] = useState<ManpowerApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MANPOWER_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_MANPOWER_APPLICATIONS;
  });

  const [manpowerVacancies, setManpowerVacancies] = useState<ManpowerVacancy[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MANPOWER_VACANCIES);
    return saved ? JSON.parse(saved) : INITIAL_MANPOWER_VACANCIES;
  });

  const [selectedManpowerCategory, setSelectedManpowerCategory] = useState<string | null>(null);

  // Kota Manufacturing Units state
  const [mfgCategories, setMfgCategories] = useState<MfgProductCategory[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MFG_CATEGORIES);
    return saved ? JSON.parse(saved) : INITIAL_MFG_CATEGORIES;
  });

  const [mfgProducts, setMfgProducts] = useState<MfgProduct[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MFG_PRODUCTS);
    return saved ? JSON.parse(saved) : INITIAL_MFG_PRODUCTS;
  });

  const [mfgMDProfile, setMfgMDProfile] = useState<MfgMDProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MFG_MD_PROFILE);
    return saved ? JSON.parse(saved) : INITIAL_MFG_MD_PROFILE;
  });

  const [mfgTeam, setMfgTeam] = useState<MfgTeamMember[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MFG_TEAM);
    return saved ? JSON.parse(saved) : INITIAL_MFG_TEAM;
  });

  const [mfgLocations, setMfgLocations] = useState<MfgLocationCenter[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MFG_LOCATIONS);
    return saved ? JSON.parse(saved) : INITIAL_MFG_LOCATIONS;
  });

  const [mfgApplications, setMfgApplications] = useState<MfgApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MFG_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_MFG_APPLICATIONS;
  });

  const [mfgEnquiries, setMfgEnquiries] = useState<MfgEnquiry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MFG_ENQUIRIES);
    return saved ? JSON.parse(saved) : INITIAL_MFG_ENQUIRIES;
  });

  const [selectedMfgCategory, setSelectedMfgCategory] = useState<string | null>(null);
  const [selectedMfgRegCategory, setSelectedMfgRegCategory] = useState<MfgRegistrationCategory | null>(null);

  // Kota Fashion Designing state
  const [fashionApplications, setFashionApplications] = useState<FashionApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FASHION_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_FASHION_APPLICATIONS;
  });

  const [fashionBeneficiaries, setFashionBeneficiaries] = useState<FashionBeneficiaryUnit[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FASHION_BENEFICIARIES);
    return saved ? JSON.parse(saved) : INITIAL_FASHION_BENEFICIARIES;
  });

  const [fashionAnnouncements, setFashionAnnouncements] = useState<FashionAnnouncement[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FASHION_ANNOUNCEMENTS);
    return saved ? JSON.parse(saved) : INITIAL_FASHION_ANNOUNCEMENTS;
  });

  // Siona Pharmacy state
  const [sionaApplications, setSionaApplications] = useState<SionaPharmacyApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SIONA_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_SIONA_APPLICATIONS;
  });

  const [sionaOutlets, setSionaOutlets] = useState<SionaPharmacyOutlet[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SIONA_OUTLETS);
    return saved ? JSON.parse(saved) : INITIAL_SIONA_OUTLETS;
  });

  const [sionaAnnouncements, setSionaAnnouncements] = useState<SionaPharmacyAnnouncement[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SIONA_ANNOUNCEMENTS);
    return saved ? JSON.parse(saved) : INITIAL_SIONA_ANNOUNCEMENTS;
  });

  // Kota Leather & Footwear state
  const [leatherApplications, setLeatherApplications] = useState<LeatherFootwearApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LEATHER_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_LEATHER_APPLICATIONS;
  });

  const [leatherUnits, setLeatherUnits] = useState<LeatherBusinessUnit[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LEATHER_UNITS);
    return saved ? JSON.parse(saved) : INITIAL_LEATHER_UNITS;
  });

  // Kota Gems & Jewellery state
  const [gemsApplications, setGemsApplications] = useState<GemsJewelleryApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.GEMS_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_GEMS_APPLICATIONS;
  });

  const [gemsInvestors, setGemsInvestors] = useState<GemsInvestor[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.GEMS_INVESTORS);
    return saved ? JSON.parse(saved) : INITIAL_GEMS_INVESTORS;
  });

  const [gemsOutlets, setGemsOutlets] = useState<GemsOutlet[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.GEMS_OUTLETS);
    return saved ? JSON.parse(saved) : INITIAL_GEMS_OUTLETS;
  });

  // Kota Food Court state
  const [foodCourtApplications, setFoodCourtApplications] = useState<FoodCourtApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FOOD_COURT_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_FOOD_COURT_APPLICATIONS;
  });

  const [foodCourtTrainings, setFoodCourtTrainings] = useState<FoodCourtTrainingRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FOOD_COURT_TRAININGS);
    return saved ? JSON.parse(saved) : INITIAL_FOOD_COURT_TRAININGS;
  });

  const [foodCourtOutlets, setFoodCourtOutlets] = useState<FoodCourtOutlet[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FOOD_COURT_OUTLETS);
    return saved ? JSON.parse(saved) : INITIAL_FOOD_COURT_OUTLETS;
  });

  // Kota Brick Industry state
  const [brickApplications, setBrickApplications] = useState<BrickIndustryApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BRICK_APPLICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_BRICK_APPLICATIONS;
  });

  const [brickInvestments, setBrickInvestments] = useState<BrickInvestmentRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BRICK_INVESTMENTS);
    return saved ? JSON.parse(saved) : INITIAL_BRICK_INVESTMENTS;
  });

  const [brickUnits, setBrickUnits] = useState<BrickManufacturingUnit[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BRICK_UNITS);
    return saved ? JSON.parse(saved) : INITIAL_BRICK_UNITS;
  });

  // Kota Travels Transport Requirements state
  const [transportBookings, setTransportBookings] = useState<TransportRequirementBooking[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRANSPORT_BOOKINGS);
    return saved ? JSON.parse(saved) : INITIAL_TRANSPORT_BOOKINGS;
  });

  const [travelVehicleOwners, setTravelVehicleOwners] = useState<TravelVehicleOwner[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRAVEL_VEHICLE_OWNERS);
    return saved ? JSON.parse(saved) : INITIAL_TRAVEL_VEHICLE_OWNERS;
  });

  const [registeredAgencies, setRegisteredAgencies] = useState<RegisteredTravelAgency[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.REGISTERED_AGENCIES);
    return saved ? JSON.parse(saved) : INITIAL_REGISTERED_TRAVEL_AGENCIES;
  });

  // Victoria Global School state
  const [vgsTeacherApplications, setVgsTeacherApplications] = useState<VGSTeacherApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.VGS_TEACHER_APPS);
    return saved ? JSON.parse(saved) : INITIAL_VGS_TEACHER_APPLICATIONS;
  });

  const [vgsStaffApplications, setVgsStaffApplications] = useState<VGSStaffApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.VGS_STAFF_APPS);
    return saved ? JSON.parse(saved) : INITIAL_VGS_STAFF_APPLICATIONS;
  });

  const [vgsSchoolProposals, setVgsSchoolProposals] = useState<VGSSchoolProposal[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.VGS_SCHOOL_PROPOSALS);
    return saved ? JSON.parse(saved) : INITIAL_VGS_SCHOOL_PROPOSALS;
  });

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TILES, JSON.stringify(tiles));
  }, [tiles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BANNER, JSON.stringify(bannerConfig));
  }, [bannerConfig]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PARTNERS, JSON.stringify(approvedPartners));
  }, [approvedPartners]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AGREEMENTS, JSON.stringify(agreements));
  }, [agreements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CONFIGS, JSON.stringify(companyConfigs));
  }, [companyConfigs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(agreementTemplates));
  }, [agreementTemplates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, isAdminLoggedIn ? 'true' : 'false');
  }, [isAdminLoggedIn]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LAND_APPLICATIONS, JSON.stringify(landApplications));
  }, [landApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LAND_MISCONDUCT, JSON.stringify(landMisconductReports));
  }, [landMisconductReports]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MINI_STORE_APPLICATIONS, JSON.stringify(miniStoreApplications));
  }, [miniStoreApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MANPOWER_APPLICATIONS, JSON.stringify(manpowerApplications));
  }, [manpowerApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MANPOWER_VACANCIES, JSON.stringify(manpowerVacancies));
  }, [manpowerVacancies]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MFG_CATEGORIES, JSON.stringify(mfgCategories));
  }, [mfgCategories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MFG_PRODUCTS, JSON.stringify(mfgProducts));
  }, [mfgProducts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MFG_MD_PROFILE, JSON.stringify(mfgMDProfile));
  }, [mfgMDProfile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MFG_TEAM, JSON.stringify(mfgTeam));
  }, [mfgTeam]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MFG_LOCATIONS, JSON.stringify(mfgLocations));
  }, [mfgLocations]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MFG_APPLICATIONS, JSON.stringify(mfgApplications));
  }, [mfgApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MFG_ENQUIRIES, JSON.stringify(mfgEnquiries));
  }, [mfgEnquiries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FASHION_APPLICATIONS, JSON.stringify(fashionApplications));
  }, [fashionApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FASHION_BENEFICIARIES, JSON.stringify(fashionBeneficiaries));
  }, [fashionBeneficiaries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FASHION_ANNOUNCEMENTS, JSON.stringify(fashionAnnouncements));
  }, [fashionAnnouncements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SIONA_APPLICATIONS, JSON.stringify(sionaApplications));
  }, [sionaApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SIONA_OUTLETS, JSON.stringify(sionaOutlets));
  }, [sionaOutlets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SIONA_ANNOUNCEMENTS, JSON.stringify(sionaAnnouncements));
  }, [sionaAnnouncements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LEATHER_APPLICATIONS, JSON.stringify(leatherApplications));
  }, [leatherApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LEATHER_UNITS, JSON.stringify(leatherUnits));
  }, [leatherUnits]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GEMS_APPLICATIONS, JSON.stringify(gemsApplications));
  }, [gemsApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GEMS_INVESTORS, JSON.stringify(gemsInvestors));
  }, [gemsInvestors]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GEMS_OUTLETS, JSON.stringify(gemsOutlets));
  }, [gemsOutlets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FOOD_COURT_APPLICATIONS, JSON.stringify(foodCourtApplications));
  }, [foodCourtApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FOOD_COURT_TRAININGS, JSON.stringify(foodCourtTrainings));
  }, [foodCourtTrainings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FOOD_COURT_OUTLETS, JSON.stringify(foodCourtOutlets));
  }, [foodCourtOutlets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BRICK_APPLICATIONS, JSON.stringify(brickApplications));
  }, [brickApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BRICK_INVESTMENTS, JSON.stringify(brickInvestments));
  }, [brickInvestments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BRICK_UNITS, JSON.stringify(brickUnits));
  }, [brickUnits]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSPORT_BOOKINGS, JSON.stringify(transportBookings));
  }, [transportBookings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRAVEL_VEHICLE_OWNERS, JSON.stringify(travelVehicleOwners));
  }, [travelVehicleOwners]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REGISTERED_AGENCIES, JSON.stringify(registeredAgencies));
  }, [registeredAgencies]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VGS_TEACHER_APPS, JSON.stringify(vgsTeacherApplications));
  }, [vgsTeacherApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VGS_STAFF_APPS, JSON.stringify(vgsStaffApplications));
  }, [vgsStaffApplications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VGS_SCHOOL_PROPOSALS, JSON.stringify(vgsSchoolProposals));
  }, [vgsSchoolProposals]);

  const loginAdmin = (pin: string) => {
    if (pin.trim() === 'admin' || pin.trim() === 'admin123' || pin.trim() === 'kota2026') {
      setIsAdminLoggedIn(true);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
  };

  const openPortal = (companyId: string) => {
    setActivePortalId(companyId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closePortal = () => {
    setActivePortalId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLandPortal = (proposalType?: LandProposalType) => {
    if (proposalType) {
      setSelectedLandProposalType(proposalType);
    }
    setActivePortalId('kota_construction_and_infra');
    // Dispatch an event to ensure active tab switches to 'land'
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: 'land' }));
    }, 50);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateTile = (tileId: string, updates: Partial<CompanyTile>) => {
    setTiles((prev) => prev.map((t) => (t.id === tileId ? { ...t, ...updates } : t)));
  };

  const updateBanner = (updates: { image?: string; link?: string; active?: boolean }) => {
    setBannerConfig((prev) => ({ ...prev, ...updates }));
  };

  const resetToDefaults = () => {
    setTiles(INITIAL_TILES);
    setBannerConfig({
      image: '/assets/aistudio/kota_group-home_9da87e40.jpeg',
      link: KOTA_GROUP_DIRECT_LINK,
      active: true
    });
    setApplications(INITIAL_APPLICATIONS);
    setApprovedPartners(INITIAL_APPROVED_PARTNERS);
    setAgreements(INITIAL_AGREEMENTS);
    setCompanyConfigs(SUB_COMPANIES_DATA);
    setAgreementTemplates(DEFAULT_AGREEMENT_TEMPLATES);
  };

  const submitApplication = (appData: Omit<PartnerApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>): string => {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const prefixMap: Record<string, string> = {
      state: 'ST',
      parliamentary: 'PC',
      assembly: 'AC',
      taluka: 'TK'
    };
    const refNo = `KOTA-${appData.companyId.slice(0, 3).toUpperCase()}-${prefixMap[appData.category] || 'PT'}-${randomDigits}`;
    const newApp: PartnerApplication = {
      ...appData,
      id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      refNo,
      status: 'pending',
      appliedAt: new Date().toISOString()
    };

    setApplications((prev) => [newApp, ...prev]);
    return refNo;
  };

  const approveApplication = (appId: string, customPartnerId?: string) => {
    const app = applications.find((a) => a.id === appId);
    if (!app) throw new Error('Application not found');

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const partnerId = customPartnerId || `KOTA-${app.companyId.slice(0, 4).toUpperCase()}-2026-${randomSuffix}`;

    // 1. Update application status
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'approved',
              partnerId
            }
          : a
      )
    );

    // 2. Automatically save approved partner details in Our Team
    const newPartner: ApprovedPartner = {
      id: `partner_${Date.now()}`,
      partnerId,
      companyId: app.companyId,
      companyName: app.companyName,
      fullName: app.applicantName,
      designation: app.categoryLabel,
      category: app.category,
      state: app.state,
      district: app.district,
      parliamentaryConstituency: app.parliamentaryConstituency,
      assemblyConstituency: app.assemblyConstituency,
      taluka: app.taluka,
      photoUrl: app.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
      contactMobile: app.mobile,
      contactEmail: app.email,
      approvedDate: new Date().toISOString().split('T')[0]
    };

    setApprovedPartners((prev) => {
      // Avoid duplicate by partnerId
      const filtered = prev.filter((p) => p.partnerId !== partnerId);
      return [newPartner, ...filtered];
    });

    // 3. Automatically generate applicable Partner Agreement
    const templateBase = agreementTemplates[app.category] || agreementTemplates.state;
    const geoArea =
      app.category === 'state'
        ? `State of ${app.state}`
        : app.category === 'parliamentary'
        ? `Parliamentary Constituency: ${app.parliamentaryConstituency || 'Assigned'}, ${app.state}`
        : app.category === 'assembly'
        ? `Assembly Constituency: ${app.assemblyConstituency || 'Assigned'}, ${app.district || ''}, ${app.state}`
        : `Taluka / Mandal: ${app.taluka || 'Assigned'}, ${app.district || ''}, ${app.state}`;

    const populatedTemplate = templateBase
      .replace(/{COMPANY_NAME}/g, app.companyName)
      .replace(/{APPLICANT_NAME}/g, app.applicantName)
      .replace(/{PARTNER_ID}/g, partnerId)
      .replace(/{GUARDIAN_NAME}/g, app.guardianName)
      .replace(/{FULL_ADDRESS}/g, app.fullAddress)
      .replace(/{MOBILE}/g, app.mobile)
      .replace(/{WHATSAPP}/g, app.whatsapp)
      .replace(/{EMAIL}/g, app.email)
      .replace(/{STATE_NAME}/g, app.state)
      .replace(/{DISTRICT}/g, app.district || 'All Districts')
      .replace(/{PARLIAMENTARY_CONSTITUENCY}/g, app.parliamentaryConstituency || 'All Constituencies')
      .replace(/{ASSEMBLY_CONSTITUENCY}/g, app.assemblyConstituency || 'All Assemblies')
      .replace(/{TALUKA}/g, app.taluka || 'Assigned Taluka');

    const agreementId = `AGR-${partnerId}`;
    const newAgreement: PartnerAgreement = {
      id: `agr_${Date.now()}`,
      agreementNo: agreementId,
      partnerId,
      applicationId: app.id,
      companyId: app.companyId,
      companyName: app.companyName,
      partnerName: app.applicantName,
      category: app.category,
      categoryLabel: app.categoryLabel,
      geographicalArea: geoArea,
      generatedDate: new Date().toISOString().split('T')[0],
      status: 'Sent',
      templateContent: populatedTemplate,
      applicantMobile: app.mobile,
      applicantWhatsapp: app.whatsapp,
      applicantEmail: app.email
    };

    setAgreements((prev) => {
      const filtered = prev.filter((a) => a.partnerId !== partnerId);
      return [newAgreement, ...filtered];
    });

    return { partnerId, agreementId };
  };

  const rejectApplication = (appId: string, reason?: string) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'rejected', reviewNotes: reason } : a))
    );
  };

  const setApplicationPending = (appId: string) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'pending' } : a))
    );
  };

  const updateAgreementStatus = (agreementId: string, status: PartnerAgreement['status']) => {
    setAgreements((prev) =>
      prev.map((a) => (a.id === agreementId || a.agreementNo === agreementId ? { ...a, status } : a))
    );
  };

  const updateAgreementTemplate = (category: string, content: string) => {
    setAgreementTemplates((prev) => ({
      ...prev,
      [category]: content
    }));
  };

  const updateCompanyConfig = (companyId: string, updates: Partial<SubCompanyConfig>) => {
    setCompanyConfigs((prev) => ({
      ...prev,
      [companyId]: {
        ...prev[companyId],
        ...updates
      }
    }));
  };

  // Land Application Handlers
  const submitLandApplication = (data: Omit<LandApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const refNo = `KGI-LAND-2026-${randomSuffix}`;
    const newApp: LandApplication = {
      ...data,
      id: `land-app-${Date.now()}`,
      refNo,
      status: 'pending',
      appliedAt: new Date().toISOString().split('T')[0]
    };
    setLandApplications((prev) => [newApp, ...prev]);
    return refNo;
  };

  const updateLandApplicationStatus = (
    appId: string,
    status: LandApplication['status'],
    inspectionNotes?: string
  ) => {
    setLandApplications((prev) =>
      prev.map((app) =>
        app.id === appId || app.refNo === appId
          ? {
              ...app,
              status,
              ...(inspectionNotes !== undefined ? { inspectionNotes } : {})
            }
          : app
      )
    );
  };

  const submitLandMisconductReport = (
    data: Omit<LandMisconductReport, 'id' | 'refNo' | 'status' | 'submittedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const refNo = `VIG-KGI-2026-${randomSuffix}`;
    const newReport: LandMisconductReport = {
      ...data,
      id: `vig-rep-${Date.now()}`,
      refNo,
      status: 'investigating',
      submittedAt: new Date().toISOString().split('T')[0]
    };
    setLandMisconductReports((prev) => [newReport, ...prev]);
    return refNo;
  };

  const updateMisconductReportStatus = (
    repId: string,
    status: LandMisconductReport['status'],
    actionTaken?: string
  ) => {
    setLandMisconductReports((prev) =>
      prev.map((rep) =>
        rep.id === repId || rep.refNo === repId
          ? {
              ...rep,
              status,
              ...(actionTaken !== undefined ? { actionTaken } : {})
            }
          : rep
      )
    );
  };

  const openMiniStoreRegistration = () => {
    setActivePortalId('arian_trade_agency');
    setSelectedRegistrationCategory('mini_departmental_store');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: 'registrations' }));
    }, 50);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMiniStorePortal = () => {
    setActivePortalId('arian_trade_agency');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: 'mini_store' }));
    }, 50);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitMiniStoreApplication = (
    data: Omit<MiniStoreApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const refNo = `KOTA-MDS-2026-${randomSuffix}`;
    const newApp: MiniStoreApplication = {
      ...data,
      id: `mds-${Date.now()}-${randomSuffix}`,
      refNo,
      status: 'Pending',
      appliedAt: new Date().toISOString().split('T')[0]
    };

    setMiniStoreApplications((prev) => [newApp, ...prev]);
    return refNo;
  };

  const updateMiniStoreAppStatus = (appId: string, status: MiniStoreAppStatus, adminNotes?: string) => {
    setMiniStoreApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          return {
            ...app,
            status,
            ...(adminNotes !== undefined ? { adminNotes } : {}),
            ...(status === 'Contacted' ? { contactedAt: app.contactedAt || new Date().toISOString().split('T')[0] } : {})
          };
        }
        return app;
      })
    );
  };

  const deleteMiniStoreApplication = (appId: string) => {
    setMiniStoreApplications((prev) => prev.filter((a) => a.id !== appId));
  };

  // Manpower & Security methods
  const openManpowerPortal = (initialCategory?: string) => {
    if (initialCategory) {
      setSelectedManpowerCategory(initialCategory);
    }
    setActivePortalId('kota_manpower_and_security');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: 'manpower' }));
    }, 50);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitManpowerApplication = (
    data: Omit<ManpowerApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const applicationId = `KOTA-JOB-2026-${randomSuffix}`;
    const newApp: ManpowerApplication = {
      ...data,
      id: `manpower-${Date.now()}-${randomSuffix}`,
      applicationId,
      status: 'New Application',
      appliedAt: new Date().toISOString().split('T')[0]
    };

    setManpowerApplications((prev) => [newApp, ...prev]);
    return applicationId;
  };

  const updateManpowerAppStatus = (
    appId: string,
    status: ManpowerAppStatus,
    adminNotes?: string,
    interviewDetails?: { date?: string; venue?: string; matchedVacancyId?: string }
  ) => {
    setManpowerApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId || app.applicationId === appId) {
          return {
            ...app,
            status,
            ...(adminNotes !== undefined ? { adminNotes } : {}),
            ...(interviewDetails?.date ? { interviewDate: interviewDetails.date } : {}),
            ...(interviewDetails?.venue ? { interviewVenue: interviewDetails.venue } : {}),
            ...(interviewDetails?.matchedVacancyId ? { matchedVacancyId: interviewDetails.matchedVacancyId } : {})
          };
        }
        return app;
      })
    );
  };

  const deleteManpowerApplication = (appId: string) => {
    setManpowerApplications((prev) => prev.filter((a) => a.id !== appId && a.applicationId !== appId));
  };

  const addManpowerVacancy = (data: Omit<ManpowerVacancy, 'id' | 'postedDate' | 'isActive'>) => {
    const newVac: ManpowerVacancy = {
      ...data,
      id: `vac-${Date.now()}`,
      postedDate: new Date().toISOString().split('T')[0],
      isActive: true
    };
    setManpowerVacancies((prev) => [newVac, ...prev]);
  };

  const updateManpowerVacancy = (vacId: string, updates: Partial<ManpowerVacancy>) => {
    setManpowerVacancies((prev) =>
      prev.map((v) => (v.id === vacId ? { ...v, ...updates } : v))
    );
  };

  const deleteManpowerVacancy = (vacId: string) => {
    setManpowerVacancies((prev) => prev.filter((v) => v.id !== vacId));
  };

  // =========================================================================
  // KOTA MANUFACTURING UNITS HANDLERS
  // =========================================================================

  const submitMfgApplication = (
    data: Omit<MfgApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const applicationId = `KOTA-MFG-2026-${randomSuffix}`;
    const newApp: MfgApplication = {
      ...data,
      id: `mfg-app-${Date.now()}-${randomSuffix}`,
      applicationId,
      status: 'New Application',
      appliedAt: new Date().toISOString().split('T')[0]
    };
    setMfgApplications((prev) => [newApp, ...prev]);
    return applicationId;
  };

  const updateMfgAppStatus = (
    appId: string,
    status: MfgRegistrationStatus,
    adminNotes?: string,
    assignedCenter?: string
  ) => {
    setMfgApplications((prev) =>
      prev.map((app) =>
        app.id === appId || app.applicationId === appId
          ? {
              ...app,
              status,
              ...(adminNotes !== undefined ? { adminNotes } : {}),
              ...(assignedCenter !== undefined ? { assignedCenter } : {})
            }
          : app
      )
    );
  };

  const deleteMfgApplication = (appId: string) => {
    setMfgApplications((prev) => prev.filter((a) => a.id !== appId && a.applicationId !== appId));
  };

  const submitMfgEnquiry = (data: Omit<MfgEnquiry, 'id' | 'status' | 'submittedAt'>): string => {
    const newEnq: MfgEnquiry = {
      ...data,
      id: `mfg-enq-${Date.now()}`,
      status: 'new',
      submittedAt: new Date().toISOString().split('T')[0]
    };
    setMfgEnquiries((prev) => [newEnq, ...prev]);
    return newEnq.id;
  };

  const updateMfgEnquiryStatus = (enqId: string, status: MfgEnquiry['status']) => {
    setMfgEnquiries((prev) =>
      prev.map((e) => (e.id === enqId ? { ...e, status } : e))
    );
  };

  const deleteMfgEnquiry = (enqId: string) => {
    setMfgEnquiries((prev) => prev.filter((e) => e.id !== enqId));
  };

  const updateMfgMDProfile = (updates: Partial<MfgMDProfile>) => {
    setMfgMDProfile((prev) => ({
      ...prev,
      ...updates,
      lastPublishedAt: new Date().toLocaleString()
    }));
  };

  const addMfgCategory = (data: Omit<MfgProductCategory, 'id'>) => {
    const newCat: MfgProductCategory = {
      ...data,
      id: `mfg-cat-${Date.now()}`
    };
    setMfgCategories((prev) => [...prev, newCat]);
  };

  const updateMfgCategory = (catId: string, updates: Partial<MfgProductCategory>) => {
    setMfgCategories((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, ...updates } : c))
    );
  };

  const deleteMfgCategory = (catId: string) => {
    setMfgCategories((prev) => prev.filter((c) => c.id !== catId));
  };

  const addMfgProduct = (data: Omit<MfgProduct, 'id'>) => {
    const newProd: MfgProduct = {
      ...data,
      id: `mfg-prod-${Date.now()}`
    };
    setMfgProducts((prev) => [newProd, ...prev]);
  };

  const updateMfgProduct = (prodId: string, updates: Partial<MfgProduct>) => {
    setMfgProducts((prev) =>
      prev.map((p) => (p.id === prodId ? { ...p, ...updates } : p))
    );
  };

  const deleteMfgProduct = (prodId: string) => {
    setMfgProducts((prev) => prev.filter((p) => p.id !== prodId));
  };

  const addMfgTeamMember = (data: Omit<MfgTeamMember, 'id'>) => {
    const newMember: MfgTeamMember = {
      ...data,
      id: `mfg-team-${Date.now()}`
    };
    setMfgTeam((prev) => [...prev, newMember]);
  };

  const updateMfgTeamMember = (memberId: string, updates: Partial<MfgTeamMember>) => {
    setMfgTeam((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, ...updates } : m))
    );
  };

  const deleteMfgTeamMember = (memberId: string) => {
    setMfgTeam((prev) => prev.filter((m) => m.id !== memberId));
  };

  const addMfgLocation = (data: Omit<MfgLocationCenter, 'id'>) => {
    const newLoc: MfgLocationCenter = {
      ...data,
      id: `mfg-loc-${Date.now()}`
    };
    setMfgLocations((prev) => [...prev, newLoc]);
  };

  const updateMfgLocation = (locId: string, updates: Partial<MfgLocationCenter>) => {
    setMfgLocations((prev) =>
      prev.map((l) => (l.id === locId ? { ...l, ...updates } : l))
    );
  };

  const deleteMfgLocation = (locId: string) => {
    setMfgLocations((prev) => prev.filter((l) => l.id !== locId));
  };

  const openMfgPortal = (tab?: string, categoryId?: string) => {
    if (categoryId) {
      setSelectedMfgCategory(categoryId);
    }
    setActivePortalId('kota_manufacturing_units');
    if (tab) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: tab }));
      }, 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Fashion Designing helper functions
  const submitFashionApplication = (data: Omit<FashionApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>): string => {
    const generatedId = `KOTA-FD-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const newApp: FashionApplication = {
      ...data,
      id: `fd-app-${Date.now()}`,
      applicationId: generatedId,
      status: 'New Application',
      appliedAt: new Date().toISOString()
    };
    setFashionApplications((prev) => [newApp, ...prev]);
    return generatedId;
  };

  const updateFashionAppStatus = (
    appId: string,
    status: FashionApplicationStatus,
    adminNotes?: string,
    supportProvided?: string,
    reviewedBy?: string
  ) => {
    setFashionApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              status,
              ...(adminNotes !== undefined && { adminNotes }),
              ...(supportProvided !== undefined && { supportProvided }),
              ...(reviewedBy !== undefined && { reviewedBy })
            }
          : app
      )
    );
  };

  const deleteFashionApplication = (appId: string) => {
    setFashionApplications((prev) => prev.filter((app) => app.id !== appId));
  };

  const addFashionBeneficiary = (data: Omit<FashionBeneficiaryUnit, 'id' | 'beneficiaryId'>): string => {
    const benId = `KOTA-BEN-FD-${String(Math.floor(100 + Math.random() * 900))}`;
    const newBen: FashionBeneficiaryUnit = {
      ...data,
      id: `ben-fd-${Date.now()}`,
      beneficiaryId: benId
    };
    setFashionBeneficiaries((prev) => [newBen, ...prev]);
    return benId;
  };

  const updateFashionBeneficiary = (benId: string, updates: Partial<FashionBeneficiaryUnit>) => {
    setFashionBeneficiaries((prev) =>
      prev.map((b) => (b.id === benId ? { ...b, ...updates } : b))
    );
  };

  const deleteFashionBeneficiary = (benId: string) => {
    setFashionBeneficiaries((prev) => prev.filter((b) => b.id !== benId));
  };

  const addFashionAnnouncement = (data: Omit<FashionAnnouncement, 'id'>) => {
    const newAnn: FashionAnnouncement = {
      ...data,
      id: `ann-fd-${Date.now()}`
    };
    setFashionAnnouncements((prev) => [newAnn, ...prev]);
  };

  const deleteFashionAnnouncement = (annId: string) => {
    setFashionAnnouncements((prev) => prev.filter((a) => a.id !== annId));
  };

  const openFashionPortal = (tab?: string) => {
    setActivePortalId('kota_fashion_design');
    if (tab) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: tab }));
      }, 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Siona Pharmacy - National Self-Employment Project methods
  const submitSionaApplication = (
    data: Omit<SionaPharmacyApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const appId = `KOTA-SP-2026-${randomSuffix}`;
    const newApp: SionaPharmacyApplication = {
      ...data,
      id: `siona-app-${Date.now()}`,
      applicationId: appId,
      status: 'New Application',
      appliedAt: new Date().toISOString()
    };
    setSionaApplications((prev) => [newApp, ...prev]);
    return appId;
  };

  const updateSionaAppStatus = (
    appId: string,
    status: SionaPharmacyStatus,
    adminNotes?: string,
    assignedTeam?: string,
    reviewedBy?: string
  ) => {
    setSionaApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              status,
              ...(adminNotes !== undefined && { adminNotes }),
              ...(assignedTeam !== undefined && { assignedStateTeam: assignedTeam }),
              ...(reviewedBy !== undefined && { reviewedBy })
            }
          : app
      )
    );
  };

  const deleteSionaApplication = (appId: string) => {
    setSionaApplications((prev) => prev.filter((app) => app.id !== appId));
  };

  const addSionaOutlet = (data: Omit<SionaPharmacyOutlet, 'id'>): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const statePrefix = data.state.slice(0, 2).toUpperCase() || 'IND';
    const generatedOutletId = data.outletId || `SIONA-MED-${statePrefix}-${randomCode}`;
    const newOutlet: SionaPharmacyOutlet = {
      ...data,
      id: `siona-outlet-${Date.now()}`,
      outletId: generatedOutletId
    };
    setSionaOutlets((prev) => [newOutlet, ...prev]);
    return generatedOutletId;
  };

  const updateSionaOutlet = (outletId: string, updates: Partial<SionaPharmacyOutlet>) => {
    setSionaOutlets((prev) =>
      prev.map((o) => (o.id === outletId ? { ...o, ...updates } : o))
    );
  };

  const deleteSionaOutlet = (outletId: string) => {
    setSionaOutlets((prev) => prev.filter((o) => o.id !== outletId));
  };

  const addSionaAnnouncement = (data: Omit<SionaPharmacyAnnouncement, 'id'>) => {
    const newAnn: SionaPharmacyAnnouncement = {
      ...data,
      id: `ann-sp-${Date.now()}`
    };
    setSionaAnnouncements((prev) => [newAnn, ...prev]);
  };

  const deleteSionaAnnouncement = (annId: string) => {
    setSionaAnnouncements((prev) => prev.filter((a) => a.id !== annId));
  };

  const openSionaPortal = (tab?: string) => {
    setActivePortalId('siona_pharmacy');
    if (tab) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: tab }));
      }, 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Kota Leather & Footwear methods
  const submitLeatherApplication = (
    data: Omit<LeatherFootwearApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const appId = `KOTA-LEATH-2026-${randomSuffix}`;
    const newApp: LeatherFootwearApplication = {
      ...data,
      id: `leath-app-${Date.now()}`,
      applicationId: appId,
      status: 'New Application',
      appliedAt: new Date().toISOString()
    };
    setLeatherApplications((prev) => [newApp, ...prev]);
    return appId;
  };

  const updateLeatherAppStatus = (
    appId: string,
    status: LeatherFootwearStatus,
    adminNotes?: string,
    assignedOfficer?: string,
    supportProvided?: string
  ) => {
    setLeatherApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              status,
              ...(adminNotes !== undefined && { adminNotes }),
              ...(assignedOfficer !== undefined && { assignedOfficer }),
              ...(supportProvided !== undefined && { supportProvided })
            }
          : app
      )
    );
  };

  const deleteLeatherApplication = (appId: string) => {
    setLeatherApplications((prev) => prev.filter((app) => app.id !== appId));
  };

  const addLeatherUnit = (
    data: Omit<LeatherBusinessUnit, 'id' | 'businessId'> & { businessId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const statePrefix = data.state.slice(0, 2).toUpperCase() || 'IND';
    const generatedUnitId = data.businessId || `KOTA-UNIT-${statePrefix}-${randomCode}`;
    const newUnit: LeatherBusinessUnit = {
      ...data,
      id: `leath-unit-${Date.now()}`,
      businessId: generatedUnitId
    };
    setLeatherUnits((prev) => [newUnit, ...prev]);
    return generatedUnitId;
  };

  const updateLeatherUnit = (unitId: string, updates: Partial<LeatherBusinessUnit>) => {
    setLeatherUnits((prev) =>
      prev.map((u) => (u.id === unitId ? { ...u, ...updates } : u))
    );
  };

  const deleteLeatherUnit = (unitId: string) => {
    setLeatherUnits((prev) => prev.filter((u) => u.id !== unitId));
  };

  const openLeatherPortal = (tab?: string) => {
    setActivePortalId('kota_leather_and_footwear');
    if (tab) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: tab }));
      }, 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Kota Gems & Jewellery methods
  const submitGemsApplication = (
    data: Omit<GemsJewelleryApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const appId = `KOTA-GEMS-2026-${randomSuffix}`;
    const newApp: GemsJewelleryApplication = {
      ...data,
      id: `gems-app-${Date.now()}`,
      applicationId: appId,
      status: 'New Application',
      appliedAt: new Date().toISOString()
    };
    setGemsApplications((prev) => [newApp, ...prev]);
    return appId;
  };

  const updateGemsAppStatus = (
    appId: string,
    status: GemsJewelleryStatus,
    adminNotes?: string,
    assignedManagement?: string,
    matchedInvestorId?: string
  ) => {
    setGemsApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              status,
              ...(adminNotes !== undefined && { adminNotes }),
              ...(assignedManagement !== undefined && { assignedManagement }),
              ...(matchedInvestorId !== undefined && { matchedInvestorId })
            }
          : app
      )
    );
  };

  const deleteGemsApplication = (appId: string) => {
    setGemsApplications((prev) => prev.filter((app) => app.id !== appId));
  };

  const addGemsInvestor = (
    data: Omit<GemsInvestor, 'id' | 'investorId'> & { investorId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const invId = data.investorId || `INV-2026-${randomCode}`;
    const newInv: GemsInvestor = {
      ...data,
      id: `inv-${Date.now()}`,
      investorId: invId
    };
    setGemsInvestors((prev) => [newInv, ...prev]);
    return invId;
  };

  const addGemsOutlet = (
    data: Omit<GemsOutlet, 'id' | 'outletId'> & { outletId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const outId = data.outletId || `KGJ-OUT-${randomCode}`;
    const newOut: GemsOutlet = {
      ...data,
      id: `out-${Date.now()}`,
      outletId: outId
    };
    setGemsOutlets((prev) => [newOut, ...prev]);
    return outId;
  };

  const openGemsPortal = (tab?: string) => {
    setActivePortalId('kota_gems_and_jewellery');
    if (tab) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: tab }));
      }, 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Kota Food Court methods
  const submitFoodCourtApplication = (
    data: Omit<FoodCourtApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const appId = `KOTA-FOOD-2026-${randomSuffix}`;
    const newApp: FoodCourtApplication = {
      ...data,
      id: `food-app-${Date.now()}`,
      applicationId: appId,
      status: 'New Application',
      appliedAt: new Date().toISOString()
    };
    setFoodCourtApplications((prev) => [newApp, ...prev]);
    return appId;
  };

  const updateFoodCourtAppStatus = (
    appId: string,
    status: FoodCourtStatus,
    adminNotes?: string,
    trainingBatch?: string,
    assessmentResult?: string,
    assignedOfficer?: string
  ) => {
    setFoodCourtApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              status,
              ...(adminNotes !== undefined && { adminNotes }),
              ...(trainingBatch !== undefined && { trainingBatch }),
              ...(assessmentResult !== undefined && { assessmentResult }),
              ...(assignedOfficer !== undefined && { assignedOfficer })
            }
          : app
      )
    );
  };

  const deleteFoodCourtApplication = (appId: string) => {
    setFoodCourtApplications((prev) => prev.filter((app) => app.id !== appId));
  };

  const addFoodCourtTraining = (
    data: Omit<FoodCourtTrainingRecord, 'id' | 'trainingId'> & { trainingId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const trnId = data.trainingId || `TRN-KFC-${randomCode}`;
    const newTrn: FoodCourtTrainingRecord = {
      ...data,
      id: `trn-${Date.now()}`,
      trainingId: trnId
    };
    setFoodCourtTrainings((prev) => [newTrn, ...prev]);
    return trnId;
  };

  const addFoodCourtOutlet = (
    data: Omit<FoodCourtOutlet, 'id' | 'outletId'> & { outletId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const outId = data.outletId || `KFC-MDL-${randomCode}`;
    const newOut: FoodCourtOutlet = {
      ...data,
      id: `out-${Date.now()}`,
      outletId: outId
    };
    setFoodCourtOutlets((prev) => [newOut, ...prev]);
    return outId;
  };

  const openFoodCourtPortal = (tab?: string) => {
    setActivePortalId('kota_food_court');
    if (tab) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: tab }));
      }, 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Kota Brick Industry methods
  const submitBrickApplication = (
    data: Omit<BrickIndustryApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const appId = `KOTA-BRICK-2026-${randomSuffix}`;
    const newApp: BrickIndustryApplication = {
      ...data,
      id: `brick-app-${Date.now()}`,
      applicationId: appId,
      status: 'New Application',
      appliedAt: new Date().toISOString()
    };
    setBrickApplications((prev) => [newApp, ...prev]);
    return appId;
  };

  const updateBrickAppStatus = (
    appId: string,
    status: BrickIndustryStatus,
    adminNotes?: string,
    investorDiscussionNotes?: string,
    feasibilityRating?: string,
    assignedOfficer?: string
  ) => {
    setBrickApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              status,
              ...(adminNotes !== undefined && { adminNotes }),
              ...(investorDiscussionNotes !== undefined && { investorDiscussionNotes }),
              ...(feasibilityRating !== undefined && { feasibilityRating }),
              ...(assignedOfficer !== undefined && { assignedOfficer })
            }
          : app
      )
    );
  };

  const deleteBrickApplication = (appId: string) => {
    setBrickApplications((prev) => prev.filter((app) => app.id !== appId));
  };

  const addBrickInvestment = (
    data: Omit<BrickInvestmentRecord, 'id' | 'recordId'> & { recordId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const recId = data.recordId || `INV-BRK-${randomCode}`;
    const newRec: BrickInvestmentRecord = {
      ...data,
      id: `inv-${Date.now()}`,
      recordId: recId
    };
    setBrickInvestments((prev) => [newRec, ...prev]);
    return recId;
  };

  const addBrickUnit = (
    data: Omit<BrickManufacturingUnit, 'id' | 'unitId'> & { unitId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const unitId = data.unitId || `KBI-UNIT-${randomCode}`;
    const newUnit: BrickManufacturingUnit = {
      ...data,
      id: `unit-${Date.now()}`,
      unitId: unitId
    };
    setBrickUnits((prev) => [newUnit, ...prev]);
    return unitId;
  };

  const openBrickPortal = (tab?: string) => {
    setActivePortalId('brick_industries');
    if (tab) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: tab }));
      }, 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Kota Travels Transport Requirements methods
  const submitTransportBooking = (
    data: Omit<TransportRequirementBooking, 'id' | 'requestId' | 'status' | 'submittedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const reqId = `KOTA-TRV-REQ-2026-${randomSuffix}`;
    const newReq: TransportRequirementBooking = {
      ...data,
      id: `trv-req-${Date.now()}`,
      requestId: reqId,
      status: 'Request Submitted',
      submittedAt: new Date().toISOString()
    };
    setTransportBookings((prev) => [newReq, ...prev]);
    return reqId;
  };

  const updateTransportBookingStatus = (
    id: string,
    status: TransportBookingStatus,
    details?: Partial<TransportRequirementBooking>
  ) => {
    setTransportBookings((prev) =>
      prev.map((item) =>
        item.id === id || item.requestId === id
          ? {
              ...item,
              status,
              ...(details || {})
            }
          : item
      )
    );
  };

  const deleteTransportBooking = (id: string) => {
    setTransportBookings((prev) => prev.filter((item) => item.id !== id && item.requestId !== id));
  };

  const addTravelVehicleOwner = (
    data: Omit<TravelVehicleOwner, 'id' | 'ownerId'> & { ownerId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const ownerId = data.ownerId || `TRV-OWN-${randomCode}`;
    const newOwner: TravelVehicleOwner = {
      ...data,
      id: `own-${Date.now()}`,
      ownerId
    };
    setTravelVehicleOwners((prev) => [newOwner, ...prev]);
    return ownerId;
  };

  const addRegisteredAgency = (
    data: Omit<RegisteredTravelAgency, 'id' | 'agencyId'> & { agencyId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const agencyId = data.agencyId || `TRV-AGN-${randomCode}`;
    const newAgency: RegisteredTravelAgency = {
      ...data,
      id: `agn-${Date.now()}`,
      agencyId
    };
    setRegisteredAgencies((prev) => [newAgency, ...prev]);
    return agencyId;
  };

  const openTravelPortal = (tab?: string) => {
    setActivePortalId('kota_travel_agency');
    if (tab) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: tab }));
      }, 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Victoria Global School methods
  const submitVGSTeacherApplication = (
    data: Omit<VGSTeacherApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const appId = `VGS-TCH-2026-${randomSuffix}`;
    const newApp: VGSTeacherApplication = {
      ...data,
      id: `vgs-tch-${Date.now()}`,
      applicationId: appId,
      status: 'New Application',
      appliedAt: new Date().toISOString()
    };
    setVgsTeacherApplications((prev) => [newApp, ...prev]);
    return appId;
  };

  const updateVGSTeacherAppStatus = (
    id: string,
    status: VGSApplicationStatus,
    details?: Partial<VGSTeacherApplication>
  ) => {
    setVgsTeacherApplications((prev) =>
      prev.map((app) =>
        app.id === id || app.applicationId === id
          ? {
              ...app,
              status,
              ...(details || {})
            }
          : app
      )
    );
  };

  const deleteVGSTeacherApplication = (id: string) => {
    setVgsTeacherApplications((prev) => prev.filter((app) => app.id !== id && app.applicationId !== id));
  };

  const submitVGSStaffApplication = (
    data: Omit<VGSStaffApplication, 'id' | 'applicationId' | 'status' | 'appliedAt'>
  ): string => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const appId = `VGS-STF-2026-${randomSuffix}`;
    const newApp: VGSStaffApplication = {
      ...data,
      id: `vgs-stf-${Date.now()}`,
      applicationId: appId,
      status: 'New Application',
      appliedAt: new Date().toISOString()
    };
    setVgsStaffApplications((prev) => [newApp, ...prev]);
    return appId;
  };

  const updateVGSStaffAppStatus = (
    id: string,
    status: VGSApplicationStatus,
    details?: Partial<VGSStaffApplication>
  ) => {
    setVgsStaffApplications((prev) =>
      prev.map((app) =>
        app.id === id || app.applicationId === id
          ? {
              ...app,
              status,
              ...(details || {})
            }
          : app
      )
    );
  };

  const deleteVGSStaffApplication = (id: string) => {
    setVgsStaffApplications((prev) => prev.filter((app) => app.id !== id && app.applicationId !== id));
  };

  const addVGSSchoolProposal = (
    data: Omit<VGSSchoolProposal, 'id' | 'schoolId'> & { schoolId?: string }
  ): string => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    const schoolId = data.schoolId || `VGS-GP-${randomCode}`;
    const newProposal: VGSSchoolProposal = {
      ...data,
      id: `prop-${Date.now()}`,
      schoolId
    };
    setVgsSchoolProposals((prev) => [newProposal, ...prev]);
    return schoolId;
  };

  const updateVGSSchoolProposal = (id: string, updates: Partial<VGSSchoolProposal>) => {
    setVgsSchoolProposals((prev) =>
      prev.map((prop) => (prop.id === id || prop.schoolId === id ? { ...prop, ...updates } : prop))
    );
  };

  const openVictoriaSchoolPortal = (tab?: string) => {
    setActivePortalId('victoria_global_educational_society');
    if (tab) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: tab }));
      }, 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // =========================================================================
  // INDIA-WIDE GEOGRAPHICAL DROPDOWN SYSTEM (Common across all circles)
  // =========================================================================
  const [selectedGeography, setSelectedGeographyState] = useState<SelectedGeography>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SELECTED_GEOGRAPHY);
      return saved ? JSON.parse(saved) : { state: '', parliamentaryConstituency: '', assemblyConstituency: '', taluka: '' };
    } catch (e) {
      return { state: '', parliamentaryConstituency: '', assemblyConstituency: '', taluka: '' };
    }
  });

  const [allStatesData, setAllStatesData] = useState<IndianStateData[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GEOGRAPHICAL_MASTER);
      return saved ? JSON.parse(saved) : INDIAN_STATES;
    } catch (e) {
      return INDIAN_STATES;
    }
  });

  const setSelectedGeography = (
    updates: Partial<SelectedGeography> | ((prev: SelectedGeography) => SelectedGeography)
  ) => {
    setSelectedGeographyState((prev) => {
      let next: SelectedGeography;
      if (typeof updates === 'function') {
        next = updates(prev);
      } else {
        next = { ...prev, ...updates };

        // Cascading Interconnected Reset Logic:
        // 1. If State changes, clear Parliamentary Constituency, Assembly Constituency, and Taluka/Block/Mandal
        if (updates.state !== undefined && updates.state !== prev.state) {
          next.parliamentaryConstituency = '';
          next.assemblyConstituency = '';
          next.taluka = '';
        }
        // 2. If Parliamentary Constituency changes, clear Assembly Constituency and Taluka/Block/Mandal
        else if (
          updates.parliamentaryConstituency !== undefined &&
          updates.parliamentaryConstituency !== prev.parliamentaryConstituency
        ) {
          next.assemblyConstituency = '';
          next.taluka = '';
        }
        // 3. If Assembly Constituency changes, clear Taluka/Block/Mandal
        else if (
          updates.assemblyConstituency !== undefined &&
          updates.assemblyConstituency !== prev.assemblyConstituency
        ) {
          next.taluka = '';
        }
      }

      try {
        localStorage.setItem(STORAGE_KEYS.SELECTED_GEOGRAPHY, JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const clearGeography = () => {
    const empty: SelectedGeography = {
      state: '',
      parliamentaryConstituency: '',
      assemblyConstituency: '',
      taluka: ''
    };
    setSelectedGeographyState(empty);
    try {
      localStorage.setItem(STORAGE_KEYS.SELECTED_GEOGRAPHY, JSON.stringify(empty));
    } catch (e) {}
  };

  const updateGeographyRecord = (updatedState: IndianStateData) => {
    setAllStatesData((prev) => {
      const next = prev.map((s) => (s.code === updatedState.code ? updatedState : s));
      try {
        localStorage.setItem(STORAGE_KEYS.GEOGRAPHICAL_MASTER, JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const addGeographyRecord = (newState: IndianStateData) => {
    setAllStatesData((prev) => {
      const next = [...prev.filter((s) => s.code !== newState.code), newState];
      try {
        localStorage.setItem(STORAGE_KEYS.GEOGRAPHICAL_MASTER, JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const deleteGeographyRecord = (stateCode: string) => {
    setAllStatesData((prev) => {
      const next = prev.filter((s) => s.code !== stateCode);
      try {
        localStorage.setItem(STORAGE_KEYS.GEOGRAPHICAL_MASTER, JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const resetGeographyToMaster = () => {
    setAllStatesData(INDIAN_STATES);
    try {
      localStorage.removeItem(STORAGE_KEYS.GEOGRAPHICAL_MASTER);
    } catch (e) {}
  };

  return (
    <AppContext.Provider
      value={{
        tiles,
        bannerImage: bannerConfig.image,
        bannerLink: bannerConfig.link,
        bannerActive: bannerConfig.active,
        updateTile,
        updateBanner,
        resetToDefaults,
        activePortalId,
        openPortal,
        closePortal,
        openLandPortal,
        selectedLandProposalType,
        setSelectedLandProposalType,
        isAdminLoggedIn,
        loginAdmin,
        logoutAdmin,
        applications,
        approvedPartners,
        agreements,
        agreementTemplates,
        submitApplication,
        approveApplication,
        rejectApplication,
        setApplicationPending,
        updateAgreementStatus,
        updateAgreementTemplate,
        landApplications,
        landMisconductReports,
        submitLandApplication,
        updateLandApplicationStatus,
        submitLandMisconductReport,
        updateMisconductReportStatus,
        miniStoreApplications,
        submitMiniStoreApplication,
        updateMiniStoreAppStatus,
        deleteMiniStoreApplication,
        selectedRegistrationCategory,
        setSelectedRegistrationCategory,
        openMiniStoreRegistration,
        openMiniStorePortal,
        manpowerApplications,
        manpowerVacancies,
        selectedManpowerCategory,
        setSelectedManpowerCategory,
        submitManpowerApplication,
        updateManpowerAppStatus,
        deleteManpowerApplication,
        addManpowerVacancy,
        updateManpowerVacancy,
        deleteManpowerVacancy,
        openManpowerPortal,
        mfgCategories,
        mfgProducts,
        mfgMDProfile,
        mfgTeam,
        mfgLocations,
        mfgApplications,
        mfgEnquiries,
        selectedMfgCategory,
        setSelectedMfgCategory,
        selectedMfgRegCategory,
        setSelectedMfgRegCategory,
        submitMfgApplication,
        updateMfgAppStatus,
        deleteMfgApplication,
        submitMfgEnquiry,
        updateMfgEnquiryStatus,
        deleteMfgEnquiry,
        updateMfgMDProfile,
        addMfgCategory,
        updateMfgCategory,
        deleteMfgCategory,
        addMfgProduct,
        updateMfgProduct,
        deleteMfgProduct,
        addMfgTeamMember,
        updateMfgTeamMember,
        deleteMfgTeamMember,
        addMfgLocation,
        updateMfgLocation,
        deleteMfgLocation,
        openMfgPortal,
        fashionApplications,
        fashionBeneficiaries,
        fashionAnnouncements,
        submitFashionApplication,
        updateFashionAppStatus,
        deleteFashionApplication,
        addFashionBeneficiary,
        updateFashionBeneficiary,
        deleteFashionBeneficiary,
        addFashionAnnouncement,
        deleteFashionAnnouncement,
        openFashionPortal,
        sionaApplications,
        sionaOutlets,
        sionaAnnouncements,
        submitSionaApplication,
        updateSionaAppStatus,
        deleteSionaApplication,
        addSionaOutlet,
        updateSionaOutlet,
        deleteSionaOutlet,
        addSionaAnnouncement,
        deleteSionaAnnouncement,
        openSionaPortal,
        leatherApplications,
        leatherUnits,
        submitLeatherApplication,
        updateLeatherAppStatus,
        deleteLeatherApplication,
        addLeatherUnit,
        updateLeatherUnit,
        deleteLeatherUnit,
        openLeatherPortal,
        gemsApplications,
        gemsInvestors,
        gemsOutlets,
        submitGemsApplication,
        updateGemsAppStatus,
        deleteGemsApplication,
        addGemsInvestor,
        addGemsOutlet,
        openGemsPortal,
        foodCourtApplications,
        foodCourtTrainings,
        foodCourtOutlets,
        submitFoodCourtApplication,
        updateFoodCourtAppStatus,
        deleteFoodCourtApplication,
        addFoodCourtTraining,
        addFoodCourtOutlet,
        openFoodCourtPortal,
        brickApplications,
        brickInvestments,
        brickUnits,
        submitBrickApplication,
        updateBrickAppStatus,
        deleteBrickApplication,
        addBrickInvestment,
        addBrickUnit,
        openBrickPortal,
        transportBookings,
        travelVehicleOwners,
        registeredAgencies,
        submitTransportBooking,
        updateTransportBookingStatus,
        deleteTransportBooking,
        addTravelVehicleOwner,
        addRegisteredAgency,
        openTravelPortal,
        vgsTeacherApplications,
        vgsStaffApplications,
        vgsSchoolProposals,
        submitVGSTeacherApplication,
        updateVGSTeacherAppStatus,
        deleteVGSTeacherApplication,
        submitVGSStaffApplication,
        updateVGSStaffAppStatus,
        deleteVGSStaffApplication,
        addVGSSchoolProposal,
        updateVGSSchoolProposal,
        openVictoriaSchoolPortal,
        companyConfigs,
        updateCompanyConfig,
        viewAgreement,
        setViewAgreement,
        selectedGeography,
        setSelectedGeography,
        clearGeography,
        allStatesData,
        updateGeographyRecord,
        addGeographyRecord,
        deleteGeographyRecord,
        resetGeographyToMaster
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
