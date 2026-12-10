import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  PartnerCategory,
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
  SelectedGeography,
  NgoApplication,
  ApprovedNgo,
  InAppNotification,
  AdminAuditLog,
  RegistrationWorkflowStatus,
  SecondPartySubmission,
  PublicTeamMember
} from '../types';
import { buildPublicTeamMembers } from '../utils/publicOurTeam';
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
import { apiUrl } from '../utils/apiConfig';
import { tryReadJsonResponse } from '../utils/safeJson';
import { WhatsAppNotificationEventType } from '../utils/whatsappHelper';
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

export interface RegionalAdminPermissions {
  canViewRegionalWhatsApp: boolean;
  canManageGeoRules: boolean;
  canSendRegionalBroadcast: boolean;
  canDispatchRegionalAlerts: boolean;
  canRetryWhatsAppLogs: boolean;
  canViewScopedApplications: boolean;
  canVerifyJurisdictionRecords: boolean;
  canViewJurisdictionReports: boolean;
}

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

  // Admin authentication (strictly verified against server session; zero client hardcoded credentials)
  isAdminLoggedIn: boolean;
  kectMainAdminActive: boolean;
  setKectMainAdminActive: (active: boolean) => void;
  logoutAdmin: () => Promise<void>;
  mainAdminServerToken: string | null;
  mainAdminServerName: string | null;
  adminUsername: string | null;
  adminServerRole: 'main_admin' | 'state_admin' | 'district_admin' | null;
  adminAssignedState: string | null;
  adminAssignedDistrict: string | null;
  adminSessionExpiresAt: string | null;
  adminMfaEnabled: boolean;
  adminPermissions: RegionalAdminPermissions | null;
  setMainAdminServerSession: (
    session: {
      token: string;
      displayName: string;
      username?: string | null;
      role?: 'main_admin' | 'state_admin' | 'district_admin';
      assignedState?: string | null;
      assignedDistrict?: string | null;
      expiresAt?: string | null;
      mfaEnabled?: boolean;
      permissions?: RegionalAdminPermissions | null;
    } | null
  ) => void;
  dispatchAdminWhatsAppStatus: (payload: {
    applicationId: string;
    applicantName: string;
    whatsapp?: string;
    mobile?: string;
    eventType: WhatsAppNotificationEventType;
    statusLabel: string;
    categoryLabel?: string;
    state: string;
    district?: string;
    mandal?: string;
    village?: string;
    note?: string;
    assumeConsentIfMissing?: boolean;
  }) => Promise<{ id?: string; deliveryStatus?: string; providerResponse?: string } | null>;
  kotaGroupDb02SyncInfo: {
    syncedAt?: string | null;
    upsertedCount?: number;
    counts?: Record<string, number>;
  } | null;
  syncToKotaGroupDb02: (
    overrideToken?: string
  ) => Promise<{ synced: boolean; upsertedCount?: number; counts?: Record<string, number>; error?: string }>;

  // Partner & NGO registrations & approval workflow
  applications: PartnerApplication[];
  approvedPartners: ApprovedPartner[];
  agreements: PartnerAgreement[];
  agreementTemplates: Record<string, string>;
  ngoApplications: NgoApplication[];
  approvedNgos: ApprovedNgo[];
  publicTeamMembers: PublicTeamMember[];
  notifications: InAppNotification[];
  auditLogs: AdminAuditLog[];
  buildGeographicalCircleId: (
    category: PartnerCategory,
    geo: { state: string; parliamentaryConstituency?: string; assemblyConstituency?: string; taluka?: string }
  ) => string;
  checkDuplicateCircle: (
    category: PartnerCategory,
    geo: { state: string; parliamentaryConstituency?: string; assemblyConstituency?: string; taluka?: string }
  ) => { isDuplicate: boolean; existingRecordType?: 'approved' | 'pending'; circleId: string; ownerName?: string };
  submitApplication: (appData: Omit<PartnerApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>) => string;
  approveApplication: (appId: string, customPartnerId?: string) => { partnerId: string; agreementId: string };
  rejectApplication: (appId: string, reason?: string) => void;
  setApplicationPending: (appId: string) => void;
  updatePartnerWorkflowStatus: (appId: string, workflowStatus: RegistrationWorkflowStatus) => void;
  submitNgoApplication: (data: Omit<NgoApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>) => string;
  approveNgoApplication: (ngoAppId: string) => { ngoId: string; agreementId: string };
  rejectNgoApplication: (ngoAppId: string, reason?: string) => void;
  addApprovedNgoDirect: (data: Omit<ApprovedNgo, 'id' | 'ngoId' | 'approvedDate'>) => string;
  updateApprovedNgo: (id: string, updates: Partial<ApprovedNgo>) => void;
  addApprovedPartnerDirect: (data: Omit<ApprovedPartner, 'id' | 'partnerId' | 'approvedDate'>) => string;
  updateApprovedPartner: (id: string, updates: Partial<ApprovedPartner>) => void;
  updateAgreementStatus: (agreementId: string, status: PartnerAgreement['status']) => void;
  submitSecondPartyDetails: (agreementId: string, secondParty: SecondPartySubmission) => void;
  finalApproveAgreement: (agreementId: string, actorName?: string) => void;
  recordAgreementChannelEvent: (agreementId: string, event: string, channel?: 'whatsapp' | 'email' | 'link') => void;
  updateAgreementTemplate: (category: string, content: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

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
  GEOGRAPHICAL_MASTER: 'kota_group_geographical_master_v1',
  NGO_APPLICATIONS: 'kota_group_ngo_apps_v1',
  APPROVED_NGOS: 'kota_group_approved_ngos_v1',
  NOTIFICATIONS: 'kota_group_notifications_v1',
  AUDIT_LOGS: 'kota_group_audit_logs_v1'
};

function normalizeCompanyTiles(input: CompanyTile[]): CompanyTile[] {
  let parsed = Array.isArray(input) && input.length > 0 ? [...input] : [...INITIAL_TILES];
  if (!parsed.some((t) => t.id === 'kota_manufacturing_units')) {
    parsed = [...INITIAL_TILES];
  }
  // Exclude deleted legacy Circle No. 5 (kota_import_and_export)
  parsed = parsed.filter((t) => t.id !== 'kota_import_and_export');
  // Restore any missing default circles (e.g. indians_power or arian_trade_agency) from INITIAL_TILES
  const existingIds = new Set(parsed.map((t) => t.id));
  const missingDefaults = INITIAL_TILES.filter((defTile) => !existingIds.has(defTile.id));
  if (missingDefaults.length > 0) {
    parsed = [...parsed, ...missingDefaults];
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
    if (t.id === 'indians_power') {
      return {
        ...t,
        name: 'INDIANS POWER',
        image: '/assets/aistudio/indians_e095ca9e.jpeg',
        actionType: 'subportal',
        subPortalId: 'indians_power',
        targetUrl: undefined,
        isDirectApp: false,
        isActive: true
      };
    }
    if (t.id === 'kota_import_export_company') {
      return {
        ...t,
        name: 'KOTA IMPORT & EXPORT COMPANY',
        image: '/assets/aistudio/IMG-20261122-WA0008_8942c5c3.jpg',
        actionType: 'subportal',
        subPortalId: 'kota_import_export_company',
        isActive: true,
        order: 20
      };
    }
    if (t.id === 'nava_nidhi_multipurpose_ltd') {
      return { ...t, order: Math.max(t.order || 21, 21) };
    }
    return t;
  });
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize state from localStorage or fallback
  const [tiles, setTiles] = useState<CompanyTile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TILES);
    let parsed: CompanyTile[] = INITIAL_TILES;
    if (saved) {
      try {
        const loaded = JSON.parse(saved);
        if (Array.isArray(loaded) && loaded.length > 0) {
          parsed = loaded;
        }
      } catch {
        parsed = INITIAL_TILES;
      }
    }
    return normalizeCompanyTiles(parsed);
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

  // Strictly in React memory (never persisted to localStorage/sessionStorage)
  const [mainAdminServerToken, setMainAdminServerToken] = useState<string | null>(null);
  const [mainAdminServerName, setMainAdminServerName] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [adminServerRole, setAdminServerRole] = useState<
    'main_admin' | 'state_admin' | 'district_admin' | null
  >(null);
  const [adminAssignedState, setAdminAssignedState] = useState<string | null>(null);
  const [adminAssignedDistrict, setAdminAssignedDistrict] = useState<string | null>(null);
  const [adminSessionExpiresAt, setAdminSessionExpiresAt] = useState<string | null>(null);
  const [adminMfaEnabled, setAdminMfaEnabled] = useState<boolean>(false);
  const [adminPermissions, setAdminPermissions] = useState<RegionalAdminPermissions | null>(null);
  const [kectMainAdminActive, setKectMainAdminActive] = useState<boolean>(false);

  const isAdminLoggedIn = Boolean(mainAdminServerToken && adminServerRole === 'main_admin');

  const setMainAdminServerSession = (
    session: {
      token: string;
      displayName: string;
      username?: string | null;
      role?: 'main_admin' | 'state_admin' | 'district_admin';
      assignedState?: string | null;
      assignedDistrict?: string | null;
      expiresAt?: string | null;
      mfaEnabled?: boolean;
      permissions?: RegionalAdminPermissions | null;
    } | null
  ) => {
    if (session) {
      setMainAdminServerToken(session.token);
      setMainAdminServerName(session.displayName);
      setAdminUsername(session.username || null);
      setAdminServerRole(session.role || 'main_admin');
      setAdminAssignedState(session.assignedState || null);
      setAdminAssignedDistrict(session.assignedDistrict || null);
      setAdminSessionExpiresAt(session.expiresAt || null);
      setAdminMfaEnabled(Boolean(session.mfaEnabled));
      setAdminPermissions(session.permissions || null);
    } else {
      setMainAdminServerToken(null);
      setMainAdminServerName(null);
      setAdminUsername(null);
      setAdminServerRole(null);
      setAdminAssignedState(null);
      setAdminAssignedDistrict(null);
      setAdminSessionExpiresAt(null);
      setAdminMfaEnabled(false);
      setAdminPermissions(null);
    }
  };

  const [applications, setApplications] = useState<PartnerApplication[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.APPLICATIONS);
    const parsed: PartnerApplication[] = saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
    return parsed.filter((item) => item.companyId !== 'indians_power');
  });

  const [approvedPartners, setApprovedPartners] = useState<ApprovedPartner[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PARTNERS);
    const parsed: ApprovedPartner[] = saved ? JSON.parse(saved) : INITIAL_APPROVED_PARTNERS;
    return parsed.filter((item) => item.companyId !== 'indians_power');
  });

  const [agreements, setAgreements] = useState<PartnerAgreement[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AGREEMENTS);
    const parsed: PartnerAgreement[] = saved ? JSON.parse(saved) : INITIAL_AGREEMENTS;
    return parsed.filter((item) => item.companyId !== 'indians_power');
  });

  const [companyConfigs, setCompanyConfigs] = useState<Record<string, SubCompanyConfig>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CONFIGS);
    let parsedConfigs: Record<string, SubCompanyConfig> = {};
    if (saved) {
      try {
        const loaded = JSON.parse(saved);
        if (loaded && typeof loaded === 'object') {
          parsedConfigs = loaded;
        }
      } catch {
        parsedConfigs = {};
      }
    }
    const initial: Record<string, SubCompanyConfig> = {
      ...SUB_COMPANIES_DATA,
      ...parsedConfigs
    };
    initial.indians_power = SUB_COMPANIES_DATA.indians_power;
    if (initial?.kota_construction_and_infra) {
      if (!initial.kota_construction_and_infra.heroBackgroundImage) {
        initial.kota_construction_and_infra.heroBackgroundImage = '/assets/aistudio/WhatsApp_Image_2026-11-02_at_5.30.27_PM_d0bca227.jpeg';
      }
      initial.kota_construction_and_infra.logoImage = '/assets/aistudio/logo__constraction_81dd36b5.jpeg';
      if (
        !initial.kota_construction_and_infra.founder ||
        initial.kota_construction_and_infra.founder.name === 'Kota Narasimha Murthy' ||
        initial.kota_construction_and_infra.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.kota_construction_and_infra.founder = SUB_COMPANIES_DATA.kota_construction_and_infra.founder;
      }
      if (
        !initial.kota_construction_and_infra.aboutText?.trim() ||
        !initial.kota_construction_and_infra.aboutText.includes('Mrs. Ommi Mani')
      ) {
        initial.kota_construction_and_infra.aboutText = SUB_COMPANIES_DATA.kota_construction_and_infra.aboutText;
      }
    }
    if (initial?.arian_trade_agency) {
      initial.arian_trade_agency.heroBackgroundImage = '/assets/aistudio/arian_836a0715.jpeg';
      initial.arian_trade_agency.logoImage = '/assets/aistudio/arian__2__2c1c8765.jpeg';
      if (
        !initial.arian_trade_agency.founder ||
        initial.arian_trade_agency.founder.name === 'Kota Narasimha Murthy' ||
        initial.arian_trade_agency.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.arian_trade_agency.founder = SUB_COMPANIES_DATA.arian_trade_agency.founder;
      }
      if (!initial.arian_trade_agency.aboutText?.trim()) {
        initial.arian_trade_agency.aboutText = SUB_COMPANIES_DATA.arian_trade_agency.aboutText;
      }
    }
    if (initial?.siona_pharmacy) {
      if (
        !initial.siona_pharmacy.founder ||
        initial.siona_pharmacy.founder.name === 'Kota Narasimha Murthy' ||
        initial.siona_pharmacy.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.siona_pharmacy.founder = SUB_COMPANIES_DATA.siona_pharmacy.founder;
      }
      if (
        !initial.siona_pharmacy.aboutText?.trim() ||
        !initial.siona_pharmacy.aboutText.includes('Mrs. S. Radha')
      ) {
        initial.siona_pharmacy.aboutText = SUB_COMPANIES_DATA.siona_pharmacy.aboutText;
      }
    }
    if (initial?.kota_manpower_and_security) {
      initial.kota_manpower_and_security.heroBackgroundImage = '/assets/aistudio/man_powar_cfbaf194.jpeg';
      if (
        !initial.kota_manpower_and_security.founder ||
        initial.kota_manpower_and_security.founder.name === 'Kota Narasimha Murthy' ||
        initial.kota_manpower_and_security.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.kota_manpower_and_security.founder = SUB_COMPANIES_DATA.kota_manpower_and_security.founder;
      }
      if (
        !initial.kota_manpower_and_security.aboutText?.trim() ||
        !initial.kota_manpower_and_security.aboutText.includes('Mrs. Pavani')
      ) {
        initial.kota_manpower_and_security.aboutText = SUB_COMPANIES_DATA.kota_manpower_and_security.aboutText;
      }
    }
    if (initial?.brick_industries) {
      initial.brick_industries.logoImage = '/assets/aistudio/brick-1__2__0d493900.jpeg';
      initial.brick_industries.heroBackgroundImage = '/assets/aistudio/brick-1__2__0d493900.jpeg';
      if (
        !initial.brick_industries.founder ||
        initial.brick_industries.founder.name === 'Kota Narasimha Murthy' ||
        initial.brick_industries.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.brick_industries.founder = SUB_COMPANIES_DATA.brick_industries.founder;
      }
      if (
        !initial.brick_industries.aboutText?.trim() ||
        !initial.brick_industries.aboutText.includes('Mrs. Suvarna Dadepogu')
      ) {
        initial.brick_industries.aboutText = SUB_COMPANIES_DATA.brick_industries.aboutText;
      }
    }
    if (initial?.kota_institute_of_health_and_medical_sciences) {
      initial.kota_institute_of_health_and_medical_sciences.logoImage = '/assets/aistudio/kota-8_0066320f.jpeg';
      initial.kota_institute_of_health_and_medical_sciences.heroBackgroundImage = '/assets/aistudio/kota-8_0066320f.jpeg';
      if (
        !initial.kota_institute_of_health_and_medical_sciences.founder ||
        initial.kota_institute_of_health_and_medical_sciences.founder.name === 'Kota Narasimha Murthy' ||
        initial.kota_institute_of_health_and_medical_sciences.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.kota_institute_of_health_and_medical_sciences.founder =
          SUB_COMPANIES_DATA.kota_institute_of_health_and_medical_sciences.founder;
      }
      if (
        !initial.kota_institute_of_health_and_medical_sciences.aboutText?.trim() ||
        !initial.kota_institute_of_health_and_medical_sciences.aboutText.includes('Mrs. Y. Priya Bhandavi')
      ) {
        initial.kota_institute_of_health_and_medical_sciences.aboutText =
          SUB_COMPANIES_DATA.kota_institute_of_health_and_medical_sciences.aboutText;
      }
    }
    if (!initial?.kota_manufacturing_units && SUB_COMPANIES_DATA.kota_manufacturing_units) {
      initial.kota_manufacturing_units = SUB_COMPANIES_DATA.kota_manufacturing_units;
    }
    if (initial?.kota_manufacturing_units) {
      initial.kota_manufacturing_units.logoImage = '/assets/aistudio/kota-5_79651f4c.jpeg';
      initial.kota_manufacturing_units.heroBackgroundImage = '/assets/aistudio/kota-7_1259023a.jpeg';
      if (
        !initial.kota_manufacturing_units.founder ||
        initial.kota_manufacturing_units.founder.name === 'Kota Narasimha Murthy' ||
        initial.kota_manufacturing_units.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.kota_manufacturing_units.founder = SUB_COMPANIES_DATA.kota_manufacturing_units.founder;
      }
      if (
        !initial.kota_manufacturing_units.aboutText?.trim() ||
        !initial.kota_manufacturing_units.aboutText.includes('BULASARA CHARUMATHI')
      ) {
        initial.kota_manufacturing_units.aboutText = SUB_COMPANIES_DATA.kota_manufacturing_units.aboutText;
      }
    }
    if (initial?.kota_fashion_design) {
      initial.kota_fashion_design.logoImage = '/assets/aistudio/kota10_78e25dbd.jpeg';
      initial.kota_fashion_design.heroBackgroundImage = '/assets/aistudio/fashion_1542059d.jpeg';
      if (
        !initial.kota_fashion_design.founder ||
        initial.kota_fashion_design.founder.name === 'Kota Narasimha Murthy' ||
        initial.kota_fashion_design.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.kota_fashion_design.founder = SUB_COMPANIES_DATA.kota_fashion_design.founder;
      }
      if (
        !initial.kota_fashion_design.aboutText?.trim() ||
        !initial.kota_fashion_design.aboutText.includes('Mrs. Asapu Naga Jagadeeswari')
      ) {
        initial.kota_fashion_design.aboutText = SUB_COMPANIES_DATA.kota_fashion_design.aboutText;
      }
    }
    if (!initial?.kota_courier_service && SUB_COMPANIES_DATA.kota_courier_service) {
      initial.kota_courier_service = SUB_COMPANIES_DATA.kota_courier_service;
    }
    if (initial?.kota_courier_service) {
      if (
        !initial.kota_courier_service.founder ||
        initial.kota_courier_service.founder.name === 'Kota Narasimha Murthy' ||
        initial.kota_courier_service.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.kota_courier_service.founder = SUB_COMPANIES_DATA.kota_courier_service.founder;
      }
      if (
        !initial.kota_courier_service.aboutText?.trim() ||
        !initial.kota_courier_service.aboutText.includes('Mrs. S. Manjula')
      ) {
        initial.kota_courier_service.aboutText = SUB_COMPANIES_DATA.kota_courier_service.aboutText;
      }
    }
    if (!initial?.kota_travel_agency && SUB_COMPANIES_DATA.kota_travel_agency) {
      initial.kota_travel_agency = SUB_COMPANIES_DATA.kota_travel_agency;
    }
    if (initial?.kota_travel_agency) {
      if (
        !initial.kota_travel_agency.founder ||
        initial.kota_travel_agency.founder.name === 'Kota Narasimha Murthy' ||
        initial.kota_travel_agency.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.kota_travel_agency.founder = SUB_COMPANIES_DATA.kota_travel_agency.founder;
      }
      if (
        !initial.kota_travel_agency.aboutText?.trim() ||
        !initial.kota_travel_agency.aboutText.includes('Mrs. Andugula Kumari')
      ) {
        initial.kota_travel_agency.aboutText = SUB_COMPANIES_DATA.kota_travel_agency.aboutText;
      }
    }
    if (!initial?.kota_gems_and_jewellery && SUB_COMPANIES_DATA.kota_gems_and_jewellery) {
      initial.kota_gems_and_jewellery = SUB_COMPANIES_DATA.kota_gems_and_jewellery;
    }
    if (initial?.kota_gems_and_jewellery) {
      if (
        !initial.kota_gems_and_jewellery.founder ||
        initial.kota_gems_and_jewellery.founder.name !== 'Mrs. Lakshmi' ||
        !initial.kota_gems_and_jewellery.founder.photoUrl?.includes('lakshmi_df072fcf') ||
        !initial.kota_gems_and_jewellery.founder.bioContent?.trim()
      ) {
        initial.kota_gems_and_jewellery.founder = SUB_COMPANIES_DATA.kota_gems_and_jewellery.founder;
      }
      if (
        !initial.kota_gems_and_jewellery.aboutText?.trim() ||
        !initial.kota_gems_and_jewellery.aboutText.includes('Mrs. Lakshmi')
      ) {
        initial.kota_gems_and_jewellery.aboutText = SUB_COMPANIES_DATA.kota_gems_and_jewellery.aboutText;
      }
    }
    if (!initial?.kota_leather_and_footwear && SUB_COMPANIES_DATA.kota_leather_and_footwear) {
      initial.kota_leather_and_footwear = SUB_COMPANIES_DATA.kota_leather_and_footwear;
    }
    if (initial?.kota_leather_and_footwear) {
      if (
        !initial.kota_leather_and_footwear.founder ||
        initial.kota_leather_and_footwear.founder.name === 'Kota Narasimha Murthy' ||
        initial.kota_leather_and_footwear.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.kota_leather_and_footwear.founder = SUB_COMPANIES_DATA.kota_leather_and_footwear.founder;
      }
      if (
        !initial.kota_leather_and_footwear.aboutText?.trim() ||
        !initial.kota_leather_and_footwear.aboutText.includes('Mrs. Grace Kamala')
      ) {
        initial.kota_leather_and_footwear.aboutText = SUB_COMPANIES_DATA.kota_leather_and_footwear.aboutText;
      }
    }
    if (!initial?.kota_food_court && SUB_COMPANIES_DATA.kota_food_court) {
      initial.kota_food_court = SUB_COMPANIES_DATA.kota_food_court;
    }
    if (initial?.kota_food_court) {
      if (
        !initial.kota_food_court.founder ||
        initial.kota_food_court.founder.name !== 'Mrs. Satyavathi' ||
        !initial.kota_food_court.founder.photoUrl?.includes('satya_a03bbbb7') ||
        !initial.kota_food_court.founder.bioContent?.trim()
      ) {
        initial.kota_food_court.founder = SUB_COMPANIES_DATA.kota_food_court.founder;
      }
    }
    if (!initial?.victoria_global_educational_society && SUB_COMPANIES_DATA.victoria_global_educational_society) {
      initial.victoria_global_educational_society = SUB_COMPANIES_DATA.victoria_global_educational_society;
    }
    if (initial?.victoria_global_educational_society) {
      if (
        !initial.victoria_global_educational_society.founder ||
        initial.victoria_global_educational_society.founder.name === 'Kota Narasimha Murthy' ||
        initial.victoria_global_educational_society.founder.photoUrl === '/assets/tiles/founder_kota_narasimha_murthy.jpg'
      ) {
        initial.victoria_global_educational_society.founder =
          SUB_COMPANIES_DATA.victoria_global_educational_society.founder;
      }
      if (
        !initial.victoria_global_educational_society.aboutText?.trim() ||
        !initial.victoria_global_educational_society.aboutText.includes('Mrs. Sumathi')
      ) {
        initial.victoria_global_educational_society.aboutText =
          SUB_COMPANIES_DATA.victoria_global_educational_society.aboutText;
      }
    }
    if (!initial?.kota_import_export_company && SUB_COMPANIES_DATA.kota_import_export_company) {
      initial.kota_import_export_company = SUB_COMPANIES_DATA.kota_import_export_company;
    }
    if (initial?.kota_import_and_export) {
      delete initial.kota_import_and_export;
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

  // NGO Applications, Approved NGOs, Notifications & Audit Logs
  const [ngoApplications, setNgoApplications] = useState<NgoApplication[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.NGO_APPLICATIONS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [approvedNgos, setApprovedNgos] = useState<ApprovedNgo[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.APPROVED_NGOS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [notifications, setNotifications] = useState<InAppNotification[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'notif-welcome',
              title: 'KOTA GROUP INDIA Mobile System Active',
              message:
                'Welcome to the official Kota Group India Mobile Portal (Partnership Firm Registration No. 29/2017). Submit NGO or Circle Partner applications under Registrations.',
              category: 'system',
              createdAt: new Date().toISOString(),
              read: false
            }
          ];
    } catch {
      return [];
    }
  });

  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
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
    try {
      localStorage.removeItem('kota_group_admin_auth_v1');
    } catch {}
  }, []);

  useEffect(() => {
    if (!mainAdminServerToken) return;
    let cancelled = false;
    const validateSession = async () => {
      if (adminSessionExpiresAt && new Date(adminSessionExpiresAt).getTime() <= Date.now()) {
        if (!cancelled) setMainAdminServerSession(null);
        return;
      }
      try {
        const resp = await fetch(apiUrl('/api/kect/admin/session'), {
          headers: { Authorization: `Bearer ${mainAdminServerToken}` }
        });
        if (!resp.ok) {
          if (!cancelled) setMainAdminServerSession(null);
          return;
        }
        const data = await tryReadJsonResponse<{ expiresAt?: string; mfaEnabled?: boolean }>(resp);
        if (!cancelled && data) {
          if (data.expiresAt) setAdminSessionExpiresAt(data.expiresAt);
          if (typeof data.mfaEnabled === 'boolean') setAdminMfaEnabled(data.mfaEnabled);
        }
      } catch {
        // Ignore transient offline errors; token remains checked on API requests
      }
    };
    const intervalId = window.setInterval(validateSession, 60000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [mainAdminServerToken, adminSessionExpiresAt]);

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NGO_APPLICATIONS, JSON.stringify(ngoApplications));
    } catch {}
  }, [ngoApplications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.APPROVED_NGOS, JSON.stringify(approvedNgos));
    } catch {}
  }, [approvedNgos]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    } catch {}
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs));
    } catch {}
  }, [auditLogs]);

  const logoutAdmin = async () => {
    const activeToken = mainAdminServerToken;
    setMainAdminServerSession(null);
    if (activeToken) {
      try {
        await fetch(apiUrl('/api/kect/admin/logout'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${activeToken}` }
        });
      } catch {
        // Ignore network error after local session clear
      }
    }
  };

  const dispatchAdminWhatsAppStatus = async (payload: {
    applicationId: string;
    applicantName: string;
    whatsapp?: string;
    mobile?: string;
    eventType: WhatsAppNotificationEventType;
    statusLabel: string;
    categoryLabel?: string;
    state: string;
    district?: string;
    mandal?: string;
    village?: string;
    note?: string;
    assumeConsentIfMissing?: boolean;
  }) => {
    if (!mainAdminServerToken) return null;
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/admin/dispatch-status'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify(payload)
      });
      if (!resp.ok) return null;
      return await tryReadJsonResponse(resp);
    } catch {
      return null;
    }
  };

  const [kotaGroupDb02SyncInfo, setKotaGroupDb02SyncInfo] = useState<{
    syncedAt?: string | null;
    upsertedCount?: number;
    counts?: Record<string, number>;
  } | null>(null);

  const syncToKotaGroupDb02: AppContextType['syncToKotaGroupDb02'] = useCallback(
    async (overrideToken) => {
      const tokenToUse = (overrideToken || mainAdminServerToken || '').trim();
      if (!tokenToUse) {
        return { synced: false, error: 'Super Main Admin authentication required to synchronize Database 02.' };
      }
      if (!overrideToken && adminServerRole !== 'main_admin') {
        return { synced: false, error: 'Only Super Main Admin can synchronize KOTA GROUP INDIA Database 02.' };
      }

      try {
        const sanitizedConfigs: Record<string, SubCompanyConfig> = {};
        for (const [k, v] of Object.entries(companyConfigs)) {
          if (k !== 'indians_power' && k !== 'kota_education_and_charitable_trust') {
            sanitizedConfigs[k] = v;
          }
        }

        const payload = {
          applications: applications.filter((a) => a.companyId !== 'indians_power'),
          approvedPartners: approvedPartners.filter((p) => p.companyId !== 'indians_power'),
          agreements: agreements.filter((ag) => ag.companyId !== 'indians_power'),
          companyConfigs: sanitizedConfigs,
          globalConfigs: {
            tiles: tiles.filter((t) => t.id !== 'kota_import_and_export'),
            bannerConfig,
            agreementTemplates
          },
          circleDatasets: {
            landApplications,
            landMisconductReports,
            miniStoreApplications,
            manpowerApplications,
            manpowerVacancies,
            mfgCategories,
            mfgProducts,
            mfgMDProfile,
            mfgTeam,
            mfgLocations,
            mfgApplications,
            mfgEnquiries,
            fashionApplications,
            fashionBeneficiaries,
            fashionAnnouncements,
            sionaApplications,
            sionaOutlets,
            sionaAnnouncements,
            leatherApplications,
            leatherUnits,
            gemsApplications,
            gemsInvestors,
            gemsOutlets,
            foodCourtApplications,
            foodCourtTrainings,
            foodCourtOutlets,
            brickApplications,
            brickInvestments,
            brickUnits,
            transportBookings,
            travelVehicleOwners,
            registeredAgencies,
            vgsTeacherApplications,
            vgsStaffApplications,
            vgsSchoolProposals
          },
          ngoApplications,
          approvedNgos
        };

        const resp = await fetch(apiUrl('/api/kota-group/db02/sync'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenToUse}`
          },
          body: JSON.stringify(payload)
        });
        const body = await tryReadJsonResponse(resp);
        if (!resp.ok || !body?.synced) {
          return {
            synced: false,
            error: (body && typeof body.error === 'string' ? body.error : undefined) || `HTTP ${resp.status}`
          };
        }
        setKotaGroupDb02SyncInfo({
          syncedAt: body.syncedAt || new Date().toISOString(),
          upsertedCount: body.upsertedCount,
          counts: body.counts
        });
        return {
          synced: true,
          upsertedCount: body.upsertedCount,
          counts: body.counts
        };
      } catch (err) {
        return {
          synced: false,
          error: err instanceof Error ? err.message : 'Database 02 sync failed.'
        };
      }
    },
    [
      mainAdminServerToken,
      adminServerRole,
      applications,
      approvedPartners,
      agreements,
      companyConfigs,
      tiles,
      bannerConfig,
      agreementTemplates,
      landApplications,
      landMisconductReports,
      miniStoreApplications,
      manpowerApplications,
      manpowerVacancies,
      mfgCategories,
      mfgProducts,
      mfgMDProfile,
      mfgTeam,
      mfgLocations,
      mfgApplications,
      mfgEnquiries,
      fashionApplications,
      fashionBeneficiaries,
      fashionAnnouncements,
      sionaApplications,
      sionaOutlets,
      sionaAnnouncements,
      leatherApplications,
      leatherUnits,
      gemsApplications,
      gemsInvestors,
      gemsOutlets,
      foodCourtApplications,
      foodCourtTrainings,
      foodCourtOutlets,
      brickApplications,
      brickInvestments,
      brickUnits,
      transportBookings,
      travelVehicleOwners,
      registeredAgencies,
      vgsTeacherApplications,
      vgsStaffApplications,
      vgsSchoolProposals,
      ngoApplications,
      approvedNgos
    ]
  );

  const lastBootstrappedTokenRef = useRef<string | null>(null);
  const db02HydratedRef = useRef<boolean>(false);
  const skipNextAutoSyncRef = useRef<boolean>(false);
  const isMainAdminRef = useRef<boolean>(false);
  isMainAdminRef.current = Boolean(mainAdminServerToken && adminServerRole === 'main_admin');

  const applyCircleDatasets = useCallback((cd: Record<string, any> | undefined, mode: 'admin' | 'public') => {
    if (!cd || typeof cd !== 'object') return;
    if (Array.isArray(cd.landApplications) && (mode === 'admin' || cd.landApplications.length > 0)) {
      setLandApplications(cd.landApplications);
    }
    if (Array.isArray(cd.landMisconductReports) && (mode === 'admin' || cd.landMisconductReports.length > 0)) {
      setLandMisconductReports(cd.landMisconductReports);
    }
    if (Array.isArray(cd.miniStoreApplications)) setMiniStoreApplications(cd.miniStoreApplications);
    if (Array.isArray(cd.manpowerApplications)) setManpowerApplications(cd.manpowerApplications);
    if (Array.isArray(cd.manpowerVacancies)) setManpowerVacancies(cd.manpowerVacancies);
    if (Array.isArray(cd.mfgCategories)) setMfgCategories(cd.mfgCategories);
    if (Array.isArray(cd.mfgProducts)) setMfgProducts(cd.mfgProducts);
    if (cd.mfgMDProfile && typeof cd.mfgMDProfile === 'object' && !Array.isArray(cd.mfgMDProfile)) {
      setMfgMDProfile(cd.mfgMDProfile);
    }
    if (Array.isArray(cd.mfgTeam)) setMfgTeam(cd.mfgTeam);
    if (Array.isArray(cd.mfgLocations)) setMfgLocations(cd.mfgLocations);
    if (Array.isArray(cd.mfgApplications)) setMfgApplications(cd.mfgApplications);
    if (Array.isArray(cd.mfgEnquiries) && (mode === 'admin' || cd.mfgEnquiries.length > 0)) {
      setMfgEnquiries(cd.mfgEnquiries);
    }
    if (Array.isArray(cd.fashionApplications)) setFashionApplications(cd.fashionApplications);
    if (Array.isArray(cd.fashionBeneficiaries)) setFashionBeneficiaries(cd.fashionBeneficiaries);
    if (Array.isArray(cd.fashionAnnouncements)) setFashionAnnouncements(cd.fashionAnnouncements);
    if (Array.isArray(cd.sionaApplications)) setSionaApplications(cd.sionaApplications);
    if (Array.isArray(cd.sionaOutlets)) setSionaOutlets(cd.sionaOutlets);
    if (Array.isArray(cd.sionaAnnouncements)) setSionaAnnouncements(cd.sionaAnnouncements);
    if (Array.isArray(cd.leatherApplications)) setLeatherApplications(cd.leatherApplications);
    if (Array.isArray(cd.leatherUnits)) setLeatherUnits(cd.leatherUnits);
    if (Array.isArray(cd.gemsApplications)) setGemsApplications(cd.gemsApplications);
    if (Array.isArray(cd.gemsInvestors)) setGemsInvestors(cd.gemsInvestors);
    if (Array.isArray(cd.gemsOutlets)) setGemsOutlets(cd.gemsOutlets);
    if (Array.isArray(cd.foodCourtApplications)) setFoodCourtApplications(cd.foodCourtApplications);
    if (Array.isArray(cd.foodCourtTrainings)) setFoodCourtTrainings(cd.foodCourtTrainings);
    if (Array.isArray(cd.foodCourtOutlets)) setFoodCourtOutlets(cd.foodCourtOutlets);
    if (Array.isArray(cd.brickApplications)) setBrickApplications(cd.brickApplications);
    if (Array.isArray(cd.brickInvestments)) setBrickInvestments(cd.brickInvestments);
    if (Array.isArray(cd.brickUnits)) setBrickUnits(cd.brickUnits);
    if (Array.isArray(cd.transportBookings) && (mode === 'admin' || cd.transportBookings.length > 0)) {
      setTransportBookings(cd.transportBookings);
    }
    if (Array.isArray(cd.travelVehicleOwners)) setTravelVehicleOwners(cd.travelVehicleOwners);
    if (Array.isArray(cd.registeredAgencies)) setRegisteredAgencies(cd.registeredAgencies);
    if (Array.isArray(cd.vgsTeacherApplications)) setVgsTeacherApplications(cd.vgsTeacherApplications);
    if (Array.isArray(cd.vgsStaffApplications)) setVgsStaffApplications(cd.vgsStaffApplications);
    if (Array.isArray(cd.vgsSchoolProposals)) setVgsSchoolProposals(cd.vgsSchoolProposals);
  }, []);

  const persistPublicCircleSubmission = useCallback(
    (circleId: string, datasetKey: string, record: Record<string, any>) => {
      try {
        void fetch(apiUrl('/api/kota-group/public/circle-submissions'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({ circleId, datasetKey, record })
        }).catch(() => {});
      } catch {
        // Non-blocking background persistence
      }
    },
    []
  );

  // Public safe catalog hydration on initial visitor load (skipped if Super Main Admin is logged in)
  useEffect(() => {
    let cancelled = false;
    const hydratePublicCatalog = async () => {
      if (isMainAdminRef.current) return;
      try {
        const resp = await fetch(apiUrl('/api/kota-group/db02/public'));
        if (!resp.ok || cancelled || isMainAdminRef.current) return;
        const body = await tryReadJsonResponse<{
          data?: {
            approvedPartners?: ApprovedPartner[];
            approvedNgos?: ApprovedNgo[];
            companyConfigs?: Record<string, SubCompanyConfig>;
            globalConfigs?: {
              tiles?: CompanyTile[];
              bannerConfig?: { image: string; link: string; active: boolean };
            };
            circleDatasets?: Record<string, any>;
          };
        }>(resp);
        const d = body?.data;
        if (!d || cancelled || isMainAdminRef.current) return;

        if (Array.isArray(d.approvedPartners)) {
          setApprovedPartners(d.approvedPartners.filter((item) => item.companyId !== 'indians_power'));
        }
        if (Array.isArray(d.approvedNgos)) {
          setApprovedNgos(d.approvedNgos);
        }
        if (d.companyConfigs && Object.keys(d.companyConfigs).length > 0) {
          setCompanyConfigs((prev) => ({
            ...prev,
            ...d.companyConfigs,
            indians_power: SUB_COMPANIES_DATA.indians_power
          }));
        }
        if (Array.isArray(d.globalConfigs?.tiles) && d.globalConfigs.tiles.length > 0) {
          setTiles(normalizeCompanyTiles(d.globalConfigs.tiles));
        }
        if (d.globalConfigs?.bannerConfig && typeof d.globalConfigs.bannerConfig === 'object') {
          setBannerConfig((prev) => ({
            ...prev,
            ...d.globalConfigs!.bannerConfig
          }));
        }
        if (d.circleDatasets) {
          applyCircleDatasets(d.circleDatasets, 'public');
        }
      } catch {
        // Offline / transient fallback remains localStorage
      }
    };
    void hydratePublicCatalog();
    return () => {
      cancelled = true;
    };
  }, [applyCircleDatasets]);

  const hydrateFromKotaGroupDb02 = useCallback(
    async (overrideToken?: string) => {
      const tokenToUse = (overrideToken || mainAdminServerToken || '').trim();
      if (!tokenToUse || adminServerRole !== 'main_admin') return false;
      try {
        const resp = await fetch(apiUrl('/api/kota-group/db02/bootstrap'), {
          headers: { Authorization: `Bearer ${tokenToUse}` }
        });
        if (!resp.ok) return false;
        const body = await tryReadJsonResponse<{
          updatedAt?: string | null;
          counts?: Record<string, number>;
          data?: {
            applications?: PartnerApplication[];
            approvedPartners?: ApprovedPartner[];
            agreements?: PartnerAgreement[];
            companyConfigs?: Record<string, SubCompanyConfig>;
            globalConfigs?: {
              tiles?: CompanyTile[];
              bannerConfig?: { image: string; link: string; active: boolean };
              agreementTemplates?: Record<string, string>;
            };
            circleDatasets?: Record<string, any>;
            ngoApplications?: NgoApplication[];
            approvedNgos?: ApprovedNgo[];
          };
        }>(resp);
        const d = body?.data;
        if (!d) return false;

        // Prevent the next React render triggered by hydrating state from immediately pushing back to DB 02
        skipNextAutoSyncRef.current = true;

        if (Array.isArray(d.applications)) {
          setApplications(d.applications.filter((item) => item.companyId !== 'indians_power'));
        }
        if (Array.isArray(d.approvedPartners)) {
          setApprovedPartners(d.approvedPartners.filter((item) => item.companyId !== 'indians_power'));
        }
        if (Array.isArray(d.agreements)) {
          setAgreements(d.agreements.filter((item) => item.companyId !== 'indians_power'));
        }
        if (d.companyConfigs && Object.keys(d.companyConfigs).length > 0) {
          setCompanyConfigs((prev) => ({
            ...prev,
            ...d.companyConfigs,
            indians_power: SUB_COMPANIES_DATA.indians_power
          }));
        }
        if (d.globalConfigs) {
          if (Array.isArray(d.globalConfigs.tiles) && d.globalConfigs.tiles.length > 0) {
            setTiles(normalizeCompanyTiles(d.globalConfigs.tiles));
          }
          if (d.globalConfigs.bannerConfig && typeof d.globalConfigs.bannerConfig === 'object') {
            setBannerConfig((prev) => ({
              ...prev,
              ...d.globalConfigs!.bannerConfig
            }));
          }
          if (
            d.globalConfigs.agreementTemplates &&
            typeof d.globalConfigs.agreementTemplates === 'object' &&
            Object.keys(d.globalConfigs.agreementTemplates).length > 0
          ) {
            setAgreementTemplates((prev) => ({
              ...prev,
              ...d.globalConfigs!.agreementTemplates
            }));
          }
        }
        if (d.circleDatasets) {
          applyCircleDatasets(d.circleDatasets, 'admin');
        }
        if (Array.isArray(d.ngoApplications)) {
          setNgoApplications(d.ngoApplications);
        }
        if (Array.isArray(d.approvedNgos)) {
          setApprovedNgos(d.approvedNgos);
        }

        setKotaGroupDb02SyncInfo({
          syncedAt: body?.updatedAt || new Date().toISOString(),
          counts: body?.counts
        });
        return true;
      } catch {
        return false;
      }
    },
    [mainAdminServerToken, adminServerRole, applyCircleDatasets]
  );

  useEffect(() => {
    if (mainAdminServerToken && adminServerRole === 'main_admin') {
      if (lastBootstrappedTokenRef.current !== mainAdminServerToken) {
        const activeToken = mainAdminServerToken;
        lastBootstrappedTokenRef.current = activeToken;
        db02HydratedRef.current = false;
        void hydrateFromKotaGroupDb02(activeToken).then((ok) => {
          if (ok && lastBootstrappedTokenRef.current === activeToken) {
            db02HydratedRef.current = true;
          }
        });
        return;
      }
      if (!db02HydratedRef.current) return;
      if (skipNextAutoSyncRef.current) {
        skipNextAutoSyncRef.current = false;
        return;
      }
      const debounceId = window.setTimeout(() => {
        void syncToKotaGroupDb02(mainAdminServerToken);
      }, 900);
      return () => window.clearTimeout(debounceId);
    } else {
      lastBootstrappedTokenRef.current = null;
      db02HydratedRef.current = false;
      skipNextAutoSyncRef.current = false;
    }
  }, [mainAdminServerToken, adminServerRole, hydrateFromKotaGroupDb02, syncToKotaGroupDb02]);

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

  const appendAuditLog = (action: string, targetId: string, details: string, actor = 'Main Admin') => {
    const entry: AdminAuditLog = {
      id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      action,
      targetId,
      actor,
      details
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 200));
  };

  const pushNotification = (notif: Omit<InAppNotification, 'id' | 'createdAt' | 'read'>) => {
    const item: InAppNotification = {
      ...notif,
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      read: false
    };
    setNotifications((prev) => [item, ...prev].slice(0, 100));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const buildGeographicalCircleId = (
    category: PartnerCategory,
    geo: { state: string; parliamentaryConstituency?: string; assemblyConstituency?: string; taluka?: string }
  ): string => {
    const clean = (v?: string) => (v || '').trim().toUpperCase().replace(/\s+/g, '_');
    const st = clean(geo.state);
    const pc = clean(geo.parliamentaryConstituency);
    const ac = clean(geo.assemblyConstituency);
    const tk = clean(geo.taluka);
    if (category === 'state') return `STATE:${st}`;
    if (category === 'parliamentary') return `PC:${st}:${pc}`;
    if (category === 'assembly') return `AC:${st}:${pc}:${ac}`;
    return `TK:${st}:${pc}:${ac}:${tk}`;
  };

  const checkDuplicateCircle = (
    category: PartnerCategory,
    geo: { state: string; parliamentaryConstituency?: string; assemblyConstituency?: string; taluka?: string }
  ) => {
    const circleId = buildGeographicalCircleId(category, geo);
    const existingApproved = approvedPartners.find((p) => {
      if (p.category !== category) return false;
      const pCircle =
        p.circleId ||
        buildGeographicalCircleId(p.category, {
          state: p.state,
          parliamentaryConstituency: p.parliamentaryConstituency,
          assemblyConstituency: p.assemblyConstituency,
          taluka: p.taluka
        });
      return pCircle === circleId;
    });
    if (existingApproved) {
      return {
        isDuplicate: true,
        existingRecordType: 'approved' as const,
        circleId,
        ownerName: existingApproved.fullName
      };
    }

    const existingPending = applications.find((a) => {
      if (a.status === 'rejected' || a.category !== category || a.isDuplicateOverride) return false;
      const aCircle =
        a.circleId ||
        buildGeographicalCircleId(a.category, {
          state: a.state,
          parliamentaryConstituency: a.parliamentaryConstituency,
          assemblyConstituency: a.assemblyConstituency,
          taluka: a.taluka
        });
      return aCircle === circleId;
    });
    if (existingPending) {
      return {
        isDuplicate: true,
        existingRecordType: 'pending' as const,
        circleId,
        ownerName: existingPending.applicantName
      };
    }

    return { isDuplicate: false, circleId };
  };

  const submitApplication = (appData: Omit<PartnerApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>): string => {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const prefixMap: Record<string, string> = {
      state: 'ST',
      parliamentary: 'PC',
      assembly: 'AC',
      taluka: 'TK'
    };
    const circleId =
      appData.circleId ||
      buildGeographicalCircleId(appData.category, {
        state: appData.state,
        parliamentaryConstituency: appData.parliamentaryConstituency,
        assemblyConstituency: appData.assemblyConstituency,
        taluka: appData.taluka
      });
    const refNo = `KOTA-${appData.companyId.slice(0, 3).toUpperCase()}-${prefixMap[appData.category] || 'PT'}-${randomDigits}`;
    const newApp: PartnerApplication = {
      ...appData,
      circleId,
      id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      refNo,
      status: 'pending',
      workflowStatus: 'Submitted',
      appliedAt: new Date().toISOString()
    };

    setApplications((prev) => [newApp, ...prev]);
    try {
      void fetch(apiUrl('/api/kota-group/public/partner-applications'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify(newApp)
      }).catch(() => {});
    } catch {
      // Non-blocking background persistence
    }
    pushNotification({
      title: 'New Partner Application Submitted',
      message: `${appData.applicantName} applied for ${appData.categoryLabel} (${circleId}). Application ID: ${refNo}`,
      category: 'submission',
      refNo
    });
    return refNo;
  };

  const approveApplication = (appId: string, customPartnerId?: string) => {
    const app = applications.find((a) => a.id === appId);
    if (!app) throw new Error('Application not found');

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const partnerId = customPartnerId || `KOTA-${app.companyId.slice(0, 4).toUpperCase()}-2026-${randomSuffix}`;
    const agreementId = `AGR-${partnerId}`;
    const secureToken = `KGI-${Date.now().toString(36).toUpperCase()}-${randomSuffix}`;
    const circleId =
      app.circleId ||
      buildGeographicalCircleId(app.category, {
        state: app.state,
        parliamentaryConstituency: app.parliamentaryConstituency,
        assemblyConstituency: app.assemblyConstituency,
        taluka: app.taluka
      });

    // 1. Update application status (initial approval + agreement sent)
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'approved',
              workflowStatus: 'Agreement Sent',
              partnerId,
              agreementId,
              circleId
            }
          : a
      )
    );

    // 2. Automatically publish approved partner profile in OUR TEAM (Circle organized)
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
      block: app.block,
      mandal: app.mandal,
      circleId,
      orgName: app.orgName,
      orgLogoUrl: app.orgLogoUrl,
      qualification: app.qualification,
      experience: app.experience,
      publicMessage: app.publicMessage,
      fatherOrMotherName: app.fatherOrMotherName || app.guardianName,
      dob: app.dob,
      photoUrl: app.passportPhotoUrl || app.photoUrl || './assets/aistudio/kg_log_5b02f426.jpeg',
      contactMobile: app.mobile,
      contactEmail: app.email,
      approvedDate: new Date().toISOString().split('T')[0]
    };

    setApprovedPartners((prev) => {
      const filtered = prev.filter((p) => p.partnerId !== partnerId);
      return [newPartner, ...filtered];
    });

    // 3. Automatically generate locked Stage-1 Partner Agreement
    const templateBase = agreementTemplates[app.category] || agreementTemplates.state;
    const geoArea =
      app.category === 'state'
        ? `State Level: ${app.state}`
        : app.category === 'parliamentary'
        ? `Parliamentary Constituency: ${app.parliamentaryConstituency || 'Assigned'}, ${app.state}`
        : app.category === 'assembly'
        ? `Assembly Constituency: ${app.assemblyConstituency || 'Assigned'} (${app.parliamentaryConstituency || ''}), ${app.state}`
        : `Taluka / Block / Mandal: ${app.taluka || 'Assigned'} — ${app.assemblyConstituency || ''}, ${app.parliamentaryConstituency || ''}, ${app.state}`;

    const populatedTemplate = templateBase
      .replace(/{COMPANY_NAME}/g, app.orgName || app.companyName)
      .replace(/{APPLICANT_NAME}/g, app.applicantName)
      .replace(/{PARTNER_ID}/g, partnerId)
      .replace(/{GUARDIAN_NAME}/g, app.fatherOrMotherName || app.guardianName)
      .replace(/{FULL_ADDRESS}/g, app.fullAddress)
      .replace(/{MOBILE}/g, app.mobile)
      .replace(/{WHATSAPP}/g, app.whatsapp)
      .replace(/{EMAIL}/g, app.email)
      .replace(/{STATE_NAME}/g, app.state)
      .replace(/{DISTRICT}/g, app.district || 'Assigned Circle')
      .replace(/{PARLIAMENTARY_CONSTITUENCY}/g, app.parliamentaryConstituency || 'All Constituencies')
      .replace(/{ASSEMBLY_CONSTITUENCY}/g, app.assemblyConstituency || 'All Assemblies')
      .replace(/{TALUKA}/g, app.taluka || 'Assigned Taluka/Mandal');

    const newAgreement: PartnerAgreement = {
      id: `agr_${Date.now()}`,
      agreementNo: agreementId,
      partnerId,
      applicationId: app.id,
      companyId: app.companyId,
      companyName: app.orgName || app.companyName,
      partnerName: app.applicantName,
      category: app.category,
      categoryLabel: app.categoryLabel,
      geographicalArea: `${geoArea} [${circleId}]`,
      generatedDate: new Date().toISOString().split('T')[0],
      status: 'Sent',
      templateContent: populatedTemplate,
      applicantMobile: app.mobile,
      applicantWhatsapp: app.whatsapp,
      applicantEmail: app.email,
      isOriginalLocked: true,
      secureToken,
      deliveryChannels: { whatsapp: true, email: true, inApp: true },
      accessLogs: [
        {
          timestamp: new Date().toISOString(),
          event: 'Stage 1 Approval & Read-Only Agreement Auto-Generated',
          actor: 'Main Admin'
        }
      ]
    };

    setAgreements((prev) => {
      const filtered = prev.filter((a) => a.partnerId !== partnerId);
      return [newAgreement, ...filtered];
    });

    pushNotification({
      title: 'Application Approved & Agreement Ready',
      message: `${app.applicantName} (${app.refNo}) approved for ${app.categoryLabel}. Complete the Second Party section in Agreement ${agreementId}.`,
      category: 'agreement',
      refNo: app.refNo,
      agreementId
    });
    appendAuditLog(
      'STAGE_1_APPROVE',
      app.refNo,
      `Approved ${app.applicantName} as ${app.categoryLabel} (${circleId}); generated locked agreement ${agreementId}`
    );

    if (app.whatsappConsent?.optedIn === true) {
      void dispatchAdminWhatsAppStatus({
        applicationId: app.refNo,
        applicantName: app.applicantName,
        whatsapp: app.whatsapp,
        mobile: app.mobile,
        eventType: 'APPROVAL',
        statusLabel: `Approved · Partner ID ${partnerId}`,
        categoryLabel: app.categoryLabel,
        state: app.state,
        district: app.district || '',
        mandal: app.taluka || app.mandal || '',
        village: app.village || '',
        note: `Agreement ${agreementId} ready in app.`,
        assumeConsentIfMissing: true
      });
    }

    return { partnerId, agreementId };
  };

  const rejectApplication = (appId: string, reason?: string) => {
    const app = applications.find((a) => a.id === appId);
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? { ...a, status: 'rejected', workflowStatus: 'Rejected', reviewNotes: reason }
          : a
      )
    );
    appendAuditLog('REJECT_APPLICATION', appId, reason || 'Rejected by Main Admin');
    if (app && app.whatsappConsent?.optedIn === true) {
      void dispatchAdminWhatsAppStatus({
        applicationId: app.refNo,
        applicantName: app.applicantName,
        whatsapp: app.whatsapp,
        mobile: app.mobile,
        eventType: 'REJECTION',
        statusLabel: 'Rejected',
        categoryLabel: app.categoryLabel,
        state: app.state,
        district: app.district || '',
        mandal: app.taluka || app.mandal || '',
        village: app.village || '',
        note: reason || 'Please contact Head Office for review.',
        assumeConsentIfMissing: true
      });
    }
  };

  const setApplicationPending = (appId: string) => {
    const app = applications.find((a) => a.id === appId);
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'pending', workflowStatus: 'Pending' } : a))
    );
    if (app && app.whatsappConsent?.optedIn === true) {
      void dispatchAdminWhatsAppStatus({
        applicationId: app.refNo,
        applicantName: app.applicantName,
        whatsapp: app.whatsapp,
        mobile: app.mobile,
        eventType: 'APPLICATION_STATUS',
        statusLabel: 'Pending Review',
        categoryLabel: app.categoryLabel,
        state: app.state,
        district: app.district || '',
        mandal: app.taluka || app.mandal || '',
        village: app.village || '',
        assumeConsentIfMissing: true
      });
    }
  };

  const updatePartnerWorkflowStatus = (appId: string, workflowStatus: RegistrationWorkflowStatus) => {
    const app = applications.find((a) => a.id === appId || a.refNo === appId);
    setApplications((prev) =>
      prev.map((a) => (a.id === appId || a.refNo === appId ? { ...a, workflowStatus } : a))
    );
    if (app && app.whatsappConsent?.optedIn === true) {
      const eventType: WhatsAppNotificationEventType =
        workflowStatus === 'Approved' || workflowStatus === 'Final Approved'
          ? 'APPROVAL'
          : workflowStatus === 'Rejected'
          ? 'REJECTION'
          : 'APPLICATION_STATUS';
      void dispatchAdminWhatsAppStatus({
        applicationId: app.refNo,
        applicantName: app.applicantName,
        whatsapp: app.whatsapp,
        mobile: app.mobile,
        eventType,
        statusLabel: workflowStatus,
        categoryLabel: app.categoryLabel,
        state: app.state,
        district: app.district || '',
        mandal: app.taluka || app.mandal || '',
        village: app.village || '',
        assumeConsentIfMissing: true
      });
    }
  };

  // NGO Application & Approval Workflow
  const submitNgoApplication = (data: Omit<NgoApplication, 'id' | 'refNo' | 'status' | 'appliedAt'>): string => {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const refNo = `KOTA-NGO-2026-${randomDigits}`;
    const newNgoApp: NgoApplication = {
      ...data,
      id: `ngo_app_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      refNo,
      status: 'Submitted',
      appliedAt: new Date().toISOString()
    };
    setNgoApplications((prev) => [newNgoApp, ...prev]);
    try {
      void fetch(apiUrl('/api/kota-group/public/ngo-applications'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify(newNgoApp)
      }).catch(() => {});
    } catch {
      // Non-blocking background persistence
    }
    pushNotification({
      title: 'NGO Application Submitted',
      message: `${data.ngoName} (${data.founderChairmanName}) submitted NGO application ${refNo}.`,
      category: 'submission',
      refNo
    });
    return refNo;
  };

  const approveNgoApplication = (ngoAppId: string) => {
    const ngo = ngoApplications.find((n) => n.id === ngoAppId);
    if (!ngo) throw new Error('NGO Application not found');
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const ngoId = `KGI-NGO-2026-${suffix}`;
    const agreementId = `AGR-${ngoId}`;
    const secureToken = `KGI-NGO-${Date.now().toString(36).toUpperCase()}`;

    setNgoApplications((prev) =>
      prev.map((n) =>
        n.id === ngoAppId
          ? { ...n, status: 'Agreement Sent', approvedNgoId: ngoId, agreementId }
          : n
      )
    );

    const newApprovedNgo: ApprovedNgo = {
      id: `ngo_${Date.now()}`,
      ngoId,
      ngoName: ngo.ngoName,
      registrationDetails: `${ngo.registrationType} · Reg. No: ${ngo.registrationNumber}`,
      founderChairmanName: ngo.founderChairmanName,
      mobile: ngo.mobile,
      whatsapp: ngo.whatsapp,
      email: ngo.email,
      officeAddress: ngo.officeAddress,
      state: ngo.state,
      activities: ngo.activitiesSummary,
      logoUrl: ngo.logoUrl || './assets/aistudio/kg_log_5b02f426.jpeg',
      photoUrls: ngo.photoUrls || [],
      approvedDate: new Date().toISOString().split('T')[0]
    };
    setApprovedNgos((prev) => [newApprovedNgo, ...prev.filter((x) => x.ngoId !== ngoId)]);

    const ngoAgreementContent = `OFFICIAL NGO COLLABORATION AGREEMENT — KOTA GROUP INDIA

Agreement No: ${agreementId}
Associated NGO ID: ${ngoId}
Effective Date: ${new Date().toISOString().split('T')[0]}

FIRST PARTY: KOTA GROUP INDIA (Partnership Firm Registration No. 29/2017)
Headquarters: Arilova, Visakhapatnam, Andhra Pradesh, India
Founder & Chairman: Sri Kota Narasimha Murthy

APPLICANT ORGANIZATION (SECOND PARTY DESIGNEE):
NGO Name: ${ngo.ngoName}
Registration Details: ${ngo.registrationType} (${ngo.registrationNumber})
Founder / Chairman: ${ngo.founderChairmanName}
Jurisdiction & State: ${ngo.state}${ngo.district ? `, ${ngo.district}` : ''}
Office Address: ${ngo.officeAddress}

CORE TERMS & COOPERATION CHARTER (NON-MODIFIABLE ORIGINAL TERMS):
1. KOTA GROUP INDIA and the Associated NGO agree to work democratically for rural and urban economic development, community upliftment, self-employment, and future generation welfare.
2. Fifty percent (50%) of eligible net surplus under joint social-economic projects is allocated toward charitable and public welfare objectives in transparent coordination.
3. No personal or family control rights are granted; all joint initiatives follow collective management, open accountability, and statutory Indian law compliance.
4. This Stage-1 Master Agreement is locked by Main Admin. Full printable and downloadable PDF access is unlocked upon Second Party verification and Final Admin Approval.`;

    const newAgreement: PartnerAgreement = {
      id: `agr_${Date.now()}`,
      agreementNo: agreementId,
      partnerId: ngoId,
      applicationId: ngo.id,
      companyId: 'kota_group_india',
      companyName: ngo.ngoName,
      partnerName: ngo.founderChairmanName,
      category: 'ngo',
      categoryLabel: 'Associated NGO Partner',
      geographicalArea: `${ngo.state} (${ngo.officeAddress})`,
      generatedDate: new Date().toISOString().split('T')[0],
      status: 'Sent',
      templateContent: ngoAgreementContent,
      applicantMobile: ngo.mobile,
      applicantWhatsapp: ngo.whatsapp,
      applicantEmail: ngo.email,
      isOriginalLocked: true,
      secureToken,
      deliveryChannels: { whatsapp: true, email: true, inApp: true },
      accessLogs: [
        {
          timestamp: new Date().toISOString(),
          event: 'Stage 1 NGO Approval & Agreement Generated',
          actor: 'Main Admin'
        }
      ]
    };

    setAgreements((prev) => [newAgreement, ...prev]);

    pushNotification({
      title: 'NGO Approved & Published in Our Team',
      message: `${ngo.ngoName} (${ngo.refNo}) has been approved and published under Our Team -> NGOs. Agreement ${agreementId} awaits Second Party completion.`,
      category: 'agreement',
      refNo: ngo.refNo,
      agreementId
    });
    appendAuditLog('NGO_STAGE_1_APPROVE', ngo.refNo, `Approved NGO ${ngo.ngoName}; generated ${agreementId}`);

    if (ngo.whatsappConsent?.optedIn === true) {
      void dispatchAdminWhatsAppStatus({
        applicationId: ngo.refNo,
        applicantName: ngo.founderChairmanName,
        whatsapp: ngo.whatsapp,
        mobile: ngo.mobile,
        eventType: 'APPROVAL',
        statusLabel: `NGO Approved · ID ${ngoId}`,
        categoryLabel: 'Associated NGO',
        state: ngo.state,
        district: ngo.district || '',
        mandal: ngo.taluka || ngo.mandal || '',
        village: ngo.village || '',
        note: `Collaboration Agreement ${agreementId} ready in app.`,
        assumeConsentIfMissing: true
      });
    }

    return { ngoId, agreementId };
  };

  const rejectNgoApplication = (ngoAppId: string, reason?: string) => {
    const ngo = ngoApplications.find((n) => n.id === ngoAppId);
    setNgoApplications((prev) =>
      prev.map((n) => (n.id === ngoAppId ? { ...n, status: 'Rejected', reviewNotes: reason } : n))
    );
    appendAuditLog('NGO_REJECT', ngoAppId, reason || 'Rejected by Main Admin');
    if (ngo && ngo.whatsappConsent?.optedIn === true) {
      void dispatchAdminWhatsAppStatus({
        applicationId: ngo.refNo,
        applicantName: ngo.founderChairmanName,
        whatsapp: ngo.whatsapp,
        mobile: ngo.mobile,
        eventType: 'REJECTION',
        statusLabel: 'Rejected',
        categoryLabel: 'Associated NGO',
        state: ngo.state,
        district: ngo.district || '',
        mandal: ngo.taluka || ngo.mandal || '',
        village: ngo.village || '',
        note: reason || 'Please contact Head Office for review.',
        assumeConsentIfMissing: true
      });
    }
  };

  const addApprovedNgoDirect = (data: Omit<ApprovedNgo, 'id' | 'ngoId' | 'approvedDate'>): string => {
    const ngoId = `KGI-NGO-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: ApprovedNgo = {
      ...data,
      id: `ngo_${Date.now()}`,
      ngoId,
      approvedDate: new Date().toISOString().split('T')[0]
    };
    setApprovedNgos((prev) => [record, ...prev]);
    appendAuditLog('NGO_DIRECT_ADD', ngoId, `Admin added NGO ${data.ngoName}`);
    return ngoId;
  };

  const updateApprovedNgo = (id: string, updates: Partial<ApprovedNgo>) => {
    setApprovedNgos((prev) => prev.map((n) => (n.id === id ? { ...n, ...updates } : n)));
    appendAuditLog('NGO_UPDATE', id, 'Updated NGO profile in Our Team');
  };

  const addApprovedPartnerDirect = (data: Omit<ApprovedPartner, 'id' | 'partnerId' | 'approvedDate'>): string => {
    const partnerId = `KGI-PT-${Math.floor(1000 + Math.random() * 9000)}`;
    const circleId =
      data.circleId ||
      buildGeographicalCircleId(data.category, {
        state: data.state,
        parliamentaryConstituency: data.parliamentaryConstituency,
        assemblyConstituency: data.assemblyConstituency,
        taluka: data.taluka
      });
    const record: ApprovedPartner = {
      ...data,
      circleId,
      id: `partner_${Date.now()}`,
      partnerId,
      approvedDate: new Date().toISOString().split('T')[0]
    };
    setApprovedPartners((prev) => [record, ...prev]);
    appendAuditLog('PARTNER_DIRECT_ADD', partnerId, `Admin added partner ${data.fullName} (${circleId})`);
    return partnerId;
  };

  const updateApprovedPartner = (id: string, updates: Partial<ApprovedPartner>) => {
    setApprovedPartners((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    appendAuditLog('PARTNER_UPDATE', id, 'Updated approved partner profile in Our Team');
  };

  const updateAgreementStatus = (agreementId: string, status: PartnerAgreement['status']) => {
    setAgreements((prev) =>
      prev.map((a) =>
        a.id === agreementId || a.agreementNo === agreementId
          ? {
              ...a,
              status,
              accessLogs: [
                ...(a.accessLogs || []),
                { timestamp: new Date().toISOString(), event: `Status changed to ${status}`, actor: 'Admin/System' }
              ]
            }
          : a
      )
    );
  };

  const submitSecondPartyDetails = (agreementId: string, secondParty: SecondPartySubmission) => {
    const timestamp = new Date().toISOString();
    const matchedExisting = agreements.find((a) => a.id === agreementId || a.agreementNo === agreementId);
    const secureToken = matchedExisting?.secureToken || '';
    let matchedAppId = matchedExisting?.applicationId || '';
    let matchedNo = matchedExisting?.agreementNo || agreementId;

    setAgreements((prev) =>
      prev.map((a) => {
        if (a.id === agreementId || a.agreementNo === agreementId) {
          matchedAppId = a.applicationId;
          matchedNo = a.agreementNo;
          return {
            ...a,
            status: 'Second Party Completed',
            secondPartyDetails: { ...secondParty, submittedAt: timestamp },
            accessLogs: [
              ...(a.accessLogs || []),
              {
                timestamp,
                event: 'Second Party section completed & digitally signed by applicant',
                actor: secondParty.fullName
              }
            ]
          };
        }
        return a;
      })
    );

    if (matchedAppId) {
      setApplications((prev) =>
        prev.map((app) => (app.id === matchedAppId ? { ...app, workflowStatus: 'Final Review' } : app))
      );
      setNgoApplications((prev) =>
        prev.map((ngo) => (ngo.id === matchedAppId ? { ...ngo, status: 'Final Review' } : ngo))
      );
    }

    try {
      void fetch(apiUrl(`/api/kota-group/public/agreements/${encodeURIComponent(agreementId)}/second-party`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ secondParty, secureToken })
      }).catch(() => {});
    } catch {
      // Non-blocking background persistence
    }

    pushNotification({
      title: 'Second Party Agreement Completed',
      message: `${secondParty.fullName} submitted Second Party details for ${matchedNo}. Ready for Main Admin Final Approval.`,
      category: 'agreement',
      agreementId: matchedNo
    });
    appendAuditLog('SECOND_PARTY_SUBMITTED', matchedNo, `Second party details signed by ${secondParty.fullName}`, secondParty.fullName);
  };

  const finalApproveAgreement = (agreementId: string, actorName = 'Main Admin (Sri Kota Narasimha Murthy Portal)') => {
    const timestamp = new Date().toISOString();
    let matchedAppId = '';
    let matchedNo = agreementId;
    let partnerName = '';

    setAgreements((prev) =>
      prev.map((a) => {
        if (a.id === agreementId || a.agreementNo === agreementId) {
          matchedAppId = a.applicationId;
          matchedNo = a.agreementNo;
          partnerName = a.partnerName;
          return {
            ...a,
            status: 'Final Approved',
            finalApprovedAt: timestamp,
            finalApprovedBy: actorName,
            accessLogs: [
              ...(a.accessLogs || []),
              {
                timestamp,
                event: 'Stage 2 Final Admin Approval Granted — PDF Download & Print Unlocked',
                actor: actorName
              }
            ]
          };
        }
        return a;
      })
    );

    if (matchedAppId) {
      setApplications((prev) =>
        prev.map((app) => (app.id === matchedAppId ? { ...app, workflowStatus: 'Completed' } : app))
      );
      setNgoApplications((prev) =>
        prev.map((ngo) => (ngo.id === matchedAppId ? { ...ngo, status: 'Completed' } : ngo))
      );
    }

    pushNotification({
      title: 'Final Approval Complete — PDF Unlocked',
      message: `Agreement ${matchedNo} for ${partnerName} received Final Approval. Official printable & downloadable PDF is now unlocked.`,
      category: 'approval',
      agreementId: matchedNo
    });
    appendAuditLog('STAGE_2_FINAL_APPROVAL', matchedNo, `Final approval granted by ${actorName}; PDF download unlocked`);

    const matchedPartnerApp = applications.find((app) => app.id === matchedAppId);
    const matchedNgoApp = ngoApplications.find((ngo) => ngo.id === matchedAppId);
    if (matchedPartnerApp && matchedPartnerApp.whatsappConsent?.optedIn === true) {
      void dispatchAdminWhatsAppStatus({
        applicationId: matchedPartnerApp.refNo,
        applicantName: matchedPartnerApp.applicantName,
        whatsapp: matchedPartnerApp.whatsapp,
        mobile: matchedPartnerApp.mobile,
        eventType: 'APPLICATION_STATUS',
        statusLabel: `Final Approved · ${matchedNo} PDF Unlocked`,
        categoryLabel: matchedPartnerApp.categoryLabel,
        state: matchedPartnerApp.state,
        district: matchedPartnerApp.district || '',
        mandal: matchedPartnerApp.taluka || matchedPartnerApp.mandal || '',
        village: matchedPartnerApp.village || '',
        assumeConsentIfMissing: true
      });
    } else if (matchedNgoApp && matchedNgoApp.whatsappConsent?.optedIn === true) {
      void dispatchAdminWhatsAppStatus({
        applicationId: matchedNgoApp.refNo,
        applicantName: matchedNgoApp.founderChairmanName,
        whatsapp: matchedNgoApp.whatsapp,
        mobile: matchedNgoApp.mobile,
        eventType: 'APPLICATION_STATUS',
        statusLabel: `Final Approved · ${matchedNo} PDF Unlocked`,
        categoryLabel: 'Associated NGO',
        state: matchedNgoApp.state,
        district: matchedNgoApp.district || '',
        mandal: matchedNgoApp.taluka || matchedNgoApp.mandal || '',
        village: matchedNgoApp.village || '',
        assumeConsentIfMissing: true
      });
    }
  };

  const recordAgreementChannelEvent = (
    agreementId: string,
    event: string,
    channel?: 'whatsapp' | 'email' | 'link'
  ) => {
    const timestamp = new Date().toISOString();
    setAgreements((prev) =>
      prev.map((a) => {
        if (a.id === agreementId || a.agreementNo === agreementId) {
          return {
            ...a,
            deliveryChannels: {
              whatsapp: a.deliveryChannels?.whatsapp ?? true,
              email: a.deliveryChannels?.email ?? true,
              inApp: a.deliveryChannels?.inApp ?? true,
              ...a.deliveryChannels,
              ...(channel === 'whatsapp' ? { whatsappSentAt: timestamp } : {}),
              ...(channel === 'email' ? { emailSentAt: timestamp } : {}),
              ...(channel === 'link' ? { linkCopiedAt: timestamp } : {})
            },
            accessLogs: [
              ...(a.accessLogs || []),
              { timestamp, event, actor: 'Admin/User' }
            ]
          };
        }
        return a;
      })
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
    persistPublicCircleSubmission('kota_construction_and_infra', 'landApplications', newApp);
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
    persistPublicCircleSubmission('kota_construction_and_infra', 'landMisconductReports', newReport);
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
    persistPublicCircleSubmission('arian_trade_agency', 'miniStoreApplications', newApp);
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
    persistPublicCircleSubmission('kota_manpower_and_security', 'manpowerApplications', newApp);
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
    persistPublicCircleSubmission('kota_manufacturing_units', 'mfgApplications', newApp);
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
    persistPublicCircleSubmission('kota_manufacturing_units', 'mfgEnquiries', newEnq);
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
    persistPublicCircleSubmission('kota_fashion_design', 'fashionApplications', newApp);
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
    persistPublicCircleSubmission('siona_pharmacy', 'sionaApplications', newApp);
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
    persistPublicCircleSubmission('kota_leather_and_footwear', 'leatherApplications', newApp);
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
    persistPublicCircleSubmission('kota_gems_and_jewellery', 'gemsApplications', newApp);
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
    persistPublicCircleSubmission('kota_food_court', 'foodCourtApplications', newApp);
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
    persistPublicCircleSubmission('brick_industries', 'brickApplications', newApp);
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
    persistPublicCircleSubmission('kota_travel_agency', 'transportBookings', newReq);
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
    if (!isMainAdminRef.current) {
      persistPublicCircleSubmission('kota_travel_agency', 'travelVehicleOwners', newOwner);
    }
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
    if (!isMainAdminRef.current) {
      persistPublicCircleSubmission('kota_travel_agency', 'registeredAgencies', newAgency);
    }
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
    persistPublicCircleSubmission('victoria_global_educational_society', 'vgsTeacherApplications', newApp);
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
    persistPublicCircleSubmission('victoria_global_educational_society', 'vgsStaffApplications', newApp);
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

  const publicTeamMembers = useMemo(
    () =>
      buildPublicTeamMembers({
        approvedPartners,
        approvedNgos,
        miniStoreApplications,
        manpowerApplications,
        mfgTeam,
        mfgApplications,
        fashionApplications,
        sionaApplications,
        leatherApplications,
        gemsApplications,
        foodCourtApplications,
        brickApplications,
        vgsTeacherApplications,
        vgsStaffApplications,
        registeredAgencies,
        companyConfigs
      }),
    [
      approvedPartners,
      approvedNgos,
      miniStoreApplications,
      manpowerApplications,
      mfgTeam,
      mfgApplications,
      fashionApplications,
      sionaApplications,
      leatherApplications,
      gemsApplications,
      foodCourtApplications,
      brickApplications,
      vgsTeacherApplications,
      vgsStaffApplications,
      registeredAgencies,
      companyConfigs
    ]
  );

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
        kectMainAdminActive,
        setKectMainAdminActive,
        logoutAdmin,
        mainAdminServerToken,
        mainAdminServerName,
        adminUsername,
        adminServerRole,
        adminAssignedState,
        adminAssignedDistrict,
        adminSessionExpiresAt,
        adminMfaEnabled,
        adminPermissions,
        setMainAdminServerSession,
        dispatchAdminWhatsAppStatus,
        kotaGroupDb02SyncInfo,
        syncToKotaGroupDb02,
        applications,
        approvedPartners,
        agreements,
        agreementTemplates,
        ngoApplications,
        approvedNgos,
        publicTeamMembers,
        notifications,
        auditLogs,
        buildGeographicalCircleId,
        checkDuplicateCircle,
        submitApplication,
        approveApplication,
        rejectApplication,
        setApplicationPending,
        updatePartnerWorkflowStatus,
        submitNgoApplication,
        approveNgoApplication,
        rejectNgoApplication,
        addApprovedNgoDirect,
        updateApprovedNgo,
        addApprovedPartnerDirect,
        updateApprovedPartner,
        updateAgreementStatus,
        submitSecondPartyDetails,
        finalApproveAgreement,
        recordAgreementChannelEvent,
        updateAgreementTemplate,
        markNotificationRead,
        markAllNotificationsRead,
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
