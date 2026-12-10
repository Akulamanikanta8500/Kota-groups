import {
  ApprovedNgo,
  ApprovedPartner,
  BrickIndustryApplication,
  FashionApplication,
  FoodCourtApplication,
  GemsJewelleryApplication,
  GeoLayoutLevel,
  LeatherFootwearApplication,
  ManpowerApplication,
  MfgApplication,
  MfgTeamMember,
  MiniStoreApplication,
  PublicTeamMember,
  RegisteredTravelAgency,
  SelectedGeography,
  SionaPharmacyApplication,
  SubCompanyConfig,
  VGSStaffApplication,
  VGSTeacherApplication
} from '../types';

export interface BuildPublicTeamInput {
  approvedPartners: ApprovedPartner[];
  approvedNgos: ApprovedNgo[];
  miniStoreApplications: MiniStoreApplication[];
  manpowerApplications: ManpowerApplication[];
  mfgTeam: MfgTeamMember[];
  mfgApplications: MfgApplication[];
  fashionApplications: FashionApplication[];
  sionaApplications: SionaPharmacyApplication[];
  leatherApplications: LeatherFootwearApplication[];
  gemsApplications: GemsJewelleryApplication[];
  foodCourtApplications: FoodCourtApplication[];
  brickApplications: BrickIndustryApplication[];
  vgsTeacherApplications: VGSTeacherApplication[];
  vgsStaffApplications: VGSStaffApplication[];
  registeredAgencies: RegisteredTravelAgency[];
  companyConfigs: Record<string, SubCompanyConfig>;
}

const DEFAULT_AVATAR = './assets/aistudio/kg_log_5b02f426.jpeg';

const cleanText = (val?: string): string => (val || '').trim();

const parseSubJurisdiction = (
  combinedValue?: string,
  explicit?: { taluka?: string; block?: string; mandal?: string }
): { taluka?: string; block?: string; mandal?: string } => {
  const taluka = cleanText(explicit?.taluka);
  const block = cleanText(explicit?.block);
  const mandal = cleanText(explicit?.mandal);
  const raw = cleanText(combinedValue);

  const lower = (taluka || raw).toLowerCase();
  const isMandalNamed = lower.includes('mandal') || lower.includes('mdl');
  const isBlockNamed = lower.includes('block') || lower.includes('blk');

  return {
    taluka: taluka || raw || undefined,
    block: block || (isBlockNamed ? (taluka || raw) : raw && !isMandalNamed ? raw : undefined),
    mandal: mandal || (isMandalNamed ? (taluka || raw) : raw && !isBlockNamed ? raw : undefined)
  };
};

const sanitizeMessage = (msg?: string): string | undefined => {
  const text = cleanText(msg);
  if (!text) return undefined;
  // Strip accidental email addresses or 10+ digit phone numbers if ever entered inside intro notes
  const sanitized = text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[protected]')
    .replace(/(\+?\d[\d\s-]{8,}\d)/g, '[protected]')
    .trim();
  return sanitized || undefined;
};

export function buildPublicTeamMembers(input: BuildPublicTeamInput): PublicTeamMember[] {
  const members: PublicTeamMember[] = [];
  const getCompanyName = (id: string, fallback: string) =>
    input.companyConfigs[id]?.name || fallback;

  // 1. Core Geographical Circle Partners (Approved by Main Admin)
  for (const p of input.approvedPartners) {
    if (!p.fullName) continue;
    // Never leak KECT into Kota Group directory if any record ever referenced it
    if (p.companyId === 'kota_education_and_charitable_trust') continue;

    const geo = parseSubJurisdiction(p.taluka, {
      taluka: p.taluka,
      block: p.block,
      mandal: p.mandal
    });

    const fallbackMsg = p.publicMessage
      ? p.publicMessage
      : p.experience
      ? p.experience
      : p.orgName && p.qualification
      ? `${p.orgName} · ${p.qualification}`
      : p.orgName || p.qualification;

    members.push({
      id: `partner:${p.id}`,
      recordCode: p.partnerId,
      circleId: p.companyId || 'kota_group_india',
      circleName: p.companyName || getCompanyName(p.companyId, 'KOTA GROUP INDIA'),
      fullName: p.fullName,
      designation: p.designation,
      message: sanitizeMessage(fallbackMsg),
      photoUrl: p.photoUrl || DEFAULT_AVATAR,
      orgName: p.orgName,
      orgLogoUrl: p.orgLogoUrl,
      partnerCategory: p.category,
      state: p.state || 'India',
      district: cleanText(p.district) || undefined,
      parliamentaryConstituency: cleanText(p.parliamentaryConstituency) || undefined,
      assemblyConstituency: cleanText(p.assemblyConstituency) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: p.approvedDate,
      badgeLabel: 'Approved Partner',
      sourceType: 'partner'
    });
  }

  // 2. Approved Associated NGOs
  for (const ngo of input.approvedNgos) {
    const geo = parseSubJurisdiction(ngo.taluka, {
      taluka: ngo.taluka,
      block: ngo.block,
      mandal: ngo.mandal
    });
    members.push({
      id: `ngo:${ngo.id}`,
      recordCode: ngo.ngoId,
      circleId: 'kota_group_india',
      circleName: 'KOTA GROUP INDIA · Associated NGOs',
      fullName: ngo.founderChairmanName,
      designation: `Founder / Chairman — ${ngo.ngoName}`,
      message: sanitizeMessage(ngo.activities),
      photoUrl: ngo.logoUrl || DEFAULT_AVATAR,
      orgName: ngo.ngoName,
      orgLogoUrl: ngo.logoUrl,
      state: ngo.state || 'India',
      district: cleanText(ngo.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: ngo.approvedDate,
      badgeLabel: 'Approved NGO',
      sourceType: 'ngo'
    });
  }

  // 3. Arian Trade Agency — Approved Mini Departmental Store Partners
  for (const app of input.miniStoreApplications) {
    if (app.status !== 'Approved') continue;
    const geo = parseSubJurisdiction(app.mandalBlock);
    members.push({
      id: `ministore:${app.id}`,
      recordCode: app.refNo,
      circleId: 'arian_trade_agency',
      circleName: getCompanyName('arian_trade_agency', 'ARIAN TRADE AGENCY'),
      fullName: app.applicantName,
      designation: 'Approved Mini Departmental Store Partner',
      message: sanitizeMessage(
        app.preferredStoreLocation
          ? `Store Zone: ${app.preferredStoreLocation}`
          : app.educationalQualification
      ),
      photoUrl: app.photoUrl || './assets/aistudio/arian__2__2c1c8765.jpeg',
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: 'Approved Store Partner',
      sourceType: 'mini_store'
    });
  }

  // 4. Kota Manpower & Security Services — Selected Candidates
  for (const app of input.manpowerApplications) {
    if (app.status !== 'Selected') continue;
    const geo = parseSubJurisdiction(app.mandalTaluk);
    members.push({
      id: `manpower:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'kota_manpower_and_security',
      circleName: getCompanyName('kota_manpower_and_security', 'KOTA MANPOWER AND SECURITY SERVICES'),
      fullName: app.fullName,
      designation: `Selected ${app.jobCategory || 'Workforce Professional'}`,
      message: sanitizeMessage(app.workExperience || app.technicalSkills || app.educationalQualification),
      photoUrl: app.photoUrl || './assets/aistudio/man_powar_cfbaf194.jpeg',
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: 'Selected Candidate',
      sourceType: 'manpower'
    });
  }

  // 5A. Kota Manufacturing Units — Approved Core Team
  for (const member of input.mfgTeam) {
    if (member.status !== 'approved') continue;
    members.push({
      id: `mfgteam:${member.id}`,
      recordCode: member.id.toUpperCase(),
      circleId: 'kota_manufacturing_units',
      circleName: getCompanyName('kota_manufacturing_units', 'KOTA MANUFACTURING UNITS'),
      fullName: member.fullName,
      designation: member.designation,
      message: sanitizeMessage(member.profileDescription),
      photoUrl: member.photoUrl || './assets/aistudio/kota-5_79651f4c.jpeg',
      state: member.state,
      district: cleanText(member.district) || undefined,
      badgeLabel: 'Approved Leadership',
      sourceType: 'mfg_team'
    });
  }

  // 5B. Kota Manufacturing Units — Approved & Allocated Applications
  for (const app of input.mfgApplications) {
    if (app.status !== 'Approved' && app.status !== 'Centre Allocated') continue;
    const geo = parseSubJurisdiction(app.mandalBlock);
    members.push({
      id: `mfgapp:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'kota_manufacturing_units',
      circleName: getCompanyName('kota_manufacturing_units', 'KOTA MANUFACTURING UNITS'),
      fullName: app.applicantName,
      designation: `Approved ${app.category.replace(/_/g, ' ')} (${app.preferredProductCategory})`,
      message: sanitizeMessage(
        app.assignedCenter ? `Centre: ${app.assignedCenter}` : app.qualification
      ),
      photoUrl: app.photoUrl || './assets/aistudio/kota-5_79651f4c.jpeg',
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: app.status,
      sourceType: 'mfg_app'
    });
  }

  // 6. Kota Fashion Designing — Approved & Completed Candidates
  for (const app of input.fashionApplications) {
    if (app.status !== 'Approved' && app.status !== 'Completed') continue;
    const geo = parseSubJurisdiction(app.mandalTaluk);
    members.push({
      id: `fashion:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'kota_fashion_design',
      circleName: getCompanyName('kota_fashion_design', 'KOTA FASHION DESIGNING'),
      fullName: app.fullName,
      designation: 'Approved Fashion Designing Entrepreneur',
      message: sanitizeMessage(app.supportProvided || app.courseCompleted),
      photoUrl: app.photoUrl || './assets/aistudio/kota10_78e25dbd.jpeg',
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: app.status,
      sourceType: 'fashion'
    });
  }

  // 7. Siona Pharmacy — Approved & Operational Pharmacists
  for (const app of input.sionaApplications) {
    if (app.status !== 'Approved' && app.status !== 'Operational') continue;
    const geo = parseSubJurisdiction(app.mandalTaluk);
    members.push({
      id: `siona:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'siona_pharmacy',
      circleName: getCompanyName('siona_pharmacy', 'SIONA PHARMACY'),
      fullName: app.applicantFullName,
      designation: `Approved Pharmacist (${app.pharmacyQualification})`,
      message: sanitizeMessage(
        app.preferredPharmacyLocation
          ? `Assigned Location: ${app.preferredPharmacyLocation}`
          : app.previousWorkExperience
      ),
      photoUrl: app.photoUrl || DEFAULT_AVATAR,
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: app.status,
      sourceType: 'siona'
    });
  }

  // 8. Kota Leather & Footwear — Approved & Operational Entrepreneurs
  for (const app of input.leatherApplications) {
    if (app.status !== 'Approved' && app.status !== 'Operational') continue;
    const geo = parseSubJurisdiction(app.mandalTaluk);
    members.push({
      id: `leather:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'kota_leather_and_footwear',
      circleName: getCompanyName('kota_leather_and_footwear', 'KOTA LEATHER & FOOTWEAR'),
      fullName: app.applicantFullName,
      designation: `Approved ${app.category.replace(/_/g, ' ')}`,
      message: sanitizeMessage(app.proposedProducts || app.technicalTraining),
      photoUrl: app.photoUrl || DEFAULT_AVATAR,
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: app.status,
      sourceType: 'leather'
    });
  }

  // 9. Kota Gems & Jewellery — Approved & Operational Partners
  for (const app of input.gemsApplications) {
    if (app.status !== 'Approved' && app.status !== 'Operational') continue;
    const geo = parseSubJurisdiction(app.mandalHeadquarters, {
      mandal: app.mandalHeadquarters
    });
    members.push({
      id: `gems:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'kota_gems_and_jewellery',
      circleName: getCompanyName('kota_gems_and_jewellery', 'KOTA GEMS & JEWELLERY'),
      fullName: app.applicantFullName,
      designation: 'Approved Mandal Showroom Partner',
      message: sanitizeMessage(app.preferredShopLocation || app.jewelleryBusinessExperience),
      photoUrl: app.photographUrl || DEFAULT_AVATAR,
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: app.status,
      sourceType: 'gems'
    });
  }

  // 10. Kota Food Court — Approved & Operational Operators
  for (const app of input.foodCourtApplications) {
    if (app.status !== 'Approved' && app.status !== 'Operational') continue;
    const geo = parseSubJurisdiction(app.mandalTaluk || app.preferredMandalHQ, {
      mandal: app.preferredMandalHQ || app.mandalTaluk
    });
    members.push({
      id: `food:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'kota_food_court',
      circleName: getCompanyName('kota_food_court', 'KOTA FOOD COURT'),
      fullName: app.applicantFullName,
      designation: 'Approved Food Court Operator',
      message: sanitizeMessage(
        app.preferredFoodCategories?.length
          ? `Specialties: ${app.preferredFoodCategories.join(', ')}`
          : app.preferredLocation
      ),
      photoUrl: app.photoUrl || DEFAULT_AVATAR,
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: app.status,
      sourceType: 'food_court'
    });
  }

  // 11. Kota Brick Industry — Approved & Operational Partners
  for (const app of input.brickApplications) {
    if (app.status !== 'Approved' && app.status !== 'Operational') continue;
    const geo = parseSubJurisdiction(app.talukBlockMandal || app.preferredMandalHQ, {
      mandal: app.preferredMandalHQ
    });
    members.push({
      id: `brick:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'brick_industries',
      circleName: getCompanyName('brick_industries', 'KOTA BRICK INDUSTRIES'),
      fullName: app.applicantFullName,
      designation: 'Approved Brick Industry Partner',
      message: sanitizeMessage(
        app.preferredIndustryLocation
          ? `Unit Location: ${app.preferredIndustryLocation}`
          : app.brickManufacturingExperience
      ),
      photoUrl: app.photoUrl || './assets/aistudio/brick-1__2__0d493900.jpeg',
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: app.status,
      sourceType: 'brick'
    });
  }

  // 12A. Victoria Global Educational Society — Selected / Appointed Teachers
  const vgsApprovedStatuses = new Set([
    'Selected',
    'Appointment Approved',
    'School Allocation',
    'Joined'
  ]);
  for (const app of input.vgsTeacherApplications) {
    if (!vgsApprovedStatuses.has(app.status)) continue;
    const geo = parseSubJurisdiction(app.mandalTaluk || app.preferredMandal, {
      mandal: app.preferredMandal || app.mandalTaluk
    });
    members.push({
      id: `vgs-teacher:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'victoria_global_educational_society',
      circleName: getCompanyName('victoria_global_educational_society', 'VICTORIA GLOBAL EDUCATIONAL SOCIETY'),
      fullName: app.fullName,
      designation: 'Selected Educator / Teacher',
      message: sanitizeMessage(app.subjectsClassesHandled || app.highestQualification),
      photoUrl: app.photoUrl || DEFAULT_AVATAR,
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: app.status,
      sourceType: 'vgs_teacher'
    });
  }

  // 12B. Victoria Global Educational Society — Selected / Appointed School Staff
  for (const app of input.vgsStaffApplications) {
    if (!vgsApprovedStatuses.has(app.status)) continue;
    const geo = parseSubJurisdiction(app.mandalTaluk);
    members.push({
      id: `vgs-staff:${app.id}`,
      recordCode: app.applicationId,
      circleId: 'victoria_global_educational_society',
      circleName: getCompanyName('victoria_global_educational_society', 'VICTORIA GLOBAL EDUCATIONAL SOCIETY'),
      fullName: app.fullName,
      designation: app.position,
      message: sanitizeMessage(app.relevantExperience || app.highestQualification),
      photoUrl: app.photoUrl || DEFAULT_AVATAR,
      state: app.state,
      district: cleanText(app.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      approvedDate: app.appliedAt,
      badgeLabel: app.status,
      sourceType: 'vgs_staff'
    });
  }

  // 13. Kota Travel Agency — Verified Partner Agencies (Strictly no phone/email)
  for (const agency of input.registeredAgencies) {
    if (agency.status !== 'Verified Partner') continue;
    const geo = parseSubJurisdiction(agency.city);
    members.push({
      id: `travel:${agency.id}`,
      recordCode: agency.agencyId,
      circleId: 'kota_travel_agency',
      circleName: getCompanyName('kota_travel_agency', 'KOTA TRAVEL AGENCY'),
      fullName: agency.contactPerson,
      designation: `Verified Travel Agency Partner — ${agency.agencyName}`,
      message: sanitizeMessage(
        `${agency.fleetSize} Active Vehicles · ${agency.servicesOffered.slice(0, 3).join(', ')}`
      ),
      photoUrl: DEFAULT_AVATAR,
      orgName: agency.agencyName,
      state: agency.state,
      district: cleanText(agency.district) || undefined,
      taluka: geo.taluka,
      block: geo.block,
      mandal: geo.mandal,
      badgeLabel: 'Verified Partner',
      sourceType: 'travel_agency'
    });
  }

  return members;
}

export function getGeoValueForLayout(member: PublicTeamMember, layout: GeoLayoutLevel): string {
  switch (layout) {
    case 'state':
      return member.state || 'India';
    case 'district':
      return member.district || (member.parliamentaryConstituency ? `${member.parliamentaryConstituency} Region` : '');
    case 'taluka':
      return member.taluka || '';
    case 'block':
      return member.block || member.taluka || '';
    case 'mandal':
      return member.mandal || member.taluka || '';
    case 'all':
    default:
      return member.state || 'India';
  }
}

export interface FilterPublicTeamOptions {
  circleId?: string;
  companyName?: string;
  layoutLevel?: GeoLayoutLevel;
  selectedGeography?: Partial<SelectedGeography>;
  stateFilter?: string;
  districtFilter?: string;
  talukaFilter?: string;
  blockFilter?: string;
  mandalFilter?: string;
  searchQuery?: string;
}

export function filterPublicTeamMembers(
  members: PublicTeamMember[],
  opts: FilterPublicTeamOptions = {}
): PublicTeamMember[] {
  const q = cleanText(opts.searchQuery).toLowerCase();
  const stateTarget = cleanText(opts.stateFilter || opts.selectedGeography?.state).toLowerCase();
  const pcTarget = cleanText(opts.selectedGeography?.parliamentaryConstituency).toLowerCase();
  const acTarget = cleanText(opts.selectedGeography?.assemblyConstituency).toLowerCase();
  const geoTalukaTarget = cleanText(opts.selectedGeography?.taluka).toLowerCase();

  return members.filter((m) => {
    if (opts.circleId && opts.circleId !== 'all') {
      const matchesId = m.circleId === opts.circleId;
      const matchesName = opts.companyName && m.circleName.toLowerCase() === opts.companyName.toLowerCase();
      if (!matchesId && !matchesName) return false;
    }

    if (stateTarget && m.state.toLowerCase() !== stateTarget) return false;

    if (
      pcTarget &&
      m.parliamentaryConstituency &&
      m.parliamentaryConstituency.toLowerCase() !== pcTarget
    ) {
      return false;
    }

    if (
      acTarget &&
      m.assemblyConstituency &&
      m.assemblyConstituency.toLowerCase() !== acTarget
    ) {
      return false;
    }

    if (geoTalukaTarget) {
      const subValues = [m.taluka, m.block, m.mandal].filter(Boolean).map((v) => v!.toLowerCase());
      if (subValues.length > 0 && !subValues.some((v) => v === geoTalukaTarget || v.includes(geoTalukaTarget))) {
        return false;
      }
    }

    if (opts.districtFilter && opts.districtFilter !== 'all') {
      if ((m.district || '').toLowerCase() !== opts.districtFilter.toLowerCase()) return false;
    }

    if (opts.talukaFilter && opts.talukaFilter !== 'all') {
      if ((m.taluka || '').toLowerCase() !== opts.talukaFilter.toLowerCase()) return false;
    }

    if (opts.blockFilter && opts.blockFilter !== 'all') {
      const blockVal = (m.block || m.taluka || '').toLowerCase();
      if (blockVal !== opts.blockFilter.toLowerCase()) return false;
    }

    if (opts.mandalFilter && opts.mandalFilter !== 'all') {
      const mandalVal = (m.mandal || m.taluka || '').toLowerCase();
      if (mandalVal !== opts.mandalFilter.toLowerCase()) return false;
    }

    // If a specific geographical layout is active, prefer members with relevant assignment for District/Taluka/Block/Mandal
    if (opts.layoutLevel && opts.layoutLevel !== 'all' && opts.layoutLevel !== 'state') {
      const levelVal = getGeoValueForLayout(m, opts.layoutLevel);
      if (!levelVal) return false;
    }

    if (!q) return true;

    return (
      m.fullName.toLowerCase().includes(q) ||
      m.designation.toLowerCase().includes(q) ||
      m.recordCode.toLowerCase().includes(q) ||
      m.circleName.toLowerCase().includes(q) ||
      m.state.toLowerCase().includes(q) ||
      (m.district && m.district.toLowerCase().includes(q)) ||
      (m.parliamentaryConstituency && m.parliamentaryConstituency.toLowerCase().includes(q)) ||
      (m.assemblyConstituency && m.assemblyConstituency.toLowerCase().includes(q)) ||
      (m.taluka && m.taluka.toLowerCase().includes(q)) ||
      (m.block && m.block.toLowerCase().includes(q)) ||
      (m.mandal && m.mandal.toLowerCase().includes(q)) ||
      (m.orgName && m.orgName.toLowerCase().includes(q)) ||
      (m.message && m.message.toLowerCase().includes(q))
    );
  });
}
