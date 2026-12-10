import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { KectUnifiedApplication } from '../types/kectTypes';

export interface OfficialCardTemplateMeta {
  title: string;
  templateLabel: string;
  footerPillText: string;
  templateImageUrl: string;
  rgb: [number, number, number];
  primaryHex: string;
}

export function getOfficialCardTemplateMeta(app: KectUnifiedApplication): OfficialCardTemplateMeta {
  if (app.type === 'welfare_card') {
    return {
      title: 'KECT NATIONAL WELFARE CARD',
      templateLabel: 'Welfare Card Official Template',
      footerPillText: 'Welfare Card · KECTINDIA',
      templateImageUrl: '/assets/aistudio/wefare_card_94f86e9c.jpeg',
      rgb: [8, 145, 178], // Cyan-Teal matching Welfare card
      primaryHex: '#0e7490'
    };
  }
  if (app.type === 'skill_development') {
    return {
      title: 'SKILL DEVELOPMENT IDENTITY CARD',
      templateLabel: 'Skill Development Official Template',
      footerPillText: 'Skill Development Wing',
      templateImageUrl: '/assets/aistudio/state_5e0230e5.jpeg',
      rgb: [15, 39, 98], // Navy Blue
      primaryHex: '#0f2762'
    };
  }
  switch (app.committeeLevel) {
    case 'national':
      return {
        title: 'NATIONAL COMMITTEE IDENTITY CARD',
        templateLabel: 'National Committee Official Template',
        footerPillText: 'National Committee',
        templateImageUrl: '/assets/aistudio/national_2a64ce1f.jpeg',
        rgb: [13, 148, 136], // Teal matching National Committee template
        primaryHex: '#0d9488'
      };
    case 'state':
      return {
        title: 'STATE COMMITTEE IDENTITY CARD',
        templateLabel: 'State Committee Official Template',
        footerPillText: 'State Committee',
        templateImageUrl: '/assets/aistudio/state_5e0230e5.jpeg',
        rgb: [15, 39, 98], // Navy Blue matching State Committee template
        primaryHex: '#0f2762'
      };
    case 'district':
      return {
        title: 'DISTRICT COMMITTEE IDENTITY CARD',
        templateLabel: 'District Committee Official Template',
        footerPillText: 'District Committee',
        templateImageUrl: '/assets/aistudio/district_73e9f1be.jpeg',
        rgb: [127, 29, 29], // Crimson/Maroon matching District Committee template
        primaryHex: '#7f1d1d'
      };
    case 'mandal':
      return {
        title: 'MANDAL / BLOCK / SECTOR COMMITTEE ID CARD',
        templateLabel: 'Mandal / Block / Sector Official Template',
        footerPillText: 'Mandal/Block/Sector Committee',
        templateImageUrl: '/assets/aistudio/mandal_bbffdbbc.jpeg',
        rgb: [234, 88, 12], // Saffron/Orange matching Mandal template
        primaryHex: '#ea580c'
      };
    case 'village':
    default:
      return {
        title: 'VILLAGE COMMITTEE IDENTITY CARD',
        templateLabel: 'Village Committee Official Template',
        footerPillText: 'Village Committee',
        templateImageUrl: '/assets/aistudio/village_8a0cd31c.jpeg',
        rgb: [29, 78, 216], // Royal Blue matching Village Committee template
        primaryHex: '#1d4ed8'
      };
  }
}

export async function generateKectQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 240,
    margin: 1,
    color: {
      dark: '#1c0d07',
      light: '#ffffff'
    }
  });
}

async function fetchImageAsDataUrl(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:image/')) return url;
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadKectReceiptPdf(app: KectUnifiedApplication): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const qr = await generateKectQrDataUrl(app.trackingLink || app.verificationUrl);
  const logoData = await fetchImageAsDataUrl('/assets/aistudio/kect_logo_dcfa81a4.jpeg');
  const photoData = await fetchImageAsDataUrl(app.photoUrl);

  doc.setFillColor(28, 13, 7);
  doc.rect(0, 0, 210, 36, 'F');
  if (logoData) {
    try {
      doc.addImage(logoData, 'JPEG', 12, 5, 24, 24);
    } catch {
      // ignore invalid image
    }
  }
  doc.setTextColor(254, 240, 138);
  doc.setFontSize(15);
  doc.text('KOTA EDUCATION AND CHARITABLE TRUST (KECT INDIA)', 42, 15);
  doc.setFontSize(9);
  doc.setTextColor(253, 230, 138);
  doc.text('Regd. No: 176/2008 | Indian Trusts Act, 1882 | Central HQ: Visakhapatnam - 530040', 42, 22);
  doc.text('APPLICATION ACKNOWLEDGEMENT RECEIPT (ISSUED PRIOR TO ADMIN APPROVAL)', 42, 29);

  doc.setFillColor(254, 249, 195);
  doc.rect(12, 42, 186, 18, 'F');
  doc.setDrawColor(202, 138, 4);
  doc.rect(12, 42, 186, 18, 'S');
  doc.setTextColor(59, 30, 16);
  doc.setFontSize(11);
  doc.text(`Application ID: ${app.applicationId}${app.codNumber ? `   |   COD: ${app.codNumber}` : ''}`, 16, 49);
  doc.setFontSize(9.5);
  doc.text(`Current Status: ${app.status}   |   Submitted: ${app.submittedAt.slice(0, 10)}`, 16, 56);

  if (photoData) {
    try {
      doc.addImage(photoData, 'JPEG', 162, 66, 32, 38);
    } catch {
      // skip
    }
  }

  let y = 70;
  const rows: Array<[string, string]> = [
    ['Application Track', app.type === 'skill_development' ? 'Skill Development Program' : app.type === 'welfare_card' ? 'KECT Welfare Card' : `${app.committeeLevelLabel || 'Committee'} Registration`],
    ['Category / Wing', app.skillCategoryName || app.committeeCategoryName || 'KECT Health & Social Welfare'],
    ['Specific Skill / Role', app.skillName || app.committeeDesignation || 'Welfare Beneficiary'],
    ['Applicant Full Name', app.fullName],
    ['Father / Husband Name', app.fatherOrHusbandName || 'N/A'],
    ['Date of Birth', app.dob || 'N/A'],
    ['Mobile / WhatsApp', `${app.mobile} / ${app.whatsapp || app.mobile}`],
    ['Email Address', app.email || 'N/A'],
    ['State / UT', app.state],
    ['Parliamentary Constituency', app.parliamentaryConstituency || 'N/A'],
    ['Assembly Constituency', app.assemblyConstituency || 'N/A'],
    ['District', app.district || 'N/A'],
    ['Taluka / Block / Mandal', app.mandal || 'N/A'],
    ['Village / Gram Panchayat', app.village || 'N/A'],
    ['Residential Address', app.residentialAddress || 'N/A'],
    ['Confirmation & Tracking Link', app.trackingLink]
  ];

  doc.setFontSize(9.5);
  for (const [k, v] of rows) {
    doc.setTextColor(90, 50, 25);
    doc.text(`${k}:`, 14, y);
    doc.setTextColor(20, 20, 20);
    const wrapped = doc.splitTextToSize(String(v), y < 110 ? 92 : 124);
    doc.text(wrapped, 70, y);
    y += Math.max(7, wrapped.length * 4.8);
  }

  doc.addImage(qr, 'PNG', 160, 232, 34, 34);
  doc.setFontSize(8.5);
  doc.setTextColor(80, 50, 30);
  doc.text('IMPORTANT NOTICE:', 14, 240);
  doc.text('1. This receipt confirms successful database submission.', 14, 246);
  doc.text('2. Official COD Number & ID/Welfare Card are issued ONLY after Main Admin Approval.', 14, 252);
  doc.text('3. Scan the QR code or use your Application ID / COD to verify real-time status.', 14, 258);

  doc.save(`${app.applicationId}-Receipt.pdf`);
}

export async function downloadKectOfficialCardPdf(
  app: KectUnifiedApplication,
  format: 'idcard' | 'a4' = 'a4'
): Promise<void> {
  if (app.status !== 'Approved') {
    throw new Error('Official ID Card / Welfare Card can only be generated after Main Admin Approval.');
  }

  const meta = getOfficialCardTemplateMeta(app);
  const codOrId = app.codNumber || app.issuedCardNumber || app.applicationId;
  const verifyUrl = app.codNumber
    ? `${window.location.origin}/#kect-verify-${encodeURIComponent(app.codNumber)}`
    : app.verificationUrl || app.trackingLink;

  const qr = await generateKectQrDataUrl(verifyUrl);
  const logoData = await fetchImageAsDataUrl('/assets/aistudio/kect_logo_dcfa81a4.jpeg');
  const photoData = await fetchImageAsDataUrl(app.photoUrl);
  const [r, g, b] = meta.rgb;
  const cardNo = app.issuedCardNumber || app.applicationId;
  const effectiveStatus = app.cardStatus || 'Active';

  if (format === 'idcard') {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [85.6, 54] });

    // PAGE 1: FRONT (Clean White Body + Official Template Colored Header & Footer Bar)
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, 85.6, 54, 'F');
    doc.setFillColor(r, g, b);
    doc.rect(0, 0, 85.6, 12, 'F');
    if (logoData) {
      try {
        doc.addImage(logoData, 'JPEG', 73.5, 1.5, 9, 9);
      } catch {
        // skip
      }
    }
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6.5);
    doc.text('KOTA EDUCATION AND CHARITABLE TRUST', 3.5, 5.2);
    doc.setFontSize(4.8);
    doc.text(`Purpose of charity service only • Regd. 176/2008`, 3.5, 9.2);

    doc.setTextColor(185, 28, 28);
    doc.setFontSize(6);
    doc.text(app.type === 'welfare_card' ? 'WELFARE CARD' : 'IDENTITY CARD', 42.8, 15.5, { align: 'center' });

    if (photoData) {
      try {
        doc.addImage(photoData, 'JPEG', 3.5, 17, 17.5, 21.5);
      } catch {
        // skip
      }
    }
    doc.setDrawColor(60, 60, 60);
    doc.rect(3.5, 17, 17.5, 21.5, 'S');

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(7.2);
    doc.text(app.fullName.toUpperCase().slice(0, 28), 23.5, 20.5);
    doc.setFontSize(5.2);
    doc.text(`COD: ${codOrId}`, 23.5, 24.2);
    doc.text(`Card: ${cardNo} • Status: ${effectiveStatus}`, 23.5, 27.6);
    doc.text(
      `Role: ${(app.skillName || app.committeeDesignation || 'Welfare Beneficiary').slice(0, 34)}`,
      23.5,
      31
    );
    doc.text(`Village/Mandal: ${app.village}, ${app.mandal}`.slice(0, 38), 23.5, 34.4);
    doc.text(`Dist/State: ${app.district}, ${app.state}`.slice(0, 38), 23.5, 37.8);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(4.8);
    doc.text('Managing Trustee: G.E.J. Santhi Priya', 3.5, 42.5);
    doc.text('Authorized Signature: Sri Kota Narasimha Murthy', 44, 42.5);

    doc.setFillColor(r, g, b);
    doc.rect(0, 46, 85.6, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6.2);
    doc.text(`${meta.footerPillText}  •  Issuing Authority: KECTINDIA`, 42.8, 51, { align: 'center' });

    // PAGE 2: BACK
    doc.addPage([85.6, 54], 'landscape');
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, 85.6, 54, 'F');
    doc.setFillColor(r, g, b);
    doc.rect(0, 0, 85.6, 8.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6);
    doc.text('KOTA EDUCATION AND CHARITABLE TRUST • REGD. 176/2008', 4, 5.5);

    doc.addImage(qr, 'PNG', 58, 11.5, 23, 23);
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(5.2);
    doc.text(`COD No: ${codOrId}`, 4, 13.5);
    doc.text(`Father/Husband: ${(app.fatherOrHusbandName || 'N/A').slice(0, 28)}`, 4, 17.5);
    doc.text(`DOB: ${app.dob || 'N/A'} | Blood Group: ${app.bloodGroup || 'O+'}`, 4, 21.5);
    doc.text(`Issue Date: ${(app.approvedAt || app.submittedAt).slice(0, 10)} | Valid: ${app.validTill}`, 4, 25.5);
    doc.text(`Authority: KECTINDIA | Card Status: ${effectiveStatus}`, 4, 29.5);
    doc.text(`HQ: D.No.13-322/3, Arilova, Visakhapatnam - 530040`, 4, 34);
    doc.text(`Helpline: 0891-2709755 / +91 8247214979`, 4, 38);
    doc.text('Scan QR to verify COD authenticity publicly.', 4, 42);

    doc.setFillColor(r, g, b);
    doc.rect(0, 46, 85.6, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(5.8);
    doc.text('KECT INDIA   •   www.kectindia.com', 42.8, 51, { align: 'center' });

    doc.save(`${codOrId}-ID-Card-CR80.pdf`);
    return;
  }

  // A4 PRINTABLE SHEET
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFillColor(r, g, b);
  doc.rect(0, 0, 210, 28, 'F');
  if (logoData) {
    try {
      doc.addImage(logoData, 'JPEG', 10, 4, 20, 20);
    } catch {
      // skip
    }
  }
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text('KOTA EDUCATION AND CHARITABLE TRUST (KECT INDIA)', 34, 12);
  doc.setFontSize(9.5);
  doc.text(`${meta.title} — COD: ${codOrId}`, 34, 20);

  const drawCardOutline = (x: number, y: number, title: string) => {
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, y, 88, 56, 3, 3, 'F');
    doc.setDrawColor(60, 60, 60);
    doc.roundedRect(x, y, 88, 56, 3, 3, 'S');
    doc.setFillColor(r, g, b);
    doc.rect(x, y, 88, 11, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6.5);
    doc.text(title, x + 4, y + 7);
  };

  drawCardOutline(12, 38, `KECT • ${meta.footerPillText.toUpperCase()}`);
  if (photoData) {
    try {
      doc.addImage(photoData, 'JPEG', 15.5, 52, 18, 22);
    } catch {
      // skip
    }
  }
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8);
  doc.text(app.fullName.slice(0, 26), 36, 55);
  doc.setFontSize(6);
  doc.setTextColor(185, 28, 28);
  doc.text(`COD: ${codOrId}`, 36, 59.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`${(app.skillName || app.committeeDesignation || 'Welfare Cardholder').slice(0, 30)}`, 36, 64);
  doc.text(`${app.village}, ${app.mandal}`.slice(0, 32), 36, 68.5);
  doc.text(`${app.district}, ${app.state}`.slice(0, 32), 36, 73);
  doc.text(`Status: ${effectiveStatus} • Valid Till ${app.validTill}`, 36, 77.5);
  doc.setTextColor(r, g, b);
  doc.text('Authorized: Sri Kota Narasimha Murthy', 16, 89);

  drawCardOutline(110, 38, 'CARD BACK • COD VERIFICATION & CHARTER');
  doc.addImage(qr, 'PNG', 169, 51, 24, 24);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(6.2);
  doc.text(`Father/Husband: ${(app.fatherOrHusbandName || 'N/A').slice(0, 24)}`, 114, 55);
  doc.text(`DOB: ${app.dob || 'N/A'} | Blood: ${app.bloodGroup || 'O+'}`, 114, 60);
  doc.text(`App ID: ${app.applicationId}`, 114, 65);
  doc.text(`Issue Date: ${(app.approvedAt || app.submittedAt).slice(0, 10)}`, 114, 70);
  doc.text(`Issuing Authority: KECTINDIA`, 114, 75);
  doc.text('HQ: Arilova, Visakhapatnam - 530040', 114, 80);
  doc.text('www.kectindia.com | info@kectindia.com', 114, 89);

  doc.setTextColor(28, 13, 7);
  doc.setFontSize(11);
  doc.text('Official COD & Cardholder Verification Summary', 14, 112);
  doc.setDrawColor(200, 180, 150);
  doc.line(14, 115, 196, 115);

  let y = 123;
  const infoLines: Array<[string, string]> = [
    ['Unique COD Number', codOrId],
    ['Official Card Number', cardNo],
    ['Application Reference ID', app.applicationId],
    ['Card Status', effectiveStatus],
    ['Issuing Authority', 'KECTINDIA'],
    ['Card / Wing Classification', meta.title],
    ['Full Name', app.fullName],
    ['Father / Husband Name', app.fatherOrHusbandName || 'N/A'],
    ['Blood Group', app.bloodGroup || 'O+'],
    ...(app.type === 'welfare_card'
      ? ([
          ['Occupation & Income', `${app.occupation || 'N/A'} | Rs. ${app.annualFamilyIncome || 'N/A'}/yr`],
          ['Family / Dependents', app.familyDetails || 'Verified household record']
        ] as Array<[string, string]>)
      : []),
    ['Category / Skill / Committee', `${app.skillCategoryName || app.committeeCategoryName || 'Welfare Card'} — ${app.skillName || app.committeeDesignation || ''}`],
    ['Geographical Allocation', `${app.village}, ${app.mandal}, ${app.district}, ${app.state} (PC: ${app.parliamentaryConstituency || 'N/A'})`],
    ['Registration Date', app.submittedAt.slice(0, 10)],
    ['Main Admin Approval / Issue Date', (app.approvedAt || app.submittedAt).slice(0, 10)],
    ['Verification URL', verifyUrl]
  ];

  doc.setFontSize(9);
  for (const [k, v] of infoLines) {
    doc.setTextColor(100, 60, 20);
    doc.text(`${k}:`, 14, y);
    doc.setTextColor(20, 20, 20);
    const wrapped = doc.splitTextToSize(String(v), 120);
    doc.text(wrapped, 72, y);
    y += Math.max(7.2, wrapped.length * 4.6);
  }

  doc.save(`${codOrId}-Official-Card-A4.pdf`);
}

export async function downloadKectApprovalCertificatePdf(app: KectUnifiedApplication): Promise<void> {
  if (app.status !== 'Approved') {
    throw new Error('Approval Certificate is issued only after Main Admin Approval.');
  }
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const codOrId = app.codNumber || app.issuedCardNumber || app.applicationId;
  const verifyUrl = app.codNumber
    ? `${window.location.origin}/#kect-verify-${encodeURIComponent(app.codNumber)}`
    : app.verificationUrl || app.trackingLink;
  const qr = await generateKectQrDataUrl(verifyUrl);
  const logoData = await fetchImageAsDataUrl('/assets/aistudio/kect_logo_dcfa81a4.jpeg');
  const photoData = await fetchImageAsDataUrl(app.photoUrl);

  doc.setFillColor(255, 251, 235);
  doc.rect(0, 0, 297, 210, 'F');
  doc.setDrawColor(180, 83, 9);
  doc.setLineWidth(2);
  doc.rect(8, 8, 281, 194, 'S');
  doc.setLineWidth(0.6);
  doc.rect(11, 11, 275, 188, 'S');

  doc.setFillColor(28, 13, 7);
  doc.rect(14, 14, 269, 30, 'F');
  if (logoData) {
    try {
      doc.addImage(logoData, 'JPEG', 18, 17, 24, 24);
    } catch {
      // skip
    }
  }
  doc.setTextColor(254, 240, 138);
  doc.setFontSize(18);
  doc.text('KOTA EDUCATION AND CHARITABLE TRUST (KECT INDIA)', 48, 26);
  doc.setFontSize(10);
  doc.text('CERTIFICATE OF OFFICIAL APPROVAL & WELFARE / MEMBERSHIP AUTHORIZATION', 48, 35);

  doc.setTextColor(43, 24, 16);
  doc.setFontSize(22);
  doc.text('OFFICIAL APPROVAL CERTIFICATE', 148, 60, { align: 'center' });

  if (photoData) {
    try {
      doc.addImage(photoData, 'JPEG', 238, 52, 34, 42);
    } catch {
      // skip
    }
  }

  doc.setFontSize(12);
  doc.setTextColor(55, 30, 16);
  doc.text(`This is to certify that Sri / Smt. ${app.fullName}`, 148, 76, { align: 'center' });
  doc.setFontSize(10.5);
  doc.text(`S/O, D/O, W/O: ${app.fatherOrHusbandName || 'N/A'}`, 148, 84, { align: 'center' });
  doc.text(
    `has been formally verified and APPROVED by KECTINDIA Main Admin Secretariat for:`,
    148,
    94,
    { align: 'center' }
  );

  doc.setFontSize(13);
  doc.setTextColor(6, 95, 70);
  doc.text(
    app.type === 'welfare_card'
      ? 'KECT NATIONAL HEALTH & SOCIAL WELFARE CARD HOLDER'
      : app.type === 'skill_development'
      ? `SKILL DEVELOPMENT TRAINEE – ${app.skillName} (${app.skillCategoryName})`
      : `${app.committeeDesignation || 'AUTHORIZED MEMBER'} – ${app.committeeCategoryName} (${app.committeeLevelLabel})`,
    148,
    105,
    { align: 'center' }
  );

  doc.setFontSize(10.5);
  doc.setTextColor(43, 24, 16);
  doc.text(
    `Jurisdiction: ${app.village}, ${app.mandal}, ${app.district}, ${app.state}`,
    148,
    116,
    { align: 'center' }
  );
  doc.text(
    `COD Number: ${codOrId}   |   Card No: ${app.issuedCardNumber || app.applicationId}   |   App ID: ${app.applicationId}`,
    148,
    125,
    { align: 'center' }
  );
  doc.text(
    `Issue Date: ${(app.approvedAt || app.submittedAt).slice(0, 10)}   |   Valid Till: ${app.validTill}   |   Card Status: ${app.cardStatus || 'Active'}`,
    148,
    134,
    { align: 'center' }
  );

  doc.addImage(qr, 'PNG', 22, 146, 36, 36);
  doc.setFontSize(8.5);
  doc.text('Scan QR to Verify COD', 40, 187, { align: 'center' });

  doc.setFontSize(11);
  doc.text('Sri Kota Narasimha Murthy', 246, 174, { align: 'center' });
  doc.setFontSize(8.5);
  doc.text('Founder, Managing Trustee & Main Admin Authority', 246, 180, { align: 'center' });
  doc.text('KOTA EDUCATION AND CHARITABLE TRUST (Regd. 176/2008)', 246, 186, { align: 'center' });

  doc.save(`${codOrId}-Approval-Certificate.pdf`);
}
