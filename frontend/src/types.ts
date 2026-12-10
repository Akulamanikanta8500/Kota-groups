export type PartnerCategory = 'state' | 'parliamentary' | 'assembly' | 'taluka';

export type TileActionType = 'link' | 'subportal' | 'youtube' | 'none';

export interface CompanyTile {
  id: string;
  name: string;
  image: string;
  actionType: TileActionType;
  targetUrl?: string;
  subPortalId?: string;
  isDirectApp?: boolean;
  isActive: boolean;
  order: number;
  subtitle?: string;
}

export type RegistrationWorkflowStatus =
  | 'Submitted'
  | 'Pending'
  | 'Approved'
  | 'Agreement Sent'
  | 'Awaiting Acceptance'
  | 'Second Party Completed'
  | 'Final Review'
  | 'Final Approved'
  | 'Completed'
  | 'Rejected';

export interface UploadedDocumentItem {
  name: string;
  url: string;
  uploadedAt?: string;
}

export interface PartnerApplication {
  id: string;
  refNo: string;
  companyId: string;
  companyName: string;
  category: PartnerCategory;
  categoryLabel: string;
  applicantName: string;
  guardianName: string;
  fatherOrMotherName?: string;
  dob?: string;
  mobile: string;
  whatsapp: string;
  email: string;
  state: string;
  district?: string;
  parliamentaryConstituency?: string;
  assemblyConstituency?: string;
  taluka?: string;
  block?: string;
  mandal?: string;
  village?: string;
  circleId?: string;
  fullAddress: string;
  qualification?: string;
  experience?: string;
  publicMessage?: string;
  orgName?: string;
  orgLogoUrl?: string;
  photoUrl: string;
  passportPhotoUrl?: string;
  idProofUrl?: string;
  idProofName?: string;
  addressProofUrl?: string;
  addressProofName?: string;
  regCertUrl?: string;
  regCertName?: string;
  supportingDocUrl?: string;
  supportingDocName?: string;
  documentName?: string;
  status: 'pending' | 'approved' | 'rejected';
  workflowStatus?: RegistrationWorkflowStatus;
  isDuplicateOverride?: boolean;
  appliedAt: string;
  partnerId?: string;
  agreementId?: string;
  reviewNotes?: string;
  whatsappConsent?: {
    optedIn: boolean;
    allowRegistrationAlerts: boolean;
    allowIdAlerts: boolean;
    allowApprovalRejectionAlerts: boolean;
    allowStatusAlerts: boolean;
    consentedAt: string;
  };
}

export interface ApprovedPartner {
  id: string;
  partnerId: string;
  companyId: string;
  companyName: string;
  fullName: string;
  designation: string;
  category: PartnerCategory;
  state: string;
  district?: string;
  parliamentaryConstituency?: string;
  assemblyConstituency?: string;
  taluka?: string;
  block?: string;
  mandal?: string;
  circleId?: string;
  orgName?: string;
  orgLogoUrl?: string;
  qualification?: string;
  experience?: string;
  publicMessage?: string;
  fatherOrMotherName?: string;
  dob?: string;
  photoUrl: string;
  contactMobile?: string;
  contactEmail?: string;
  approvedDate: string;
}

export interface SecondPartySubmission {
  fullName: string;
  fatherOrMotherName: string;
  organizationName: string;
  mobile: string;
  email: string;
  address: string;
  idProofNumber: string;
  signatureName: string;
  submittedAt: string;
}

export interface PartnerAgreement {
  id: string;
  agreementNo: string;
  partnerId: string;
  applicationId: string;
  companyId: string;
  companyName: string;
  partnerName: string;
  category: PartnerCategory | 'ngo';
  categoryLabel: string;
  geographicalArea: string;
  generatedDate: string;
  status: 'Pending' | 'Sent' | 'Accepted' | 'Second Party Completed' | 'Final Review' | 'Final Approved' | 'Completed';
  templateContent: string;
  applicantMobile: string;
  applicantWhatsapp: string;
  applicantEmail: string;
  isOriginalLocked?: boolean;
  secureToken?: string;
  secondPartyDetails?: SecondPartySubmission;
  finalApprovedAt?: string;
  finalApprovedBy?: string;
  deliveryChannels?: {
    whatsapp: boolean;
    email: boolean;
    inApp: boolean;
    whatsappSentAt?: string;
    emailSentAt?: string;
    linkCopiedAt?: string;
  };
  accessLogs?: { timestamp: string; event: string; actor: string }[];
}

export interface NgoApplication {
  id: string;
  refNo: string;
  ngoName: string;
  registrationNumber: string;
  registrationType: string;
  founderChairmanName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  officeAddress: string;
  state: string;
  district?: string;
  taluka?: string;
  block?: string;
  mandal?: string;
  village?: string;
  activitiesSummary: string;
  logoUrl: string;
  photoUrls: string[];
  regCertName?: string;
  regCertUrl?: string;
  supportingDocs: UploadedDocumentItem[];
  appliedAt: string;
  status: RegistrationWorkflowStatus;
  approvedNgoId?: string;
  agreementId?: string;
  reviewNotes?: string;
  whatsappConsent?: {
    optedIn: boolean;
    allowRegistrationAlerts: boolean;
    allowIdAlerts: boolean;
    allowApprovalRejectionAlerts: boolean;
    allowStatusAlerts: boolean;
    consentedAt: string;
  };
}

export interface ApprovedNgo {
  id: string;
  ngoId: string;
  ngoName: string;
  registrationDetails: string;
  founderChairmanName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  officeAddress: string;
  state: string;
  district?: string;
  taluka?: string;
  block?: string;
  mandal?: string;
  activities: string;
  logoUrl: string;
  photoUrls: string[];
  approvedDate: string;
}

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  category: 'agreement' | 'approval' | 'submission' | 'system';
  refNo?: string;
  agreementId?: string;
  createdAt: string;
  read: boolean;
}

export interface AdminAuditLog {
  id: string;
  timestamp: string;
  action: string;
  targetId: string;
  actor: string;
  details: string;
}

export interface ContactInfo {
  officeAddress: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  googleMapsLocation: string;
  officePhotograph?: string;
  additionalInfo?: string;
}

export interface FounderProfile {
  name: string;
  title: string;
  photoUrl: string;
  bioContent: string;
  additionalImages?: string[];
  documents?: { title: string; url: string }[];
}

export interface SubCompanyConfig {
  id: string;
  name: string;
  shortName: string;
  categoryTag: string;
  themeColor: {
    primary: string;
    secondary: string;
    gradient: string;
    badge: string;
    border: string;
  };
  founder: FounderProfile;
  aboutText: string;
  contact: ContactInfo;
  logoImage?: string;
  heroBackgroundImage?: string;
  projectBackground: string;
  objectives: string[];
}

export interface ParliamentaryConstituencyData {
  id: string;
  name: string;
  districts: string[];
  assemblyConstituencies: string[];
  talukas?: string[];
  assemblyMapping?: Record<string, string[]>;
}

export interface IndianStateData {
  name: string;
  code: string;
  themeColor: string;
  type?: 'state' | 'ut';
  capital?: string;
  parliamentaryConstituencies: ParliamentaryConstituencyData[];
}

export interface SelectedGeography {
  state: string;
  parliamentaryConstituency: string;
  assemblyConstituency: string;
  taluka: string;
}

export type LandProposalType = 'sale' | 'joint_venture';

export interface LandApplication {
  id: string;
  refNo: string;
  proposalType: LandProposalType;
  // Applicant details
  applicantName: string;
  guardianName: string;
  mobile: string;
  whatsapp: string;
  email?: string;
  residentialAddress: string;
  // Land Location details
  state: string;
  district: string;
  mandal: string;
  village: string;
  surveyNumber: string;
  landArea: string;
  landType: string;
  roadAccess: string;
  hasWaterSource?: string;
  hasElectricity?: string;
  clearTitleConfirmation: boolean;
  // Valuation / Proposal terms
  expectedPricePerAcre?: string;
  totalExpectedPrice?: string;
  jvRatioTerms?: string;
  otherTermsNotes?: string;
  // Document checklist
  documentsUploaded?: string[];
  photoUrl?: string;
  // Processing status
  status: 'pending' | 'verified' | 'inspection_scheduled' | 'valuation_completed' | 'approved' | 'rejected';
  inspectionNotes?: string;
  appliedAt: string;
  languageUsed: string;
}

export interface LandMisconductReport {
  id: string;
  refNo: string;
  farmerName: string;
  mobile: string;
  state: string;
  district: string;
  surveyNumber?: string;
  committeeMemberName?: string;
  incidentDetails: string;
  status: 'investigating' | 'resolved' | 'dismissed';
  actionTaken?: string;
  submittedAt: string;
}

export type ExtendedRegistrationCategory = PartnerCategory | 'mini_departmental_store';

export type MiniStoreAppStatus = 'Pending' | 'Approved' | 'Rejected' | 'Contacted';

export interface MiniStoreApplication {
  id: string;
  refNo: string;
  companyId: string;
  companyName: string;
  // 1. Applicant Full Name
  applicantName: string;
  // 2. Father's / Husband's Name
  guardianName: string;
  // 3. Date of Birth
  dateOfBirth: string;
  // 4. Mobile Number
  mobileNumber: string;
  // 5. WhatsApp Number
  whatsappNumber: string;
  // 6. Email Address
  emailAddress: string;
  // 7. State
  state: string;
  // 8. District
  district: string;
  // 9. Mandal / Taluk / Block
  mandalBlock: string;
  // 10. Village / Town
  villageTown: string;
  // 11. Complete Residential Address
  residentialAddress: string;
  // 12. Educational Qualification
  educationalQualification: string;
  // 13. Current Occupation
  currentOccupation: string;
  // 14. Preferred Store Location
  preferredStoreLocation: string;
  // 15. Available Investment Capacity
  investmentCapacity: string;
  // 16. Applicant Photograph Upload
  photoUrl?: string;
  photoName?: string;
  // 17. Address Proof Upload
  addressProofUrl?: string;
  addressProofName?: string;
  // 18. Additional Documents Upload
  additionalDocsUrl?: string;
  additionalDocsName?: string;

  // Status and metadata
  status: MiniStoreAppStatus;
  adminNotes?: string;
  contactedAt?: string;
  appliedAt: string;
}

export type ManpowerAppStatus =
  | 'New Application'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Selected'
  | 'Not Selected'
  | 'On Hold';

export interface ManpowerApplication {
  id: string;
  applicationId: string; // e.g. KOTA-JOB-2026-XXXX
  fullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  age: string;
  gender: string;
  state: string;
  district: string;
  mandalTaluk: string;
  villageCity: string;
  educationalQualification: string;
  jobCategory: string;
  technicalSkills: string;
  workExperience: string;
  preferredJobLocation: string;
  expectedSalary?: string;
  resumeUrl?: string;
  resumeName?: string;
  photoUrl?: string;
  photoName?: string;
  status: ManpowerAppStatus;
  adminNotes?: string;
  matchedVacancyId?: string;
  interviewDate?: string;
  interviewVenue?: string;
  appliedAt: string;
}

export interface ManpowerVacancy {
  id: string;
  companyName: string;
  companyAddress: string;
  industry: string;
  state: string;
  district: string;
  jobPosition: string;
  jobCategory: string;
  numberOfVacancies: number;
  requiredQualification: string;
  requiredExperience: string;
  salaryRange: string;
  jobDescription: string;
  contactDetails: string;
  applicationDeadline: string;
  postedDate: string;
  isActive: boolean;
}

// =========================================================================
// KOTA MANUFACTURING UNITS TYPES
// =========================================================================

export type MfgRegistrationCategory =
  | 'entrepreneur'
  | 'employment'
  | 'skilled_worker'
  | 'technical_staff'
  | 'marketing_partner';

export type MfgRegistrationStatus =
  | 'New Application'
  | 'Under Review'
  | 'Shortlisted'
  | 'Approved'
  | 'In Training'
  | 'Centre Allocated'
  | 'Rejected';

export interface MfgProductCategory {
  id: string;
  name: string;
  teluguName?: string;
  icon: string;
  description: string;
  order: number;
  isPublished: boolean;
}

export interface MfgProduct {
  id: string;
  categoryId: string;
  name: string;
  specifications: string;
  packagingSize: string;
  estimatedCost: string;
  image?: string;
  description: string;
  isPublished: boolean;
}

export interface MfgTeamMember {
  id: string;
  fullName: string;
  designation: string;
  state: string;
  district: string;
  profileDescription: string;
  photoUrl: string;
  phone?: string;
  email?: string;
  status: 'approved' | 'pending' | 'draft';
}

export interface MfgLocationCenter {
  id: string;
  centerName: string;
  state: string;
  district: string;
  mandalBlock: string;
  village: string;
  capacity: string;
  operationalStatus: 'active' | 'under_construction' | 'proposed';
  productsManufactured: string[];
  inChargeName: string;
  contactPhone: string;
}

export interface MfgApplication {
  id: string;
  applicationId: string; // e.g. KOTA-MFG-2026-XXXX
  category: MfgRegistrationCategory;
  applicantName: string;
  guardianName: string;
  dateOfBirth: string;
  gender: string;
  mobile: string;
  whatsapp: string;
  email: string;
  state: string;
  district: string;
  mandalBlock: string;
  villageTown: string;
  address: string;
  qualification: string;
  experienceYears: string;
  preferredProductCategory: string;
  investmentCapacity?: string;
  proposedLandBuilding?: string;
  technicalSkills?: string;
  photoUrl?: string;
  docUrl?: string;
  status: MfgRegistrationStatus;
  adminNotes?: string;
  assignedCenter?: string;
  appliedAt: string;
}

export interface MfgEnquiry {
  id: string;
  type: 'wholesale' | 'retail' | 'distributor' | 'mini_store_supply' | 'general';
  name: string;
  organization?: string;
  mobile: string;
  email?: string;
  state: string;
  district: string;
  productInterest: string;
  message: string;
  status: 'new' | 'contacted' | 'resolved';
  submittedAt: string;
}

export interface MfgMDProfile {
  name: string;
  designation: string;
  photograph: string;
  heading: string;
  introduction: string;
  biography: string;
  message: string;
  responsibilities: string[];
  additionalInfo: string;
  lastPublishedAt?: string;
}

// =========================================================================
// KOTA FASHION DESIGNING TYPES
// =========================================================================

export type FashionApplicationStatus =
  | 'New Application'
  | 'Under Verification'
  | 'Certificate Verification'
  | 'Eligible'
  | 'Approved'
  | 'Pending'
  | 'Self-Employment Planning'
  | 'Business Establishment'
  | 'Completed';

export type FashionAdminRole =
  | 'Main Admin'
  | 'National Admin'
  | 'State Admin'
  | 'District Admin';

export interface FashionApplication {
  id: string;
  applicationId: string; // e.g. KOTA-FD-2026-XXXX
  fullName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  gender: string;
  age: string;
  state: string;
  district: string;
  mandalTaluk: string;
  villageTown: string;
  qualification: string;
  courseCompleted: string;
  instituteName: string;
  certificateNumber: string;
  completionYear: string;
  previousExperience: string;
  skills: string[];
  businessExperience: string;
  financialBackground: string;
  preferredLocation: string;
  hasWorkspace: boolean;
  hasSewingMachines: boolean;
  certificateUrl?: string;
  idProofUrl?: string;
  photoUrl?: string;
  additionalInfo?: string;
  declarationAccepted: boolean;
  status: FashionApplicationStatus;
  supportProvided?: string;
  adminNotes?: string;
  reviewedBy?: string;
  appliedAt: string;
}

export interface FashionBeneficiaryUnit {
  id: string;
  beneficiaryId: string; // e.g. KOTA-BEN-FD-001
  beneficiaryName: string;
  applicationId?: string;
  state: string;
  district: string;
  businessName: string;
  businessAddress: string;
  businessCategory: string;
  equipmentDetails: string;
  establishmentDate: string;
  businessStatus: 'Active' | 'Planning' | 'Scaling' | 'Under Support';
  contactInformation: string;
}

export interface FashionAnnouncement {
  id: string;
  title: string;
  date: string;
  content: string;
  category: string;
  isPublished: boolean;
}

// =============================================================================
// SIONA PHARMACY – NATIONAL SELF-EMPLOYMENT PROJECT TYPES
// =============================================================================

export type SionaPharmacyStatus =
  | 'New Application'
  | 'Under Verification'
  | 'Document Verification'
  | 'Eligible'
  | 'Approved'
  | 'Pending'
  | 'Rejected'
  | 'Agreement Process'
  | 'Store Setup'
  | 'Operational';

export type SionaAdminRole =
  | 'Main Administrator'
  | 'National Management'
  | 'State Management'
  | 'District Management';

export type PharmacyQualificationType =
  | 'D.Pharm'
  | 'B.Pharm'
  | 'M.Pharm'
  | 'Pharm.D'
  | 'Other';

export interface SionaPharmacyApplication {
  id: string;
  applicationId: string; // e.g. KOTA-SP-2026-XXXX
  // 21 Fields specified in prompt:
  applicantFullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  state: string;
  district: string;
  mandalTaluk: string;
  villageTown: string;
  educationalQualification: string;
  pharmacyQualification: PharmacyQualificationType;
  pharmacyRegNumber: string;
  registrationValidity: string;
  previousWorkExperience: string;
  financialBackground: string;
  preferredPharmacyLocation: string;
  availableShopPremises: 'Yes' | 'No';
  shopDetails?: string;
  educationalCertUrl?: string;
  pharmacyRegCertUrl?: string;
  identityProofUrl?: string;
  photoUrl?: string;
  additionalInformation?: string;
  declarationAccepted: boolean;
  // Administration metadata:
  status: SionaPharmacyStatus;
  adminNotes?: string;
  assignedStateTeam?: string;
  reviewedBy?: string;
  appliedAt: string;
}

export interface SionaPharmacyOutlet {
  id: string;
  outletId: string; // e.g. SIONA-MED-AP-001
  pharmacyName: string;
  state: string;
  district: string;
  townVillage: string;
  authorizedPharmacistName: string;
  pharmacistRegNumber: string;
  pharmacyLicenceDetails: string;
  shopAddress: string;
  contactNumber: string;
  openingDate: string;
  operationalStatus: 'Verified & Operational' | 'Store Setup in Progress' | 'Licence Verification Pending' | 'Approved';
  gpsLocation?: string;
}

export interface SionaPharmacyAnnouncement {
  id: string;
  title: string;
  date: string;
  content: string;
  category: 'Licensing & Compliance' | 'New Store Launch' | 'Application Call' | 'Supply & Quality' | 'Trust Advisory';
  isPublished: boolean;
}

// ============================================================================
// KOTA LEATHER & FOOTWEAR – NATIONAL SELF-EMPLOYMENT PROJECT TYPES
// ============================================================================
export type LeatherFootwearCategory =
  | 'leather_manufacturing'
  | 'footwear_manufacturing'
  | 'footwear_retail_shop';

export type LeatherFootwearStatus =
  | 'New Application'
  | 'Under Verification'
  | 'Document Verification'
  | 'Business Proposal Review'
  | 'Eligible'
  | 'Approved'
  | 'Support Planning'
  | 'Manufacturing Unit Establishment'
  | 'Footwear Shop Establishment'
  | 'Operational'
  | 'Pending'
  | 'Rejected';

export type LeatherAdminRole =
  | 'Main Administrator'
  | 'National Management'
  | 'State Management'
  | 'District Management';

export interface LeatherFootwearApplication {
  id: string;
  applicationId: string; // e.g. KOTA-LEATH-2026-XXXX
  category: LeatherFootwearCategory;
  // Common details:
  applicantFullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  age: string;
  gender: string;
  state: string;
  district: string;
  mandalTaluk: string;
  villageTown: string;
  educationalQualification: string;
  technicalTraining: string;
  workExperience: string;
  financialBackground: string;
  preferredBusinessLocation: string;
  photoUrl?: string;
  identityProofUrl?: string;
  additionalInformation?: string;
  declarationAccepted: boolean;
  // Additional Manufacturing Details:
  leatherExperience?: string;
  manufacturingSkills?: string;
  previousMfgExperience?: string;
  proposedProducts?: string;
  requiredMachinery?: string;
  proposedCapacity?: string;
  availableWorkspace?: string;
  proposedEmployees?: string;
  estimatedInvestment?: string;
  // Additional Retail Shop Details:
  retailExperience?: string;
  preferredShopLocation?: string;
  availablePremises?: 'Yes' | 'No';
  premisesOwnershipRental?: string;
  approximateShopSize?: string;
  proposedBusinessPlan?: string;
  expectedInitialInvestment?: string;
  // Administrative metadata:
  status: LeatherFootwearStatus;
  adminNotes?: string;
  assignedOfficer?: string;
  supportProvided?: string;
  appliedAt: string;
}

export interface LeatherBusinessUnit {
  id: string;
  businessId: string; // e.g. KOTA-UNIT-TN-001
  name: string;
  ownerName: string;
  state: string;
  district: string;
  mandalTaluk: string;
  businessAddress: string;
  category: 'Leather Manufacturing' | 'Footwear Manufacturing' | 'Footwear Retail Shop';
  products: string;
  establishmentDate: string;
  employmentGenerated: string;
  businessStatus: 'Operational' | 'Establishment Phase' | 'Approved & Setup';
  contactNumber: string;
}

// ============================================================================
// KOTA GEMS & JEWELLERY – NATIONAL SELF-EMPLOYMENT PROJECT TYPES
// ============================================================================
export type GemsJewelleryStatus =
  | 'New Application'
  | 'Under Verification'
  | 'Property Verification'
  | 'Business Proposal Review'
  | 'Eligible'
  | 'Investor Matching'
  | 'Investment Discussion'
  | 'Agreement Pending'
  | 'Approved'
  | 'Shop Establishment'
  | 'Operational'
  | 'Rejected / On Hold';

export type GemsAdminRole =
  | 'Main Administrator'
  | 'National Management'
  | 'State Management'
  | 'District Management'
  | 'Authorized Investment Management';

export interface GemsJewelleryApplication {
  id: string;
  applicationId: string; // e.g. KOTA-GEMS-2026-XXXX
  // 23 Fields:
  applicantFullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  state: string;
  district: string;
  mandalHeadquarters: string;
  villageTown: string;
  educationalQualification: string;
  previousBusinessExperience: string;
  jewelleryBusinessExperience: string;
  preferredShopLocation: string;
  availableShopPremises: 'Yes' | 'No';
  propertyOwnershipStatus: string;
  propertySecurityAvailability: 'Yes' | 'No';
  propertyLocationDetails: string;
  approximatePropertyValue: string;
  propertyDocumentsUrl?: string;
  identityProofUrl?: string;
  photographUrl?: string;
  financialBackground: string;
  proposedBusinessPlan: string;
  additionalInformation?: string;
  declarationAccepted: boolean;
  // Admin fields:
  status: GemsJewelleryStatus;
  matchedInvestorId?: string;
  adminNotes?: string;
  assignedManagement?: string;
  appliedAt: string;
}

export interface GemsInvestor {
  id: string;
  investorId: string; // e.g. INV-2026-001
  investorName: string;
  companyName?: string;
  mobileNumber: string;
  emailAddress: string;
  state: string;
  district: string;
  investmentCapacity: string;
  preferredBusinessLocation: string;
  investmentPreferences: string;
  contactDetails: string;
  verificationStatus: 'Verified' | 'Under Review' | 'Active Agreement';
}

export interface GemsOutlet {
  id: string;
  outletId: string; // e.g. KGJ-OUT-001
  shopName: string;
  state: string;
  district: string;
  mandalHeadquarters: string;
  shopAddress: string;
  businessOwner: string;
  investmentDetails: string;
  establishmentDate: string;
  businessRegistrationDetails: string;
  gstDetails: string;
  operationalStatus: 'Operational' | 'Shop Setup in Progress' | 'Approved';
}

// ============================================================================
// KOTA FOOD COURT – NATIONAL SELF-EMPLOYMENT PROJECT TYPES
// ============================================================================
export type FoodCourtStatus =
  | 'New Application'
  | 'Under Verification'
  | 'Documents Pending'
  | 'Eligible'
  | 'Training Scheduled'
  | 'Training In Progress'
  | 'Training Completed'
  | 'Training Assessment'
  | 'Approved'
  | 'Establishment Planning'
  | 'Operational'
  | 'Pending'
  | 'Rejected';

export type FoodCourtAdminRole =
  | 'Main Administrator'
  | 'National Management'
  | 'State Management'
  | 'District Management'
  | 'Training Coordinator';

export interface FoodCourtApplication {
  id: string;
  applicationId: string; // e.g. KOTA-FOOD-2026-XXXX
  // Applicant Information:
  applicantFullName: string;
  guardianName: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  age: string;
  gender: string;
  // Address Details:
  state: string;
  district: string;
  mandalTaluk: string;
  villageTown: string;
  fullAddress: string;
  pincode: string;
  // Employment and Background:
  educationalQualification: string;
  currentEmploymentStatus: string;
  previousWorkExperience: string;
  foodPreparationExperience: string;
  hotelRestaurantExperience: string;
  familyBackground: string;
  financialBackground: string;
  // Food Court Business Details:
  preferredMandalHQ: string;
  preferredLocation: string;
  availablePremises: 'Yes' | 'No';
  hasFoodPrepExperience: 'Yes' | 'No';
  willingToAttendTraining: 'Yes' | 'No';
  preferredFoodCategories: string[];
  estimatedInvestment?: string;
  // Document Uploads:
  identityProofUrl?: string;
  addressProofUrl?: string;
  photoUrl?: string;
  experienceCertUrl?: string;
  otherDocsUrl?: string;
  declarationAccepted: boolean;
  // Admin Metadata:
  status: FoodCourtStatus;
  adminNotes?: string;
  trainingBatch?: string;
  assessmentResult?: string;
  assignedOfficer?: string;
  appliedAt: string;
}

export interface FoodCourtTrainingRecord {
  id: string;
  trainingId: string; // e.g. TRN-KFC-001
  applicantId: string;
  applicantName: string;
  trainingCategory: 'South Indian Food' | 'North Indian Food' | 'Regional Indian Foods' | 'Hygiene & Management';
  batchNumber: string;
  startDate: string;
  endDate: string;
  attendancePercentage: number;
  assessmentResult: 'Pending' | 'Passed' | 'Distinction' | 'Needs Retraining';
  remarks: string;
}

export interface FoodCourtOutlet {
  id: string;
  outletId: string; // e.g. KFC-MDL-001
  name: string;
  state: string;
  district: string;
  mandalHeadquarters: string;
  address: string;
  operatorName: string;
  contactNumber: string;
  cuisinesOffered: string;
  fssaiNumber: string;
  establishmentDate: string;
  operationalStatus: 'Operational' | 'Establishment Planning' | 'Approved & In Setup';
}

// ============================================================================
// KOTA BRICK INDUSTRY – NATIONAL SELF-EMPLOYMENT PROJECT TYPES
// ============================================================================
export type BrickIndustryStatus =
  | 'New Application'
  | 'Under Verification'
  | 'Documents Pending'
  | 'Location Verification'
  | 'Land Assessment'
  | 'Market Feasibility'
  | 'Project Report Preparation'
  | 'Investor Discussion'
  | 'Financial Evaluation'
  | 'Approved'
  | 'Establishment Planning'
  | 'Machinery Installation'
  | 'Production Started'
  | 'Operational'
  | 'Pending'
  | 'Rejected';

export type BrickAdminRole =
  | 'Main Administrator'
  | 'National Management'
  | 'State Management'
  | 'District Management'
  | 'Industrial Project Officer';

export interface BrickIndustryApplication {
  id: string;
  applicationId: string; // e.g. KOTA-BRICK-2026-XXXX
  // A. Applicant Information:
  applicantFullName: string;
  guardianName: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  age: string;
  gender: string;
  // B. Address Information:
  state: string;
  district: string;
  talukBlockMandal: string;
  villageTown: string;
  fullAddress: string;
  pincode: string;
  // C. Applicant Background:
  educationalQualification: string;
  currentEmploymentStatus: string;
  previousBusinessExperience: string;
  brickManufacturingExperience: string;
  technicalSkills: string;
  financialBackground: string;
  familyBackground: string;
  // D. Proposed Brick Industry Details:
  preferredIndustryLocation: string;
  preferredMandalHQ: string;
  landAvailable: 'Yes' | 'No';
  landOwnership: 'Own' | 'Lease' | 'Proposed';
  approximateLandArea: string;
  landLocation: string;
  estimatedProductionCapacity: string;
  proposedEmployees: string;
  machineryAvailability: string;
  electricityWaterAvailability: string;
  estimatedProjectInvestment: string;
  applicantContribution: string;
  investorSupportRequired: 'Yes' | 'No';
  // E. Document Uploads:
  identityProofUrl?: string;
  addressProofUrl?: string;
  photoUrl?: string;
  landDocsUrl?: string;
  experienceCertUrl?: string;
  otherDocsUrl?: string;
  declarationAccepted: boolean;
  // Admin fields:
  status: BrickIndustryStatus;
  adminNotes?: string;
  investorDiscussionNotes?: string;
  feasibilityRating?: string;
  assignedOfficer?: string;
  appliedAt: string;
}

export interface BrickInvestmentRecord {
  id: string;
  recordId: string; // e.g. INV-BRK-001
  applicationId: string;
  applicantName: string;
  location: string;
  investorName: string;
  proposedInvestmentAmount: string;
  discussionDate: string;
  discussionStage: 'Initial Meeting' | 'Due Diligence' | 'Terms Negotiation' | 'Approved' | 'Declined';
  notes: string;
}

export interface BrickManufacturingUnit {
  id: string;
  unitId: string; // e.g. KBI-UNIT-001
  name: string;
  state: string;
  district: string;
  talukMandal: string;
  unitAddress: string;
  operatorName: string;
  brickType: 'Eco Fly-Ash Bricks' | 'Red Clay Wire-Cut Kiln' | 'Concrete Paver & Solid Blocks';
  dailyProductionCapacity: string;
  employeesCount: string;
  contactNumber: string;
  pollutionClearanceNumber: string;
  establishmentDate: string;
  operationalStatus: 'Operational' | 'Machinery Installation' | 'Establishment Planning' | 'Approved';
}

// ============================================================================
// KOTA TRAVELS – PUBLIC AND PRIVATE TRANSPORT REQUIREMENT TYPES
// ============================================================================
export type TransportCustomerCategory =
  | 'Kota Group Company / Department'
  | 'Private Company'
  | 'Business Organization'
  | 'Business Organization / Commercial Enterprise'
  | 'Individual Customer'
  | 'Educational Institution / School / College'
  | 'NGO / Trust / Institution'
  | 'NGO / Charitable Trust / Event Organizer'
  | 'Other Organization';

export type TransportServiceOption =
  | 'Book a Vehicle'
  | 'Request a Transport Quotation'
  | 'Regular Transport Contract';

export type TransportBookingStatus =
  | 'Request Submitted'
  | 'Under Review'
  | 'Vehicle Available'
  | 'Vehicle Search in Progress'
  | 'Quotation Prepared'
  | 'Quotation Sent'
  | 'Quotation Accepted'
  | 'Customer Confirmation Pending'
  | 'Advance Paid'
  | 'Booking Confirmed'
  | 'Vehicle Assigned'
  | 'Trip Started'
  | 'Service In Progress'
  | 'Service Completed'
  | 'Cancelled'
  | 'Refund Processed';

export interface TransportRequirementBooking {
  id: string;
  requestId: string; // e.g. KOTA-TRV-REQ-2026-XXXX
  customerCategory: TransportCustomerCategory;
  organizationName?: string;
  contactPersonName: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress?: string;
  state: string;
  district: string;
  mandalTaluk: string;
  fullAddress: string;
  gstNumber?: string;
  serviceOption: TransportServiceOption;
  vehicleCategory: 'Passenger Vehicles' | 'Goods Transportation';
  vehicleType: string;
  numberOfVehicles: number;
  passengersOrLoad: string;
  pickupLocation: string;
  destination: string;
  journeyDate: string;
  journeyTime: string;
  tripType: 'One-way' | 'Round Trip' | 'Multi-Day Tour' | 'Full Day Rental' | 'Recurring / Regular Contract';
  duration: string;
  recurrence: 'One-time Requirement' | 'Weekly' | 'Monthly' | 'Recurring / Regular Contract';
  additionalInstructions?: string;
  // Status & Matching Workflow:
  status: TransportBookingStatus;
  estimatedQuotation?: string;
  applicableCharges?: string;
  paymentTerms?: string;
  assignedVehicleId?: string;
  assignedVehicleDetails?: string;
  assignedDriverOrAgency?: string;
  adminNotes?: string;
  submittedAt: string;
}

export interface TravelVehicleOwner {
  id: string;
  ownerId: string; // e.g. TRV-OWN-001
  ownerName: string;
  mobileNumber: string;
  state: string;
  district: string;
  vehicleType: string;
  vehicleNumber: string;
  seatingOrLoadCapacity: string;
  permitStatus: string;
  verificationStatus: 'Verified' | 'Under Review' | 'Active';
}

export interface RegisteredTravelAgency {
  id: string;
  agencyId: string; // e.g. TRV-AGN-001
  agencyName: string;
  contactPerson: string;
  mobileNumber: string;
  state: string;
  district: string;
  city: string;
  fleetSize: number;
  servicesOffered: string[];
  status: 'Verified Partner' | 'Pending Verification';
}

// ============================================================================
// VICTORIA GLOBAL SCHOOL – RURAL EDUCATION & EMPLOYMENT PROJECT TYPES
// ============================================================================
export type VGSApplicationStatus =
  | 'New Application'
  | 'Under Verification'
  | 'Documents Pending'
  | 'Qualification Verified'
  | 'Interview Scheduled'
  | 'Selected'
  | 'Training Scheduled'
  | 'Training Completed'
  | 'Appointment Approved'
  | 'School Allocation'
  | 'Joined'
  | 'Pending'
  | 'Rejected';

export type VGSSchoolStaffPosition =
  | 'School Principal'
  | 'Vice Principal'
  | 'Academic Coordinator'
  | 'School Administrator'
  | 'Accountant'
  | 'Office Assistant'
  | 'Receptionist'
  | 'Computer Operator'
  | 'Librarian'
  | 'Laboratory Assistant'
  | 'School Counsellor'
  | 'Nurse / Healthcare Staff'
  | 'Transport Coordinator'
  | 'Driver'
  | 'Security Staff'
  | 'Housekeeping Staff'
  | 'Other School Support Staff';

export interface VGSTeacherApplication {
  id: string;
  applicationId: string; // e.g. VGS-TCH-2026-XXXX
  // Personal Details:
  fullName: string;
  guardianName: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  dateOfBirth: string;
  gender: string;
  fullAddress: string;
  state: string;
  district: string;
  mandalTaluk: string;
  gramPanchayat: string;
  village: string;
  // Educational Qualifications:
  highestQualification: string;
  degreeDetails: string;
  teacherTrainingQualification: string; // B.Ed / D.El.Ed / Other
  relevantCertificates?: string;
  yearOfCompletion: string;
  institutionName: string;
  // Teaching Experience:
  totalExperience: string;
  previousSchoolName: string;
  subjectsClassesHandled: string;
  englishCommunicationSkills: 'Basic' | 'Good' | 'Fluent' | 'Expert';
  nurseryTeachingExperience: 'Yes' | 'No';
  primaryTeachingExperience: 'Yes' | 'No';
  // Preferred Employment Details:
  preferredState: string;
  preferredDistrict: string;
  preferredMandal: string;
  preferredGramPanchayat: string;
  preferredSchoolLocation: string;
  preferredTeachingClasses: string;
  expectedSalary: string;
  availabilityToJoin: string;
  // Documents & Management Ownership:
  resumeUrl?: string;
  photoUrl?: string;
  certificatesUrl?: string;
  managementParticipationInterest: 'Yes' | 'No';
  declarationAccepted: boolean;
  // Administrative Workflow:
  status: VGSApplicationStatus;
  interviewDate?: string;
  interviewNotes?: string;
  assignedSchoolId?: string;
  adminNotes?: string;
  appliedAt: string;
}

export interface VGSStaffApplication {
  id: string;
  applicationId: string; // e.g. VGS-STF-2026-XXXX
  position: VGSSchoolStaffPosition;
  fullName: string;
  guardianName: string;
  mobileNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  dateOfBirth: string;
  gender: string;
  fullAddress: string;
  state: string;
  district: string;
  mandalTaluk: string;
  gramPanchayat: string;
  highestQualification: string;
  relevantExperience: string;
  previousOrganization?: string;
  preferredLocation: string;
  expectedSalary: string;
  availabilityToJoin: string;
  resumeUrl?: string;
  photoUrl?: string;
  declarationAccepted: boolean;
  status: VGSApplicationStatus;
  interviewDate?: string;
  adminNotes?: string;
  appliedAt: string;
}

export interface VGSSchoolProposal {
  id: string;
  schoolId: string; // e.g. VGS-GP-AP-001
  schoolName: string;
  state: string;
  district: string;
  mandal: string;
  gramPanchayat: string;
  village: string;
  proposedClasses: string; // e.g. "Nursery to Class 1 (Phase 1, 2027)"
  infrastructureStatus: string;
  registeredTeachersCount: number;
  approvalStatus: 'Approved' | 'Proposal Under Verification' | 'Infrastructure Planning' | 'Ready for 2027 Academic Year';
  operationalYear: string;
}

// ============================================================================
// PUBLIC OUR TEAM & GEOGRAPHICAL LAYOUT TYPES (PRIVACY-SAFE — NO PHONE/EMAIL)
// ============================================================================
export type GeoLayoutLevel = 'all' | 'state' | 'district' | 'taluka' | 'block' | 'mandal';

export interface PublicTeamMember {
  id: string;
  recordCode: string;
  circleId: string;
  circleName: string;
  fullName: string;
  designation: string;
  message?: string;
  photoUrl: string;
  orgName?: string;
  orgLogoUrl?: string;
  partnerCategory?: PartnerCategory;
  state: string;
  district?: string;
  parliamentaryConstituency?: string;
  assemblyConstituency?: string;
  taluka?: string;
  block?: string;
  mandal?: string;
  approvedDate?: string;
  badgeLabel: string;
  sourceType:
    | 'partner'
    | 'ngo'
    | 'mini_store'
    | 'manpower'
    | 'mfg_team'
    | 'mfg_app'
    | 'fashion'
    | 'siona'
    | 'leather'
    | 'gems'
    | 'food_court'
    | 'brick'
    | 'vgs_teacher'
    | 'vgs_staff'
    | 'travel_agency';
}
