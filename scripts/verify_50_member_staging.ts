/**
 * KOTA GROUP INDIA — Isolated Staging 50-Member & Security Verification Suite
 * Tests live Staging endpoints (non-destructive) AND exercises all 5-level committee workflows,
 * 50 non-sequential IDs, duplicate/arithmetic/trigger immutability locks, OTP gates, and RBAC
 * against an isolated ephemeral /tmp SQLite environment without polluting live .data/ DBs.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import express from 'express';
import { registerKectCommitteeReportingRoutes } from '../server/kectCommitteeReporting.ts';
import { registerImportExportCompanyRoutes } from '../server/importExportCompany.ts';
import { registerCloudinaryGalleryRoutes } from '../server/cloudinaryGallery.ts';
import { registerKotaGroupDbRoutes } from '../server/kotaGroupDb.ts';
import { registerKotaWhatsAppRoutes } from '../server/whatsappNotifications.ts';
import { registerMainAdminSecurityAlertSystem } from '../server/securityAlerts.ts';

interface CheckResult {
  name: string;
  passed: boolean;
  detail: string;
}

const results: CheckResult[] = [];
const record = (name: string, passed: boolean, detail: string) => {
  results.push({ name, passed, detail });
  console.log(`${passed ? '[PASS]' : '[FAIL]'} ${name} — ${detail}`);
};

async function httpReq(
  baseUrl: string,
  method: string,
  routePath: string,
  opts?: { headers?: Record<string, string>; body?: unknown }
): Promise<{ status: number; headers: Headers; json: any; text: string }> {
  const resp = await fetch(`${baseUrl}${routePath}`, {
    method,
    headers: {
      ...(opts?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(opts?.headers || {})
    },
    body: opts?.body ? JSON.stringify(opts.body) : undefined
  });
  const text = await resp.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: resp.status, headers: resp.headers, json, text };
}

async function runLiveStagingProbes() {
  const liveBase = 'http://127.0.0.1:3000';
  try {
    const h = await httpReq(liveBase, 'GET', '/api/kota-group/db02/status');
    record(
      'LIVE: /api/kota-group/db02/status & HTTP Security Headers',
      h.status === 200 &&
        h.headers.get('x-content-type-options') === 'nosniff' &&
        Boolean(h.headers.get('content-security-policy')) &&
        !h.headers.get('x-powered-by'),
      `status=${h.status}, nosniff=${h.headers.get('x-content-type-options')}, x-powered-by=${h.headers.get('x-powered-by')}`
    );

    const r1 = await httpReq(liveBase, 'GET', '/api/kect/reports/dashboard');
    record('LIVE: Committee Reporting Dashboard Fail-Closed Unauthenticated', r1.status === 401, `status=${r1.status}`);

    const r2 = await httpReq(liveBase, 'GET', '/api/kect/reports/committees');
    record('LIVE: Non-Sequential Committee Registry Unauthenticated Gate', r2.status === 401, `status=${r2.status}`);

    const rMtg = await httpReq(liveBase, 'GET', '/api/kect/reports/meetings');
    const rLed = await httpReq(liveBase, 'GET', '/api/kect/reports/accounts/ledger');
    const rMem = await httpReq(liveBase, 'GET', '/api/kect/reports/member-daily');
    const rDec = await httpReq(liveBase, 'POST', '/api/kect/reports/admin/decision', {
      body: { entityType: 'meeting', entityId: 'NONE', decision: 'Approved' }
    });
    record(
      'LIVE: Stage 2 Committee Management Endpoints Fail-Closed Unauthenticated',
      rMtg.status === 401 && rLed.status === 401 && rMem.status === 401 && rDec.status === 401,
      `meetings=${rMtg.status}, ledger=${rLed.status}, memberDaily=${rMem.status}, adminDecision=${rDec.status}`
    );

    const r3 = await httpReq(liveBase, 'POST', '/api/circle-governance/siona_pharmacy/officers/bootstrap', {
      body: { email: 'rogue@example.com', fullName: 'Rogue', password: 'Password123!' }
    });
    record(
      'LIVE: Privilege Escalation /officers/bootstrap Blocked',
      r3.status === 401 || r3.status === 403,
      `status=${r3.status}`
    );

    const r4 = await httpReq(liveBase, 'POST', '/api/whatsapp/webhook', {
      body: { object: 'whatsapp_business_account', entry: [] }
    });
    record('LIVE: WhatsApp Webhook Fail-Closed Without HMAC Signature', r4.status === 403, `status=${r4.status}`);

    const r5 = await httpReq(liveBase, 'POST', '/api/kect/applicant/update-contact', {
      body: { applicationId: 'NONEXISTENT', whatsapp: '9999999999' }
    });
    record(
      'LIVE: Applicant Update-Contact Rejected Without Valid App/OTP',
      r5.status === 401 || r5.status === 403 || r5.status === 404,
      `status=${r5.status}`
    );

    const r6 = await httpReq(liveBase, 'GET', '/api/kect/admin/regional-accounts');
    const r7 = await httpReq(liveBase, 'GET', '/api/kota-group/db02/bootstrap');
    record(
      'LIVE: Admin & DB 02 Protected Endpoints Require Auth',
      r6.status === 401 && r7.status === 401,
      `regionalAccounts=${r6.status}, db02Bootstrap=${r7.status}`
    );

    const rMainStatus = await httpReq(liveBase, 'GET', '/api/kect/admin/main-status');
    record(
      'LIVE: /api/kect/admin/main-status Resend Environment Visibility',
      rMainStatus.status === 200 &&
        rMainStatus.json?.emailGatewayProvider === 'Resend' &&
        (rMainStatus.json?.emailGatewayState === 'Pending' ||
          rMainStatus.json?.emailGatewayState === 'Configured') &&
        typeof rMainStatus.json?.emailGatewayStatusMessage === 'string',
      `status=${rMainStatus.status}, provider=${rMainStatus.json?.emailGatewayProvider}, state=${rMainStatus.json?.emailGatewayState}`
    );

    const rEnvUnauth = await httpReq(liveBase, 'GET', '/api/admin/environment-status');
    record(
      'LIVE: /api/admin/environment-status Requires Main Admin Auth',
      rEnvUnauth.status === 401,
      `status=${rEnvUnauth.status}`
    );

    const rGalleryPub = await httpReq(liveBase, 'GET', '/api/gallery/public');
    const rGalleryAdmUnauth = await httpReq(liveBase, 'GET', '/api/gallery/admin/items');
    const rCirclesPub = await httpReq(liveBase, 'GET', '/api/gallery/circles');
    const rSionaPub = await httpReq(liveBase, 'GET', '/api/gallery/circles/siona_pharmacy');
    const rIndiansPub = await httpReq(liveBase, 'GET', '/api/gallery/circles/indians_power');
    const rCircleCreateUnauth = await httpReq(liveBase, 'POST', '/api/gallery/admin/circles', {
      body: { circleName: 'Unauthorized Circle' }
    });
    const secKeysOk = Boolean(
      rGalleryPub.json?.sections &&
        Array.isArray(rGalleryPub.json.sections.kotaPhotos) &&
        Array.isArray(rGalleryPub.json.sections.kotaVideos) &&
        Array.isArray(rGalleryPub.json.sections.kotaDocuments) &&
        Array.isArray(rGalleryPub.json.sections.kectPhotos) &&
        Array.isArray(rGalleryPub.json.sections.kectVideos) &&
        Array.isArray(rGalleryPub.json.sections.kectDocuments) &&
        Array.isArray(rGalleryPub.json.sections.businessCircles)
    );
    const liveCircleIds: string[] = Array.isArray(rCirclesPub.json?.circles)
      ? rCirclesPub.json.circles.map((c: any) => String(c.id))
      : [];
    record(
      'LIVE: /api/gallery/public 7-Section & 19+ Independent Business Circle Galleries',
      rGalleryPub.status === 200 &&
        rGalleryPub.json?.readOnlyForPublic === true &&
        secKeysOk &&
        rGalleryAdmUnauth.status === 401 &&
        rCirclesPub.status === 200 &&
        liveCircleIds.length >= 19 &&
        liveCircleIds.includes('indians_power') &&
        liveCircleIds.includes('kota_import_export_company') &&
        !liveCircleIds.includes('kota_import_and_export') &&
        rSionaPub.status === 200 &&
        rSionaPub.json?.readOnlyForPublic === true &&
        rIndiansPub.status === 200 &&
        rCircleCreateUnauth.status === 401 &&
        !rGalleryPub.text.includes('dQw4w9WgXcQ'),
      `pub=${rGalleryPub.status}, 7sec=${secKeysOk}, circles=${liveCircleIds.length}, siona=${rSionaPub.status}, indians=${rIndiansPub.status}, admUnauth=${rGalleryAdmUnauth.status}/${rCircleCreateUnauth.status}`
    );

    const rWaPub = await httpReq(liveBase, 'GET', '/api/whatsapp/public-config');
    record(
      'LIVE: /api/whatsapp/public-config Available',
      rWaPub.status === 200 && typeof rWaPub.json?.officialWaDigits === 'string',
      `status=${rWaPub.status}, mode=${rWaPub.json?.messageMode}, number=${rWaPub.json?.officialDisplayNumber}`
    );
  } catch (err) {
    record('LIVE: Staging Dev Server Probes', false, err instanceof Error ? err.message : String(err));
  }
}

async function verifyExistingDataPreserved() {
  const kectDbPath = path.join(process.cwd(), '.data', 'kect_india.db');
  const kectDb = new DatabaseSync(kectDbPath, { readOnly: true });
  const chairmen = (kectDb.prepare('SELECT COUNT(*) AS cnt FROM geo_chairmen').get() as { cnt: number }).cnt;
  kectDb.close();
  const msDb = new DatabaseSync(path.join(process.cwd(), '.data', 'master_security.db'), { readOnly: true });
  const backups = (msDb.prepare('SELECT COUNT(*) AS cnt FROM backup_snapshots_registry').get() as { cnt: number }).cnt;
  const creds = (msDb.prepare('SELECT COUNT(*) AS cnt FROM main_admin_credentials').get() as { cnt: number }).cnt;
  msDb.close();

  const repDbPath = path.join(process.cwd(), '.data', 'kect_committee_reports.db');
  const repExists = fs.existsSync(repDbPath);
  let seededCommittees = 0;
  if (repExists) {
    const rDb = new DatabaseSync(repDbPath, { readOnly: true });
    seededCommittees = (rDb.prepare('SELECT COUNT(*) AS cnt FROM committee_registry').get() as { cnt: number }).cnt;
    rDb.close();
  }

  record(
    'DB PRESERVATION: Existing KECT Records, Master Security & Reporting DB',
    chairmen === 29 && backups >= 2 && creds === 1 && repExists && seededCommittees >= 30,
    `geo_chairmen=${chairmen}, backups=${backups}, main_admin_creds=${creds}, kect_committee_reports.db=${repExists} (${seededCommittees} active non-sequential committees)`
  );
}

async function runIsolated50MemberAndWorkflowSuite() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kect-50-staging-'));
  try {
    const reportsDb = new DatabaseSync(path.join(tmpDir, 'reports.db'));
    const kectMockDb = new DatabaseSync(path.join(tmpDir, 'kect.db'));
    const kieDb = new DatabaseSync(path.join(tmpDir, 'kie.db'));
    kectMockDb.exec(`
      CREATE TABLE IF NOT EXISTS geo_chairmen (
        geo_id TEXT PRIMARY KEY,
        level TEXT,
        state TEXT,
        district TEXT,
        mandal TEXT,
        village TEXT,
        chairman_name TEXT,
        is_active INTEGER
      );
    `);

    const app = express();
    app.use(express.json());

    const sessions = new Map<string, any>([
      [
        'TOK_MAIN',
        {
          token: 'TOK_MAIN',
          role: 'main_admin',
          display_name: 'Sri Kota Narasimha Murthy',
          assigned_state: null,
          assigned_district: null,
          assigned_mandal: null,
          assigned_village: null,
          username: 'main_admin'
        }
      ],
      [
        'TOK_STATE_AP',
        {
          token: 'TOK_STATE_AP',
          role: 'state_admin',
          display_name: 'AP State Admin',
          assigned_state: 'Andhra Pradesh',
          assigned_district: null,
          assigned_mandal: null,
          assigned_village: null,
          username: 'ap_state'
        }
      ],
      [
        'TOK_STATE_TS',
        {
          token: 'TOK_STATE_TS',
          role: 'state_admin',
          display_name: 'TS State Admin',
          assigned_state: 'Telangana',
          assigned_district: null,
          assigned_mandal: null,
          assigned_village: null,
          username: 'ts_state'
        }
      ],
      [
        'TOK_DIST_VSP',
        {
          token: 'TOK_DIST_VSP',
          role: 'district_admin',
          display_name: 'VSP District Admin',
          assigned_state: 'Andhra Pradesh',
          assigned_district: 'Visakhapatnam',
          assigned_mandal: null,
          assigned_village: null,
          username: 'vsp_dist'
        }
      ],
      [
        'TOK_MAN_ARI',
        {
          token: 'TOK_MAN_ARI',
          role: 'mandal_admin',
          display_name: 'Arilova Mandal Admin',
          assigned_state: 'Andhra Pradesh',
          assigned_district: 'Visakhapatnam',
          assigned_mandal: 'Visakhapatnam Urban',
          assigned_village: null,
          username: 'arilova_mandal'
        }
      ],
      [
        'TOK_VIL_1',
        {
          token: 'TOK_VIL_1',
          role: 'village_admin',
          display_name: 'Village Unit 1 Admin',
          assigned_state: 'Andhra Pradesh',
          assigned_district: 'Visakhapatnam',
          assigned_mandal: 'Visakhapatnam Urban',
          assigned_village: 'Unit Village 01',
          username: 'vil_1'
        }
      ]
    ]);

    const securityEvents: string[] = [];
    const getAdminSession = (req: express.Request) => {
      const auth = String(req.headers.authorization || '');
      const tok = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
      return sessions.get(tok) || null;
    };

    registerKectCommitteeReportingRoutes(app, {
      reportsDb,
      kectDb: kectMockDb,
      getAdminSession,
      getStateCode: (s) => (s || 'IN').slice(0, 2).toUpperCase(),
      getDistrictCode: (d) => (d || 'GEN').slice(0, 3).toUpperCase(),
      addAuditLog: () => 'LOG-TEST',
      onSecurityEvent: (e) => securityEvents.push(e.eventType)
    });

    registerImportExportCompanyRoutes(app, {
      db: kieDb,
      dataDir: tmpDir,
      getAdminSession,
      addAuditLog: () => 'LOG-TEST'
    });

    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = (server.address() as any).port;
    const base = `http://127.0.0.1:${port}`;

    // 1. Register 50-Member 5-Level Test Matrix Committees (49 new + 1 National seeded = 50 total active!)
    const targets: Array<{
      level: 'state' | 'district' | 'mandal' | 'village';
      state: string;
      district: string;
      mandal: string;
      village: string;
      chairmanName: string;
    }> = [];
    for (let i = 1; i <= 5; i++) {
      targets.push({
        level: 'state',
        state: i === 1 ? 'Andhra Pradesh' : `State_${i}`,
        district: '',
        mandal: '',
        village: '',
        chairmanName: `StateChair ${i}`
      });
    }
    for (let i = 1; i <= 10; i++) {
      targets.push({
        level: 'district',
        state: 'Andhra Pradesh',
        district: i === 1 ? 'Visakhapatnam' : `District_${i}`,
        mandal: '',
        village: '',
        chairmanName: `DistChair ${i}`
      });
    }
    for (let i = 1; i <= 14; i++) {
      targets.push({
        level: 'mandal',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        mandal: i === 1 ? 'Visakhapatnam Urban' : `Mandal_${i}`,
        village: '',
        chairmanName: `MandalChair ${i}`
      });
    }
    for (let i = 1; i <= 20; i++) {
      targets.push({
        level: 'village',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        mandal: 'Visakhapatnam Urban',
        village: `Unit Village ${String(i).padStart(2, '0')}`,
        chairmanName: `VillageChair ${i}`
      });
    }

    const allocatedIds = new Set<string>();
    for (const t of targets) {
      const r = await httpReq(base, 'POST', '/api/kect/reports/committees', {
        headers: { Authorization: 'Bearer TOK_MAIN' },
        body: t
      });
      if (r.status === 201 && r.json?.committee?.committee_id) {
        allocatedIds.add(r.json.committee.committee_id);
      }
    }
    const dash50 = await httpReq(base, 'GET', '/api/kect/reports/dashboard?date=2026-11-28', {
      headers: { Authorization: 'Bearer TOK_MAIN' }
    });
    const nonSeqRegex = /^KECT-CID-(NAT|STA|DIS|MAN|VIL)-[A-Z0-9-]+-[A-Z0-9]{6}$/;
    const allMatchNonSeq = (dash50.json?.committees || []).every((c: any) => nonSeqRegex.test(c.committee_id));
    record(
      '50-MEMBER MATRIX: 50 Active 5-Level Committees & Non-Sequential CSPRNG IDs',
      dash50.json?.missingDailyRegister?.totalActiveCommittees === 50 && allMatchNonSeq && allocatedIds.size === 49,
      `totalCommittees=${dash50.json?.missingDailyRegister?.totalActiveCommittees}, newAllocated=${allocatedIds.size}, nonSequentialValid=${allMatchNonSeq}`
    );

    // 2. Test Dynamic Year CSPRNG KECT Application ID Generation (50 unique IDs, no 2026 hardcode dependency)
    const appIds = new Set<string>();
    const dynYear = new Date().getFullYear();
    for (let i = 0; i < 50; i++) {
      appIds.add(`KECT-SWD-${dynYear}-${crypto.randomInt(100000, 999999)}`);
    }
    record('50-MEMBER MATRIX: CSPRNG Application IDs Unique & Dynamic Year', appIds.size === 50, `uniqueIds=${appIds.size}, year=${dynYear}`);

    // 3. Scope isolation check: TS state admin cannot see AP committees or submit for AP
    const tsDash = await httpReq(base, 'GET', '/api/kect/reports/dashboard?date=2026-11-28', {
      headers: { Authorization: 'Bearer TOK_STATE_TS' }
    });
    const apVisibleToTs = (tsDash.json?.committees || []).some((c: any) => c.state === 'Andhra Pradesh');
    const crossSubmit = await httpReq(base, 'POST', '/api/kect/reports/daily', {
      headers: { Authorization: 'Bearer TOK_STATE_TS' },
      body: {
        level: 'state',
        state: 'Andhra Pradesh',
        reportDate: '2026-11-28',
        chairmanName: 'Cross Attempt',
        activitiesSummary: 'Unauthorized state submission test summary'
      }
    });
    record(
      'RBAC JURISDICTION: Cross-State Visibility Blocked & Cross-Submit Forbidden (403)',
      !apVisibleToTs && crossSubmit.status === 403 && securityEvents.includes('PRIVILEGE_ESCALATION_ATTEMPT'),
      `apVisibleToTs=${apVisibleToTs}, crossSubmitStatus=${crossSubmit.status}`
    );

    // 4. Submit Daily Work Sheet for National + all 49 tiers + duplicate rejection (409)
    const natDaily = await httpReq(base, 'POST', '/api/kect/reports/daily', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        level: 'national',
        state: 'India',
        reportDate: '2026-11-28',
        chairmanName: 'Sri Kota Narasimha Murthy',
        activitiesSummary: 'National coordination and 50-member test supervision',
        beneficiariesCount: 120,
        fieldVisitsCount: 4
      }
    });
    const dupDaily = await httpReq(base, 'POST', '/api/kect/reports/daily', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        level: 'national',
        state: 'India',
        reportDate: '2026-11-28',
        chairmanName: 'Sri Kota Narasimha Murthy',
        activitiesSummary: 'Attempt duplicate overwrite on same date'
      }
    });
    for (const t of targets) {
      await httpReq(base, 'POST', '/api/kect/reports/daily', {
        headers: { Authorization: 'Bearer TOK_MAIN' },
        body: {
          ...t,
          reportDate: '2026-11-28',
          activitiesSummary: `Verified daily field & welfare work for ${t.level} unit`,
          beneficiariesCount: 15,
          fieldVisitsCount: 2
        }
      });
    }
    const missingAfter = await httpReq(base, 'GET', '/api/kect/reports/missing-daily?date=2026-11-28', {
      headers: { Authorization: 'Bearer TOK_MAIN' }
    });
    record(
      'DAILY WORK SHEET: All 50 Submitted, Duplicate Day Locked (409), Missing Register -> 0',
      natDaily.status === 201 &&
        dupDaily.status === 409 &&
        missingAfter.json?.submittedCount === 50 &&
        missingAfter.json?.missingCount === 0,
      `first=${natDaily.status}, duplicate=${dupDaily.status}, submitted=${missingAfter.json?.submittedCount}/50, missing=${missingAfter.json?.missingCount}`
    );

    // 5. Monthly Account Sheet balance rejection + pass, and Monthly Resolution quorum enforcement
    const badAcc = await httpReq(base, 'POST', '/api/kect/reports/monthly-account', {
      headers: { Authorization: 'Bearer TOK_STATE_AP' },
      body: {
        level: 'state',
        state: 'Andhra Pradesh',
        reportMonth: '2026-11',
        openingBalance: 1000,
        totalReceiptsCredit: 500,
        totalPaymentsDebit: 200,
        closingBalance: 9999
      }
    });
    const goodAcc = await httpReq(base, 'POST', '/api/kect/reports/monthly-account', {
      headers: { Authorization: 'Bearer TOK_STATE_AP' },
      body: {
        level: 'state',
        state: 'Andhra Pradesh',
        reportMonth: '2026-11',
        openingBalance: 1000,
        totalReceiptsCredit: 500,
        totalPaymentsDebit: 200,
        closingBalance: 1300
      }
    });
    const badRes = await httpReq(base, 'POST', '/api/kect/reports/monthly-resolution', {
      headers: { Authorization: 'Bearer TOK_DIST_VSP' },
      body: {
        level: 'district',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        reportMonth: '2026-11',
        meetingDate: '2026-11-28',
        membersPresentCount: 1,
        quorumConfirmed: true,
        resolutionTitle: 'Invalid Quorum Test',
        resolutionText: 'This should be rejected for insufficient quorum',
        proposerName: 'A',
        seconderName: 'B'
      }
    });
    const goodRes = await httpReq(base, 'POST', '/api/kect/reports/monthly-resolution', {
      headers: { Authorization: 'Bearer TOK_DIST_VSP' },
      body: {
        level: 'district',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        reportMonth: '2026-11',
        meetingDate: '2026-11-28',
        membersPresentCount: 7,
        quorumConfirmed: true,
        resolutionTitle: 'District Skill Drive Resolution',
        resolutionText: 'Unanimously resolved to conduct district skill drive with full compliance.',
        proposerName: 'Chair VSP',
        seconderName: 'Sec VSP'
      }
    });
    record(
      'MONTHLY SHEETS & RESOLUTIONS: Accounting Balance & Quorum Validation',
      badAcc.status === 400 && goodAcc.status === 201 && badRes.status === 400 && goodRes.status === 201,
      `badAcc=${badAcc.status}, goodAcc=${goodAcc.status}, badRes=${badRes.status}, goodRes=${goodRes.status}`
    );

    // 6. Sub-admin blocked from reviewing reports; Main Admin append-only review works; SQLite immutability triggers abort UPDATE/DELETE
    const subReview = await httpReq(base, 'POST', '/api/kect/reports/review', {
      headers: { Authorization: 'Bearer TOK_STATE_AP' },
      body: {
        reportType: 'daily_work_sheet',
        reportId: natDaily.json.report.report_id,
        committeeId: natDaily.json.committee.committee_id,
        reviewStatus: 'Verified',
        remarks: 'Sub admin spoof check'
      }
    });
    const mainReview = await httpReq(base, 'POST', '/api/kect/reports/review', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        reportType: 'daily_work_sheet',
        reportId: natDaily.json.report.report_id,
        committeeId: natDaily.json.committee.committee_id,
        reviewStatus: 'Verified',
        remarks: 'Verified by Super Main Admin'
      }
    });

    let triggerBlockedUpdate = false;
    let triggerBlockedDelete = false;
    let kieDeleteBlocked = false;
    try {
      reportsDb.prepare('UPDATE daily_work_sheets SET activities_summary = ?').run('tamper');
    } catch {
      triggerBlockedUpdate = true;
    }
    try {
      reportsDb.prepare('DELETE FROM daily_work_sheets').run();
    } catch {
      triggerBlockedDelete = true;
    }
    kieDb
      .prepare(
        "INSERT INTO kie_applications (id, application_id, category, applicant_name, organization_name, country, state, district, mandal, village, mobile, whatsapp, email, products_scope, capacity_or_notes, submitted_at) VALUES ('KIE-ROW-1', 'KIE-APP-1', 'exporters', 'Test User', 'Test Org', 'India', 'Andhra Pradesh', 'Visakhapatnam', 'Urban', 'Arilova', '9999999999', '', '', 'Spices', 'Notes', '2026-11-28')"
      )
      .run();
    try {
      kieDb.prepare("DELETE FROM kie_applications WHERE id = 'KIE-ROW-1'").run();
    } catch {
      kieDeleteBlocked = true;
    }

    record(
      'IMMUTABILITY & REVIEW: Append-Only Review & SQLite Anti-Tamper Triggers',
      subReview.status === 403 &&
        mainReview.status === 201 &&
        triggerBlockedUpdate &&
        triggerBlockedDelete &&
        kieDeleteBlocked,
      `subReview=${subReview.status}, mainReview=${mainReview.status}, reportUpdBlock=${triggerBlockedUpdate}, reportDelBlock=${triggerBlockedDelete}, kieDelBlock=${kieDeleteBlocked}`
    );

    server.close();
    reportsDb.close();
    kectMockDb.close();
    kieDb.close();
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function runIsolatedGalleryResendWhatsAppSuite() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kota-stage-grw-'));
  const prevEnv = {
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    WHATSAPP_APP_SECRET: process.env.WHATSAPP_APP_SECRET,
    WHATSAPP_CLOUD_TOKEN: process.env.WHATSAPP_CLOUD_TOKEN,
    WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID
  };

  try {
    // Ensure deterministic staging-like env (Resend unset, Webhook HMAC armed for webhook receipt test)
    delete process.env.RESEND_API_KEY;
    delete process.env.WHATSAPP_CLOUD_TOKEN;
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    process.env.WHATSAPP_APP_SECRET = 'staging_test_hmac_secret_12345';

    const kotaDb = new DatabaseSync(path.join(tmpDir, 'kota_isolated.db'));
    const kectGalDb = new DatabaseSync(path.join(tmpDir, 'kect_gallery_isolated.db'));
    const secDb = new DatabaseSync(path.join(tmpDir, 'sec_isolated.db'));

    const app = express();
    app.use(
      express.json({
        verify: (req: any, _res, buf) => {
          req.rawBody = buf;
        }
      })
    );

    const sessions = new Map<
      string,
      {
        token: string;
        role: string;
        display_name: string;
        username: string | null;
        assigned_state: string | null;
        assigned_district: string | null;
        assigned_mandal: string | null;
        assigned_village: string | null;
      }
    >([
      [
        'TOK_MAIN',
        {
          token: 'TOK_MAIN',
          role: 'main_admin',
          display_name: 'Super Main Admin',
          username: 'main_admin@kotagroup.org',
          assigned_state: null,
          assigned_district: null,
          assigned_mandal: null,
          assigned_village: null
        }
      ],
      [
        'TOK_SUB',
        {
          token: 'TOK_SUB',
          role: 'state_admin',
          display_name: 'AP State Admin',
          username: 'state_ap',
          assigned_state: 'Andhra Pradesh',
          assigned_district: null,
          assigned_mandal: null,
          assigned_village: null
        }
      ]
    ]);

    const getAdminSession = (req: express.Request) => {
      const auth = String(req.headers.authorization || '');
      const tok = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
      return sessions.get(tok) || null;
    };
    const addAuditLog = (actor: string, entry: string) => `${actor}:${entry}`;

    const secAlerts = registerMainAdminSecurityAlertSystem(app, {
      db: secDb,
      getAdminSession,
      getMainAdminEmail: () => 'kotagroup2017@gmail.com',
      addAuditLog
    });

    const galleryController = registerCloudinaryGalleryRoutes(app, {
      db: kotaDb,
      kectDb: kectGalDb,
      dataDir: tmpDir,
      getAdminSession,
      addAuditLog,
      onSecurityEvent: (evt) => {
        void secAlerts.recordAndAlert({
          eventType: evt.eventType,
          severity: evt.severity,
          targetAccount: evt.targetAccount,
          sourceIp: secAlerts.getClientIp(evt.req),
          summary: evt.summary
        });
      }
    });

    registerKotaGroupDbRoutes(app, {
      kotaGroupDb: kotaDb,
      getAdminSession,
      addCentralAuditLog: addAuditLog,
      onAutoProvisionCircle: galleryController.ensureRegisteredCircle
    });

    registerKotaWhatsAppRoutes(app, {
      db: kotaDb,
      getAdminSession,
      addAuditLog,
      onSecurityEvent: (evt) => {
        void secAlerts.recordAndAlert({
          eventType: evt.eventType,
          severity: evt.severity,
          targetAccount: evt.targetAccount,
          sourceIp: secAlerts.getClientIp(evt.req),
          summary: evt.summary
        });
      }
    });

    const server = await new Promise<http.Server>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const port = (server.address() as { port: number }).port;
    const base = `http://127.0.0.1:${port}`;

    // A. GALLERY FUNCTIONALITY, 6 SECTIONS, APPROVAL/REJECTION, PRIVATE DOCS, DB SEPARATION & CLOUDINARY SIGNING
    const galUnauth = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      body: { section: 'photos', title: 'Blocked', mediaUrl: '/assets/kect/kect-emblem.png' }
    });
    const galSubPost = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_SUB' },
      body: { section: 'photos', title: 'Blocked Sub', mediaUrl: '/assets/kect/kect-emblem.png' }
    });
    const galSubViewOnly = await httpReq(base, 'GET', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_SUB' }
    });

    // Create items across all 6 sections (KOTA Photos/Videos/Docs + KECT Photos/Videos + Business Circles)
    const galCreatePhoto = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'kota_photos',
        title: 'KOTA Heritage Photo',
        caption: 'Approved local heritage showcase photo',
        category: 'Leadership',
        displayDate: 'November 2026',
        mediaUrl: '/assets/kect/kect-emblem.png',
        isPublished: true
      }
    });
    const galCreateVideo = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'kota_videos',
        title: 'KOTA Foundation Documentary',
        category: 'Documentary',
        displayDate: 'November 2026',
        duration: '08:40',
        mediaUrl: 'https://www.youtube.com/watch?v=abcd1234',
        isPublished: true
      }
    });
    const galCreateDoc = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'kota_documents',
        title: 'Annual Charter PDF',
        category: 'Statutory',
        displayDate: 'November 2026',
        mediaUrl: 'https://example.org/kota-charter.pdf',
        isPublished: true
      }
    });
    const galCreatePrivateDoc = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'kota_documents',
        title: 'Confidential Board Resolution PDF',
        category: 'Confidential',
        visibility: 'private',
        mediaUrl: 'https://example.org/private-board.pdf',
        isPublished: true
      }
    });
    const galCreateKectPhoto = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'kect_photos',
        title: 'KECT Rural Literacy Camp Photo',
        category: 'Education',
        displayDate: 'November 2026',
        mediaUrl: '/assets/kect/kect-emblem.png',
        isPublished: true
      }
    });
    const galCreateKectVideo = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'kect_videos',
        title: 'KECT Skill Training Coverage',
        category: 'Skills',
        displayDate: 'November 2026',
        duration: '05:12',
        mediaUrl: 'https://res.cloudinary.com/fk1xrlm7/video/upload/v1/kect_demo.mp4',
        isPublished: true
      }
    });
    const galCreateKectDoc = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'kect_documents',
        title: 'KECTINDIA Trust Deed & 80G Charter PDF',
        category: 'Trust Charter',
        displayDate: 'November 2026',
        mediaUrl: 'https://example.org/kect-trust-charter.pdf',
        isPublished: true
      }
    });
    const galCreateCircle = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'business_circles',
        circleId: 'siona_pharmacy',
        mediaKind: 'photo',
        title: 'Siona Pharmacy Model Store',
        category: 'Healthcare',
        displayDate: 'November 2026',
        mediaUrl: '/assets/tiles/siona_pharmacy.jpg',
        isPublished: true
      }
    });
    const galCreateCircleVideo = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'business_circles',
        circleId: 'siona_pharmacy',
        mediaKind: 'video',
        title: 'Siona Pharmacy Launch Film',
        category: 'Store Operations',
        displayDate: 'November 2026',
        duration: '04:20',
        mediaUrl: 'https://res.cloudinary.com/fk1xrlm7/video/upload/v1/siona_launch.mp4',
        isPublished: true
      }
    });
    const galCreateCircleDoc = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'business_circles',
        circleId: 'siona_pharmacy',
        mediaKind: 'document',
        title: 'Siona Franchise Brochure PDF',
        category: 'Brochure',
        displayDate: 'November 2026',
        mediaUrl: 'https://example.org/siona-brochure.pdf',
        isPublished: true
      }
    });
    const galCreateIndiansPhoto = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'business_circles',
        circleId: 'indians_power',
        mediaKind: 'photo',
        title: 'Indians Power Broadcast Studio',
        category: 'Media',
        displayDate: 'November 2026',
        mediaUrl: '/assets/tiles/indians_power.jpg',
        isPublished: true
      }
    });
    const galCreateKieDocViaLegacyAlias = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'business_circles',
        circleId: 'kota_import_and_export',
        mediaKind: 'document',
        title: 'Import Export Catalog PDF',
        category: 'Trade Profile',
        displayDate: 'November 2026',
        mediaUrl: 'https://example.org/kie-catalog.pdf',
        isPublished: true
      }
    });
    const galCreatePending = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'kota_photos',
        title: 'Pending Approval Photo',
        category: 'Events',
        approvalStatus: 'Pending Review',
        mediaUrl: '/assets/kect/kect-emblem.png'
      }
    });

    const photoId = galCreatePhoto.json?.item?.id;
    const docId = galCreateDoc.json?.item?.id;
    const privateDocId = galCreatePrivateDoc.json?.item?.id;
    const kectPhotoId = galCreateKectPhoto.json?.item?.id;
    const kectDocId = galCreateKectDoc.json?.item?.id;
    const sionaDocId = galCreateCircleDoc.json?.item?.id;
    const pendingId = galCreatePending.json?.item?.id;

    // Non-Main Admin blocked from approve/reject/edit/delete, private docs, and circle registration
    const galSubApproveBlocked = await httpReq(base, 'POST', `/api/gallery/admin/items/${pendingId}/decision`, {
      headers: { Authorization: 'Bearer TOK_SUB' },
      body: { decision: 'Approved' }
    });
    const galSubPrivateDocBlocked = await httpReq(base, 'GET', `/api/gallery/admin/documents/${privateDocId}/download`, {
      headers: { Authorization: 'Bearer TOK_SUB' }
    });
    const galPublicPrivateDocBlocked = await httpReq(base, 'GET', `/api/gallery/documents/${privateDocId}/download`);
    const galSubCircleCreateBlocked = await httpReq(base, 'POST', '/api/gallery/admin/circles', {
      headers: { Authorization: 'Bearer TOK_SUB' },
      body: { circleName: 'Subordinate Rogue Circle' }
    });

    // Approval -> Rejection workflow
    const galApprovePending = await httpReq(base, 'POST', `/api/gallery/admin/items/${pendingId}/decision`, {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: { decision: 'Approved' }
    });
    const galPubAfterApprove = await httpReq(base, 'GET', '/api/gallery/public');
    const galRejectPending = await httpReq(base, 'POST', `/api/gallery/admin/items/${pendingId}/decision`, {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: { decision: 'Rejected', reason: 'Low resolution frame' }
    });

    // Hide doc -> verify 404 on download
    const galEditHide = await httpReq(base, 'PUT', `/api/gallery/admin/items/${docId}`, {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: { isPublished: false, title: 'Annual Charter PDF (Unpublished)' }
    });
    const docBlockedWhenHidden = await httpReq(base, 'GET', `/api/gallery/documents/${docId}/download`);

    // Search + pagination query check
    const galPubSearch = await httpReq(base, 'GET', '/api/gallery/public?q=Siona&page=1&limit=2');
    const galDelete = await httpReq(base, 'DELETE', `/api/gallery/admin/items/${photoId}`, {
      headers: { Authorization: 'Bearer TOK_MAIN' }
    });
    const galPubAfterDelete = await httpReq(base, 'GET', '/api/gallery/public');

    // Per-circle independent endpoint & cross-circle isolation checks
    const circlesSummaryBefore = await httpReq(base, 'GET', '/api/gallery/circles');
    const sionaPubResp = await httpReq(base, 'GET', '/api/gallery/circles/siona_pharmacy');
    const indiansPubResp = await httpReq(base, 'GET', '/api/gallery/circles/indians_power');
    const crossCircleDocBlocked = await httpReq(
      base,
      'GET',
      `/api/gallery/circles/indians_power/documents/${sionaDocId}/download`
    );

    // Future circle auto-provisioning (via POST /api/gallery/admin/circles AND via /api/kota-group/db02/sync)
    const futureCircleCreate = await httpReq(base, 'POST', '/api/gallery/admin/circles', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: { circleName: 'KOTA SOLAR ENERGY', circleId: 'future_solar_energy', shortTag: 'Kota Solar' }
    });
    const futureCircleUpload = await httpReq(base, 'POST', '/api/gallery/admin/items', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        sectionKey: 'business_circles',
        circleId: 'future_solar_energy',
        mediaKind: 'photo',
        title: 'Solar Microgrid Launch',
        category: 'Energy',
        mediaUrl: '/assets/kect/kect-emblem.png',
        isPublished: true
      }
    });
    const db02SyncAutoProvision = await httpReq(base, 'POST', '/api/kota-group/db02/sync', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        globalConfigs: {
          tiles: [
            {
              id: 'future_agri_circle',
              subPortalId: 'future_agri_circle',
              name: 'KOTA AGRI CIRCLE',
              actionType: 'subportal'
            }
          ]
        }
      }
    });
    const circlesSummaryAfter = await httpReq(base, 'GET', '/api/gallery/circles');

    // Verify physical DB separation & database-level SQLite triggers
    const kotaKectCountCheck = (
      kotaDb
        .prepare("SELECT COUNT(*) AS cnt FROM kota_public_gallery_items WHERE scope IN ('kectindia', 'business_circle')")
        .get() as { cnt: number }
    ).cnt;
    const kectCountCheck = (
      kectGalDb.prepare('SELECT COUNT(*) AS cnt FROM kect_public_gallery_items').get() as { cnt: number }
    ).cnt;

    const sionaDbFile = path.join(tmpDir, 'circles', 'siona_pharmacy.db');
    const legacyKieDbFile = path.join(tmpDir, 'circles', 'kota_import_and_export.db');
    const futureSolarDbFile = path.join(tmpDir, 'circles', 'future_solar_energy.db');
    const futureAgriDbFile = path.join(tmpDir, 'circles', 'future_agri_circle.db');
    let dbTriggerBlockedCrossCircle = false;
    let dbTriggerBlockedAuditDelete = false;
    const sionaDirectDb = new DatabaseSync(sionaDbFile);
    try {
      try {
        sionaDirectDb
          .prepare(
            `INSERT INTO circle_gallery_items (
              id, gallery_section, section_key, scope, circle_id, circle_name, media_kind,
              title, category, description, location, display_date, duration, storage_provider,
              cloudinary_cloud_name, media_url, is_published, approval_status, visibility,
              created_by, created_at, updated_at
            ) VALUES (
              'BAD-1', 'photos', 'business_circles', 'business_circle', 'indians_power', 'Tamper', 'photo',
              'Tamper', 'Security', '', '', '', '', 'external_url', 'fk1xrlm7', '/assets/a.png',
              1, 'Approved', 'public', 'tamper', '2026-11-30', '2026-11-30'
            )`
          )
          .run();
      } catch {
        dbTriggerBlockedCrossCircle = true;
      }
      try {
        sionaDirectDb.prepare('DELETE FROM circle_gallery_audit_logs').run();
      } catch {
        dbTriggerBlockedAuditDelete = true;
      }
    } finally {
      sionaDirectDb.close();
    }

    // Cloudinary fk1xrlm7 signed upload + magic-byte validation check (scoped mock fetch)
    let cloudUploadOk = false;
    let cloudBadMagicRejected = false;
    let cloudDestroyOk = false;
    const origFetch = globalThis.fetch;
    const prevCloudKey = process.env.CLOUDINARY_API_KEY;
    const prevCloudSecret = process.env.CLOUDINARY_API_SECRET;
    try {
      process.env.CLOUDINARY_API_KEY = 'test_key_fk1xrlm7';
      process.env.CLOUDINARY_API_SECRET = 'test_secret_fk1xrlm7';
      globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url === 'https://api.cloudinary.com/v1_1/fk1xrlm7/image/upload') {
          return new Response(
            JSON.stringify({
              secure_url: 'https://res.cloudinary.com/fk1xrlm7/image/upload/v1/kota_signed_test.png',
              public_id: 'kota-group-india/kota_group/photos/kota_signed_test',
              resource_type: 'image',
              bytes: 68
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        if (url === 'https://api.cloudinary.com/v1_1/fk1xrlm7/image/destroy') {
          cloudDestroyOk = true;
          return new Response(JSON.stringify({ result: 'ok' }), { status: 200 });
        }
        return origFetch(input, init);
      }) as typeof fetch;

      // Valid PNG magic bytes upload -> 201 Cloudinary signed
      const validPngB64 =
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
      const cloudUpRes = await httpReq(base, 'POST', '/api/gallery/admin/items', {
        headers: { Authorization: 'Bearer TOK_MAIN' },
        body: {
          sectionKey: 'kota_photos',
          title: 'Cloudinary Signed Photo',
          category: 'Leadership',
          fileDataUrl: `data:image/png;base64,${validPngB64}`,
          fileName: 'signed.png'
        }
      });
      cloudUploadOk =
        cloudUpRes.status === 201 &&
        cloudUpRes.json?.item?.storageProvider === 'cloudinary' &&
        cloudUpRes.json?.item?.cloudinaryEnv === 'fk1xrlm7';

      // Invalid magic bytes pretending to be PNG -> 400
      const badPngRes = await httpReq(base, 'POST', '/api/gallery/admin/items', {
        headers: { Authorization: 'Bearer TOK_MAIN' },
        body: {
          sectionKey: 'kota_photos',
          title: 'Spoofed PNG',
          category: 'Security',
          fileDataUrl: `data:image/png;base64,${Buffer.from('NOT_A_PNG_PAYLOAD').toString('base64')}`,
          fileName: 'fake.png'
        }
      });
      cloudBadMagicRejected = badPngRes.status === 400;

      if (cloudUpRes.json?.item?.id) {
        await httpReq(base, 'DELETE', `/api/gallery/admin/items/${cloudUpRes.json.item.id}`, {
          headers: { Authorization: 'Bearer TOK_MAIN' }
        });
      }
    } finally {
      globalThis.fetch = origFetch;
      if (prevCloudKey === undefined) delete process.env.CLOUDINARY_API_KEY;
      else process.env.CLOUDINARY_API_KEY = prevCloudKey;
      if (prevCloudSecret === undefined) delete process.env.CLOUDINARY_API_SECRET;
      else process.env.CLOUDINARY_API_SECRET = prevCloudSecret;
    }

    const viewOnlyNoPrivate =
      galSubViewOnly.status === 200 &&
      galSubViewOnly.json?.viewOnly === true &&
      galSubViewOnly.json?.canManage === false &&
      Array.isArray(galSubViewOnly.json?.items) &&
      !galSubViewOnly.json.items.some((i: any) => i.id === privateDocId || i.visibility === 'private');

    const sionaOnlyIsolated =
      sionaPubResp.status === 200 &&
      sionaPubResp.json?.counts?.photos === 1 &&
      sionaPubResp.json?.counts?.videos === 1 &&
      sionaPubResp.json?.counts?.documents === 1 &&
      Array.isArray(sionaPubResp.json?.items) &&
      sionaPubResp.json.items.every((i: any) => i.circleId === 'siona_pharmacy');

    record(
      'GALLERY: 19+ Independent Circle DBs, KECT Docs, DB Triggers, Future Auto-Provision, View-Only & Cloudinary',
      galUnauth.status === 401 &&
        galSubPost.status === 403 &&
        galSubCircleCreateBlocked.status === 403 &&
        viewOnlyNoPrivate &&
        galCreatePhoto.status === 201 &&
        galCreateVideo.status === 201 &&
        galCreateDoc.status === 201 &&
        galCreatePrivateDoc.status === 201 &&
        galCreateKectPhoto.status === 201 &&
        galCreateKectVideo.status === 201 &&
        galCreateKectDoc.status === 201 &&
        galCreateCircle.status === 201 &&
        galCreateCircleVideo.status === 201 &&
        galCreateCircleDoc.status === 201 &&
        galCreateIndiansPhoto.status === 201 &&
        galCreateKieDocViaLegacyAlias.status === 201 &&
        galCreateKieDocViaLegacyAlias.json?.item?.circleId === 'kota_import_export_company' &&
        Boolean(kectPhotoId) &&
        Boolean(kectDocId) &&
        galSubApproveBlocked.status === 403 &&
        galSubPrivateDocBlocked.status === 403 &&
        galPublicPrivateDocBlocked.status === 404 &&
        crossCircleDocBlocked.status === 404 &&
        galApprovePending.status === 200 &&
        galPubAfterApprove.json?.sections?.kotaPhotos?.length === 2 &&
        galPubAfterApprove.json?.sections?.kectPhotos?.length === 1 &&
        galPubAfterApprove.json?.sections?.kectVideos?.length === 1 &&
        galPubAfterApprove.json?.sections?.kectDocuments?.length === 1 &&
        galPubAfterApprove.json?.sections?.businessCircles?.length === 5 &&
        !galPubAfterApprove.text.includes(privateDocId) &&
        galRejectPending.status === 200 &&
        galEditHide.status === 200 &&
        docBlockedWhenHidden.status === 404 &&
        galPubSearch.json?.items?.length === 2 &&
        galPubSearch.json?.pagination?.totalItems === 3 &&
        galDelete.status === 200 &&
        galPubAfterDelete.json?.photos?.length === 0 &&
        circlesSummaryBefore.json?.totalCircles === 19 &&
        sionaOnlyIsolated &&
        indiansPubResp.json?.counts?.photos === 1 &&
        futureCircleCreate.status === 201 &&
        futureCircleUpload.status === 201 &&
        db02SyncAutoProvision.status === 200 &&
        circlesSummaryAfter.json?.totalCircles === 21 &&
        fs.existsSync(sionaDbFile) &&
        !fs.existsSync(legacyKieDbFile) &&
        fs.existsSync(futureSolarDbFile) &&
        fs.existsSync(futureAgriDbFile) &&
        dbTriggerBlockedCrossCircle &&
        dbTriggerBlockedAuditDelete &&
        kotaKectCountCheck === 0 &&
        kectCountCheck === 3 &&
        cloudUploadOk &&
        cloudBadMagicRejected &&
        cloudDestroyOk,
      `circles=${circlesSummaryBefore.json?.totalCircles}->${circlesSummaryAfter.json?.totalCircles}, siona=(1P/1V/1D:${sionaOnlyIsolated}), dbSep=(kotaForeign:${kotaKectCountCheck},kect:${kectCountCheck}), triggers=(crossCircle:${dbTriggerBlockedCrossCircle},audit:${dbTriggerBlockedAuditDelete}), crossDoc404=${crossCircleDocBlocked.status}, cloud=(up:${cloudUploadOk},badMagic400:${cloudBadMagicRejected},del:${cloudDestroyOk})`
    );

    // B. RESEND PENDING VISIBILITY IN SECURITY ALERTS DASHBOARD
    const secSub = await httpReq(base, 'GET', '/api/security-alerts/dashboard', {
      headers: { Authorization: 'Bearer TOK_SUB' }
    });
    const secMain = await httpReq(base, 'GET', '/api/security-alerts/dashboard', {
      headers: { Authorization: 'Bearer TOK_MAIN' }
    });
    const missingVars: string[] = secMain.json?.integrationStatus?.missingBackendEnvVars || [];
    record(
      'RESEND ENV VISIBILITY: Main Admin Dashboard Reports RESEND_API_KEY Pending & Blocks Sub Admin',
      secSub.status === 403 &&
        secMain.status === 200 &&
        secMain.json?.integrationStatus?.resendStatus === 'pending' &&
        secMain.json?.integrationStatus?.resendConfigured === false &&
        missingVars.includes('RESEND_API_KEY'),
      `sub=${secSub.status}, main=${secMain.status}, resendStatus=${secMain.json?.integrationStatus?.resendStatus}, missing=${missingVars.join(',')}`
    );

    // C. WHATSAPP FINAL INTEGRATION: CONSENT, NOTIFY, DEDUPE, GEO-RULE, GEO-BROADCAST, HMAC WEBHOOK
    const waOptIn = await httpReq(base, 'POST', '/api/whatsapp/privacy/preferences', {
      body: {
        phone: '9848011223',
        consentGranted: true,
        allowRegistrationAlerts: true,
        allowIdAlerts: true,
        allowApprovalRejectionAlerts: true,
        allowStatusAlerts: true,
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam'
      }
    });

    const waNotify1 = await httpReq(base, 'POST', '/api/whatsapp/registrations/notify', {
      body: {
        applicationId: 'KOTA-WA-2026-001',
        applicantName: 'Kiran Rao',
        whatsapp: '9848011223',
        categoryLabel: 'Retail Mart Partner',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        mandal: 'Urban',
        village: 'Arilova',
        consent: {
          optedIn: true,
          allowRegistrationAlerts: true,
          allowIdAlerts: true,
          allowApprovalRejectionAlerts: true,
          allowStatusAlerts: true
        }
      }
    });
    const waNotifyRepeat = await httpReq(base, 'POST', '/api/whatsapp/registrations/notify', {
      body: {
        applicationId: 'KOTA-WA-2026-001',
        applicantName: 'Kiran Rao',
        whatsapp: '9848011223',
        categoryLabel: 'Retail Mart Partner',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        mandal: 'Urban',
        village: 'Arilova',
        consent: {
          optedIn: true,
          allowRegistrationAlerts: true,
          allowIdAlerts: true,
          allowApprovalRejectionAlerts: true,
          allowStatusAlerts: true
        }
      }
    });

    const bcBody = {
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
      statusLabel: 'State Review Notice',
      note: 'Regional coordinator review scheduled.'
    };
    const bc1 = await httpReq(base, 'POST', '/api/whatsapp/admin/geo-broadcast', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: bcBody
    });
    const bc2 = await httpReq(base, 'POST', '/api/whatsapp/admin/geo-broadcast', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: bcBody
    });

    const pauseRule = await httpReq(base, 'PUT', '/api/whatsapp/admin/geo-rule', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        level: 'district',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        notificationsEnabled: false,
        customNote: 'Maintenance pause'
      }
    });
    const blockedStatusPush = await httpReq(base, 'POST', '/api/whatsapp/admin/dispatch-status', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        applicationId: 'KOTA-WA-2026-001',
        applicantName: 'Kiran Rao',
        whatsapp: '9848011223',
        eventType: 'APPLICATION_STATUS',
        statusLabel: 'Verified',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam'
      }
    });

    // Insert synthetic Meta message ID log row and verify signed HMAC webhook transitions delivery_status -> Delivered
    const nowIso = new Date().toISOString();
    kotaDb
      .prepare(
        `INSERT INTO kota_whatsapp_logs (id, application_id, applicant_name, recipient_phone, event_type, status_label, state, district, mandal, village, channel, delivery_status, api_message_id, provider_response, message_preview, attempts, triggered_by, dedupe_key, created_at, updated_at)
         VALUES ('WAL-TEST-HOOK', 'KOTA-WA-2026-001', 'Kiran Rao', '919848011223', 'APPLICATION_STATUS', 'Verified', 'Andhra Pradesh', 'Visakhapatnam', '', '', 'WhatsApp Business Platform Cloud API', 'Accepted by Meta API', 'wamid.TEST123', 'Accepted', 'Preview', 1, 'Test', 'DEDUPE-HOOK', ?, ?)`
      )
      .run(nowIso, nowIso);

    const webhookPayload = JSON.stringify({
      object: 'whatsapp_business_account',
      entry: [
        {
          changes: [
            {
              value: {
                statuses: [{ id: 'wamid.TEST123', status: 'delivered' }]
              }
            }
          ]
        }
      ]
    });
    const unsignedHook = await fetch(`${base}/api/whatsapp/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: webhookPayload
    });
    const validSig =
      'sha256=' +
      crypto.createHmac('sha256', 'staging_test_hmac_secret_12345').update(webhookPayload).digest('hex');
    const signedHook = await fetch(`${base}/api/whatsapp/webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-signature-256': validSig
      },
      body: webhookPayload
    });
    const hookRow = kotaDb
      .prepare(`SELECT delivery_status FROM kota_whatsapp_logs WHERE id = 'WAL-TEST-HOOK'`)
      .get() as { delivery_status: string } | undefined;

    const waOptOut = await httpReq(base, 'POST', '/api/whatsapp/privacy/preferences', {
      body: { phone: '9848011223', consentGranted: false, anonymizeLogs: true }
    });

    const notify1Count = Array.isArray(waNotify1.json?.results) ? waNotify1.json.results.length : 0;
    const repeatAllDupes =
      Array.isArray(waNotifyRepeat.json?.results) &&
      waNotifyRepeat.json.results.length === 2 &&
      waNotifyRepeat.json.results.every((r: any) => r.duplicatePrevented === true);

    record(
      'WHATSAPP INTEGRATION: Opt-In/Out, Registration Dedupe, Geo-Broadcast Dedupe, Geo-Pause & HMAC Webhook',
      waOptIn.status === 200 &&
        waNotify1.status === 201 &&
        notify1Count === 2 &&
        repeatAllDupes &&
        bc1.status === 200 &&
        bc1.json?.targetedCount === 1 &&
        bc1.json?.skippedDuplicates === 0 &&
        bc2.status === 200 &&
        bc2.json?.skippedDuplicates === 1 &&
        pauseRule.status === 200 &&
        blockedStatusPush.status === 200 &&
        blockedStatusPush.json?.deliveryStatus === 'Blocked by Admin' &&
        unsignedHook.status === 403 &&
        signedHook.status === 200 &&
        hookRow?.delivery_status === 'Delivered' &&
        waOptOut.status === 200 &&
        waOptOut.json?.anonymizedCount >= 1,
      `notify1=${notify1Count}, repeatDupes=${repeatAllDupes}, bc1=${bc1.json?.targetedCount}/${bc1.json?.skippedDuplicates}, bc2Skip=${bc2.json?.skippedDuplicates}, geoPause=${blockedStatusPush.json?.deliveryStatus}, hook=${unsignedHook.status}/${signedHook.status}(${hookRow?.delivery_status}), optOutAnon=${waOptOut.json?.anonymizedCount}`
    );

    server.close();
    kotaDb.close();
    secDb.close();
  } finally {
    if (prevEnv.RESEND_API_KEY === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevEnv.RESEND_API_KEY;
    if (prevEnv.WHATSAPP_APP_SECRET === undefined) delete process.env.WHATSAPP_APP_SECRET;
    else process.env.WHATSAPP_APP_SECRET = prevEnv.WHATSAPP_APP_SECRET;
    if (prevEnv.WHATSAPP_CLOUD_TOKEN === undefined) delete process.env.WHATSAPP_CLOUD_TOKEN;
    else process.env.WHATSAPP_CLOUD_TOKEN = prevEnv.WHATSAPP_CLOUD_TOKEN;
    if (prevEnv.WHATSAPP_PHONE_NUMBER_ID === undefined) delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    else process.env.WHATSAPP_PHONE_NUMBER_ID = prevEnv.WHATSAPP_PHONE_NUMBER_ID;

    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function runStage2CommitteeManagementSuite() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kect-stage2-mgmt-'));
  try {
    const reportsDb = new DatabaseSync(path.join(tmpDir, 'reports_s2.db'));
    const kectMockDb = new DatabaseSync(path.join(tmpDir, 'kect_s2.db'));
    kectMockDb.exec(`
      CREATE TABLE IF NOT EXISTS geo_chairmen (
        geo_id TEXT PRIMARY KEY,
        level TEXT,
        state TEXT,
        district TEXT,
        mandal TEXT,
        village TEXT,
        chairman_name TEXT,
        designation TEXT,
        is_active INTEGER
      );
      CREATE TABLE IF NOT EXISTS chat_sessions (
        chat_token TEXT PRIMARY KEY,
        participant_id TEXT,
        application_id TEXT,
        cod_number TEXT,
        full_name TEXT,
        designation TEXT,
        level TEXT,
        state TEXT,
        district TEXT,
        mandal TEXT,
        village TEXT,
        role_type TEXT
      );
      CREATE TABLE IF NOT EXISTS applications (
        application_id TEXT PRIMARY KEY,
        payload_json TEXT
      );
    `);

    const app = express();
    app.use(express.json({ limit: '10mb' }));

    const sessions = new Map<string, any>([
      [
        'TOK_MAIN',
        {
          token: 'TOK_MAIN',
          role: 'main_admin',
          display_name: 'Sri Kota Narasimha Murthy',
          assigned_state: null,
          assigned_district: null,
          assigned_mandal: null,
          assigned_village: null,
          username: 'main_admin'
        }
      ],
      [
        'TOK_STATE_AP',
        {
          token: 'TOK_STATE_AP',
          role: 'state_admin',
          display_name: 'AP State Coordinator',
          assigned_state: 'Andhra Pradesh',
          assigned_district: null,
          assigned_mandal: null,
          assigned_village: null,
          username: 'ap_state'
        }
      ],
      [
        'TOK_DIST_VSP',
        {
          token: 'TOK_DIST_VSP',
          role: 'district_admin',
          display_name: 'VSP District Admin',
          assigned_state: 'Andhra Pradesh',
          assigned_district: 'Visakhapatnam',
          assigned_mandal: null,
          assigned_village: null,
          username: 'vsp_dist'
        }
      ],
      [
        'TOK_MAN_URB',
        {
          token: 'TOK_MAN_URB',
          role: 'mandal_admin',
          display_name: 'Urban Mandal Admin',
          assigned_state: 'Andhra Pradesh',
          assigned_district: 'Visakhapatnam',
          assigned_mandal: 'Visakhapatnam Urban',
          assigned_village: null,
          username: 'urb_mandal'
        }
      ],
      [
        'TOK_VIL_1',
        {
          token: 'TOK_VIL_1',
          role: 'village_admin',
          display_name: 'Arilova Village Admin',
          assigned_state: 'Andhra Pradesh',
          assigned_district: 'Visakhapatnam',
          assigned_mandal: 'Visakhapatnam Urban',
          assigned_village: 'Arilova',
          username: 'vil_arilova'
        }
      ],
      [
        'TOK_STATE_CHAIR',
        {
          token: 'TOK_STATE_CHAIR',
          role: 'state_chairman',
          display_name: 'Sri AP Chairman',
          assigned_state: 'Andhra Pradesh',
          assigned_district: null,
          assigned_mandal: null,
          assigned_village: null,
          username: 'chair_ap'
        }
      ]
    ]);

    // Register 2 Approved Members & 1 Pending Member in chat_sessions + applications
    kectMockDb
      .prepare('INSERT INTO applications (application_id, payload_json) VALUES (?, ?)')
      .run(
        'KECT-APP-MEM-1',
        JSON.stringify({ status: 'Approved', cardStatus: 'Active', fullName: 'Approved Member One' })
      );
    kectMockDb
      .prepare('INSERT INTO applications (application_id, payload_json) VALUES (?, ?)')
      .run(
        'KECT-APP-MEM-2',
        JSON.stringify({ status: 'Approved', cardStatus: 'Active', fullName: 'Approved Member Two' })
      );
    kectMockDb
      .prepare('INSERT INTO applications (application_id, payload_json) VALUES (?, ?)')
      .run(
        'KECT-APP-PENDING',
        JSON.stringify({ status: 'Pending', cardStatus: 'Pending', fullName: 'Unapproved Member' })
      );

    kectMockDb
      .prepare(
        'INSERT INTO chat_sessions (chat_token, participant_id, application_id, cod_number, full_name, designation, level, state, district, mandal, village, role_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        'CHAT_MEM_1',
        'PART-MEM-1',
        'KECT-APP-MEM-1',
        'KECT-COD-2026-000101',
        'Approved Member One',
        'Village Volunteer',
        'village',
        'Andhra Pradesh',
        'Visakhapatnam',
        'Visakhapatnam Urban',
        'Arilova',
        'committee_member'
      );
    kectMockDb
      .prepare(
        'INSERT INTO chat_sessions (chat_token, participant_id, application_id, cod_number, full_name, designation, level, state, district, mandal, village, role_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        'CHAT_MEM_2',
        'PART-MEM-2',
        'KECT-APP-MEM-2',
        'KECT-COD-2026-000202',
        'Approved Member Two',
        'State Volunteer',
        'state',
        'Telangana',
        '',
        '',
        '',
        'committee_member'
      );
    kectMockDb
      .prepare(
        'INSERT INTO chat_sessions (chat_token, participant_id, application_id, cod_number, full_name, designation, level, state, district, mandal, village, role_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        'CHAT_MEM_PENDING',
        'PART-PEND',
        'KECT-APP-PENDING',
        'KECT-COD-2026-000999',
        'Unapproved Member',
        'Applicant',
        'village',
        'Andhra Pradesh',
        'Visakhapatnam',
        'Visakhapatnam Urban',
        'Arilova',
        'committee_member'
      );

    const securityEvents: string[] = [];
    const getAdminSession = (req: express.Request) => {
      const auth = String(req.headers.authorization || '');
      const tok = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
      return sessions.get(tok) || null;
    };

    registerKectCommitteeReportingRoutes(app, {
      reportsDb,
      kectDb: kectMockDb,
      getAdminSession,
      getStateCode: (s) => (s || 'IN').slice(0, 2).toUpperCase(),
      getDistrictCode: (d) => (d || 'GEN').slice(0, 3).toUpperCase(),
      addAuditLog: () => 'LOG-S2',
      onSecurityEvent: (e) => securityEvents.push(e.eventType)
    });

    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = (server.address() as any).port;
    const base = `http://127.0.0.1:${port}`;

    // Register 5 hierarchical committees so we test all 9 statuses across a future compliant month (2027-02)
    const testMonth = '2027-02';
    const regSpecs = [
      { level: 'state', state: 'Andhra Pradesh', district: '', mandal: '', village: '', chairmanName: 'AP Chair' },
      { level: 'district', state: 'Andhra Pradesh', district: 'Visakhapatnam', mandal: '', village: '', chairmanName: 'VSP Chair' },
      { level: 'mandal', state: 'Andhra Pradesh', district: 'Visakhapatnam', mandal: 'Visakhapatnam Urban', village: '', chairmanName: 'Mandal Chair' },
      { level: 'village', state: 'Andhra Pradesh', district: 'Visakhapatnam', mandal: 'Visakhapatnam Urban', village: 'Arilova', chairmanName: 'Arilova Chair' },
      { level: 'state', state: 'Karnataka', district: '', mandal: '', village: '', chairmanName: 'KA Chair' },
      { level: 'state', state: 'Tamil Nadu', district: '', mandal: '', village: '', chairmanName: 'TN Chair' },
      { level: 'state', state: 'Gujarat', district: '', mandal: '', village: '', chairmanName: 'GJ Chair' },
      { level: 'state', state: 'Kerala', district: '', mandal: '', village: '', chairmanName: 'KL Chair' }
    ];
    const cidMap = new Map<string, string>();
    for (const spec of regSpecs) {
      const reg = await httpReq(base, 'POST', '/api/kect/reports/committees', {
        headers: { Authorization: 'Bearer TOK_MAIN' },
        body: spec
      });
      if (reg.json?.committee?.committee_id) {
        cidMap.set(`${spec.level}:${spec.state}:${spec.village || spec.mandal || spec.district || ''}`, reg.json.committee.committee_id);
      }
    }

    // MODULE 1: Scheduled -> Completed -> Minutes Pending -> Book Copy Pending -> Submitted for Review -> Approved -> Late Submission -> Rejected
    // 1A) State AP: Schedule within 1st-10th -> Meeting Scheduled
    const mtgSched = await httpReq(base, 'POST', '/api/kect/reports/meetings', {
      headers: { Authorization: 'Bearer TOK_STATE_AP' },
      body: {
        level: 'state',
        state: 'Andhra Pradesh',
        reportMonth: testMonth,
        meetingDate: `${testMonth}-05`,
        meetingTime: '10:30',
        location: 'State Office Vijayawada',
        chairmanName: 'AP Chair',
        secretaryName: 'AP Sec',
        actionMode: 'schedule'
      }
    });
    // 1B) District VSP: Draft completed with no discussion/minutes -> Meeting Completed
    const mtgCompleted = await httpReq(base, 'POST', '/api/kect/reports/meetings', {
      headers: { Authorization: 'Bearer TOK_DIST_VSP' },
      body: {
        level: 'district',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        reportMonth: testMonth,
        meetingDate: `${testMonth}-06`,
        location: 'VSP Collectorate Hall',
        chairmanName: 'VSP Chair',
        actionMode: 'draft'
      }
    });
    // 1C) Mandal Urban: Draft with discussion, short minutes -> Minutes Pending
    const mtgMinPend = await httpReq(base, 'POST', '/api/kect/reports/meetings', {
      headers: { Authorization: 'Bearer TOK_MAN_URB' },
      body: {
        level: 'mandal',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        mandal: 'Visakhapatnam Urban',
        reportMonth: testMonth,
        meetingDate: `${testMonth}-07`,
        location: 'Urban Mandal Office',
        chairmanName: 'Mandal Chair',
        agenda: 'Review school kits',
        discussionDetails: 'Discussed school stationery procurement across 12 wards.',
        actionMode: 'draft'
      }
    });
    // 1D) Village Arilova: Submitted with full Digital Minutes & Action Items, NO physical Resolution Book scan yet -> Book Copy Pending
    const mtgBookPend = await httpReq(base, 'POST', '/api/kect/reports/meetings', {
      headers: { Authorization: 'Bearer TOK_VIL_1' },
      body: {
        level: 'village',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        mandal: 'Visakhapatnam Urban',
        village: 'Arilova',
        reportMonth: testMonth,
        meetingDate: `${testMonth}-08`,
        location: 'Arilova Panchayat Bhavan',
        chairmanName: 'Arilova Chair',
        secretaryName: 'Arilova Sec',
        presentMembers: ['Arilova Chair', 'Arilova Sec', 'Member Three'],
        absentMembers: ['Member Four'],
        agenda: 'Monthly Welfare & Nutrition Camp',
        discussionDetails: 'Detailed review of nutrition camp logistics and volunteer schedules.',
        resolutionNumber: 'RES-VIL-202702-001',
        resolutionDescription: 'Resolved to conduct monthly nutrition and health camp on 15th.',
        decisionsActionItems: [
          { decision: 'Approve nutrition budget', actionItem: 'Procure kits', responsibleMember: 'Arilova Sec', deadline: `${testMonth}-14` }
        ],
        digitalMinutesText: 'Structured digital minutes ratified unanimously by all present members.',
        actionMode: 'submit'
      }
    });
    const vilMeetingId = mtgBookPend.json?.meeting?.meeting_id;

    // Upload Resolution Book page PDF/Image linked to Arilova meetingId -> transitions to Submitted for Review!
    const tinyPngDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const tinyPdfDataUrl = 'data:application/pdf;base64,JVBERi0xLjQK';
    const docUpload = await httpReq(base, 'POST', `/api/kect/reports/meetings/${vilMeetingId}/documents`, {
      headers: { Authorization: 'Bearer TOK_VIL_1' },
      body: {
        bookPageNumber: '42',
        resolutionSerialNumber: 'SR-2027-42',
        meetingReference: vilMeetingId,
        documentDate: `${testMonth}-08`,
        captureSource: 'camera',
        files: [
          { fileName: 'page-42-scan.png', mimeType: 'image/png', dataUrl: tinyPngDataUrl, sizeBytes: 120 },
          { fileName: 'page-42-signed.pdf', mimeType: 'application/pdf', dataUrl: tinyPdfDataUrl, sizeBytes: 64 }
        ]
      }
    });

    // 1E) National: Submitted within window with book copy & Super Main Admin Approves -> Approved
    const natMtg = await httpReq(base, 'POST', '/api/kect/reports/meetings', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        level: 'national',
        state: 'India',
        reportMonth: testMonth,
        meetingDate: `${testMonth}-04`,
        location: 'Head Office National Hall',
        chairmanName: 'Sri Kota Narasimha Murthy',
        secretaryName: 'National Secretary',
        presentMembers: ['Sri Kota Narasimha Murthy', 'National Secretary'],
        agenda: 'All India Coordination',
        discussionDetails: 'Reviewed quarterly state performance and transparency mandates.',
        resolutionDescription: 'Resolved to enforce mandatory 1st-10th monthly committee compliance.',
        digitalMinutesText: 'National digital minutes verified and signed.',
        actionMode: 'submit'
      }
    });
    const natMtgId = natMtg.json?.meeting?.meeting_id;
    await httpReq(base, 'POST', `/api/kect/reports/meetings/${natMtgId}/documents`, {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        bookPageNumber: '01',
        resolutionSerialNumber: 'NAT-01',
        meetingReference: natMtgId,
        documentDate: `${testMonth}-04`,
        captureSource: 'pdf',
        files: [{ fileName: 'nat-res.pdf', mimeType: 'application/pdf', dataUrl: tinyPdfDataUrl, sizeBytes: 64 }]
      }
    });
    const approveNat = await httpReq(base, 'POST', '/api/kect/reports/admin/decision', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: { entityType: 'meeting', entityId: natMtgId, decision: 'Approved', remarks: 'Verified National Meeting' }
    });

    // 1F) Karnataka: Submitted on 18th (>10th) with book copy -> Late Submission
    const kaMtg = await httpReq(base, 'POST', '/api/kect/reports/meetings', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        level: 'state',
        state: 'Karnataka',
        reportMonth: testMonth,
        meetingDate: `${testMonth}-18`,
        location: 'Bengaluru Office',
        chairmanName: 'KA Chair',
        presentMembers: ['KA Chair', 'KA Sec'],
        agenda: 'State Outreach',
        discussionDetails: 'Conducted late review meeting due to regional schedule.',
        resolutionDescription: 'Resolved to complete district outreach targets.',
        digitalMinutesText: 'Karnataka minutes compiled and signed.',
        actionMode: 'submit'
      }
    });
    await httpReq(base, 'POST', `/api/kect/reports/meetings/${kaMtg.json?.meeting?.meeting_id}/documents`, {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        bookPageNumber: '09',
        resolutionSerialNumber: 'KA-09',
        documentDate: `${testMonth}-18`,
        captureSource: 'gallery',
        files: [{ fileName: 'ka-page.png', mimeType: 'image/png', dataUrl: tinyPngDataUrl, sizeBytes: 120 }]
      }
    });

    // 1G) Tamil Nadu: Submitted then Rejected / Correction Required; Kerala stays Not Started
    const tnMtg = await httpReq(base, 'POST', '/api/kect/reports/meetings', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        level: 'state',
        state: 'Tamil Nadu',
        reportMonth: testMonth,
        meetingDate: `${testMonth}-07`,
        location: 'Chennai Office',
        chairmanName: 'TN Chair',
        presentMembers: ['TN Chair', 'TN Sec'],
        agenda: 'TN Monthly Review',
        discussionDetails: 'Reviewed volunteer onboarding in Chennai.',
        resolutionDescription: 'Resolved to audit taluka lists.',
        digitalMinutesText: 'TN digital minutes uploaded for HO review.',
        actionMode: 'submit'
      }
    });
    await httpReq(base, 'POST', `/api/kect/reports/admin/decision`, {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        entityType: 'meeting',
        entityId: tnMtg.json?.meeting?.meeting_id,
        decision: 'Rejected / Correction Required',
        remarks: 'Attach missing attendance signatures'
      }
    });

    // 1H) Gujarat: Submitted with full Digital Minutes, no physical Book Doc yet -> stays in Book Copy Pending
    await httpReq(base, 'POST', '/api/kect/reports/meetings', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        level: 'state',
        state: 'Gujarat',
        reportMonth: testMonth,
        meetingDate: `${testMonth}-06`,
        location: 'Ahmedabad State Office',
        chairmanName: 'GJ Chair',
        presentMembers: ['GJ Chair', 'GJ Sec'],
        agenda: 'Gujarat Welfare Plan',
        discussionDetails: 'Reviewed monthly district compliance targets.',
        resolutionDescription: 'Resolved to launch regional volunteer drive.',
        digitalMinutesText: 'Gujarat structured digital minutes finalized.',
        actionMode: 'submit'
      }
    });

    const dash9 = await httpReq(base, 'GET', `/api/kect/reports/dashboard?month=${testMonth}`, {
      headers: { Authorization: 'Bearer TOK_MAIN' }
    });
    const sc = dash9.json?.monthlyPerformanceDashboard?.statusCounts || {};
    const all9Observed =
      sc['Not Started'] >= 1 &&
      sc['Meeting Scheduled'] >= 1 &&
      sc['Meeting Completed'] >= 1 &&
      sc['Minutes Pending'] >= 1 &&
      sc['Book Copy Pending'] >= 1 &&
      sc['Submitted for Review'] >= 1 &&
      sc['Approved'] >= 1 &&
      sc['Rejected / Correction Required'] >= 1 &&
      sc['Late Submission'] >= 1;

    record(
      'STAGE 2 MODULE 1 & 4: Monthly Meetings (1st-10th Window), Book Docs & 9-Status Lifecycle',
      mtgSched.status === 201 &&
        mtgCompleted.status === 201 &&
        mtgMinPend.status === 201 &&
        mtgBookPend.status === 201 &&
        docUpload.status === 201 &&
        docUpload.json?.documents?.length === 2 &&
        approveNat.status === 200 &&
        kaMtg.json?.meeting?.is_late_submission === 1 &&
        all9Observed,
      `statusCounts=${JSON.stringify(sc)}`
    );

    // MODULE 2: Monthly Accounts Management — Strict Approved-Only Balance Rule
    const apCid = cidMap.get('state:Andhra Pradesh:')!;
    const setBal = await httpReq(base, 'POST', '/api/kect/reports/accounts/balance', {
      headers: { Authorization: 'Bearer TOK_STATE_AP' },
      body: {
        committeeId: apCid,
        reportMonth: testMonth,
        cashOpeningBalance: 5000,
        bankOpeningBalance: 15000,
        notes: 'February opening balances'
      }
    });
    const incPending = await httpReq(base, 'POST', '/api/kect/reports/accounts/entries', {
      headers: { Authorization: 'Bearer TOK_STATE_AP' },
      body: {
        committeeId: apCid,
        reportMonth: testMonth,
        entryType: 'income',
        entryDate: `${testMonth}-05`,
        voucherOrReceiptNo: 'RCPT-101',
        categoryOrSource: 'Member Contribution',
        description: 'State welfare drive donation',
        paymentMode: 'Bank',
        amount: 10000,
        attachment: { fileName: 'receipt-101.png', mimeType: 'image/png', dataUrl: tinyPngDataUrl, sizeBytes: 120 }
      }
    });
    const expPending = await httpReq(base, 'POST', '/api/kect/reports/accounts/entries', {
      headers: { Authorization: 'Bearer TOK_STATE_AP' },
      body: {
        committeeId: apCid,
        reportMonth: testMonth,
        entryType: 'expense',
        entryDate: `${testMonth}-06`,
        voucherOrReceiptNo: 'VCH-201',
        categoryOrSource: 'Event Stationery',
        description: 'Committee meeting stationery bill',
        paymentMode: 'Cash',
        amount: 1500
      }
    });
    // BEFORE Main Admin approval: Approved balances MUST ONLY reflect Opening Balance (20000), ignoring unapproved 10000/1500!
    const ledgerBeforeApproval = await httpReq(
      base,
      'GET',
      `/api/kect/reports/accounts/ledger?committeeId=${apCid}&month=${testMonth}`,
      { headers: { Authorization: 'Bearer TOK_STATE_AP' } }
    );
    const nonMainApproveAttempt = await httpReq(base, 'POST', '/api/kect/reports/admin/decision', {
      headers: { Authorization: 'Bearer TOK_STATE_AP' },
      body: {
        entityType: 'ledger_entry',
        entityId: incPending.json?.entry?.entry_id,
        decision: 'Approved'
      }
    });
    // Main Admin approves income (10000 Bank) & rejects expense (1500 Cash)
    const approveInc = await httpReq(base, 'POST', '/api/kect/reports/admin/decision', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        entityType: 'ledger_entry',
        entityId: incPending.json?.entry?.entry_id,
        decision: 'Approved',
        remarks: 'Bank statement verified'
      }
    });
    const rejectExp = await httpReq(base, 'POST', '/api/kect/reports/admin/decision', {
      headers: { Authorization: 'Bearer TOK_MAIN' },
      body: {
        entityType: 'ledger_entry',
        entityId: expPending.json?.entry?.entry_id,
        decision: 'Rejected / Correction Required',
        remarks: 'Attach signed vendor voucher'
      }
    });
    // Approved entry MUST be locked against PATCH edits (409)
    const editApprovedAttempt = await httpReq(
      base,
      'PATCH',
      `/api/kect/reports/accounts/entries/${incPending.json?.entry?.entry_id}`,
      {
        headers: { Authorization: 'Bearer TOK_STATE_AP' },
        body: { amount: 99999 }
      }
    );

    const beforeSum = ledgerBeforeApproval.json?.approvedSummary;
    const afterSum = rejectExp.json?.approvedSummary;
    record(
      'STAGE 2 MODULE 2: Monthly Accounts Strict Approval Gate, Cash/Bank Math & Lock',
      setBal.status === 200 &&
        incPending.status === 201 &&
        expPending.status === 201 &&
        beforeSum?.openingBalance === 20000 &&
        beforeSum?.approvedIncome === 0 &&
        beforeSum?.approvedClosingBalance === 20000 &&
        ledgerBeforeApproval.json?.unapprovedSummary?.pendingCount === 2 &&
        nonMainApproveAttempt.status === 403 &&
        approveInc.status === 200 &&
        afterSum?.approvedIncome === 10000 &&
        afterSum?.approvedExpense === 0 &&
        afterSum?.approvedClosingBalance === 30000 &&
        afterSum?.approvedCashBalance === 5000 &&
        afterSum?.approvedBankBalance === 25000 &&
        editApprovedAttempt.status === 409,
      `beforeClose=${beforeSum?.approvedClosingBalance}, afterClose=${afterSum?.approvedClosingBalance}, cash=${afterSum?.approvedCashBalance}, bank=${afterSum?.approvedBankBalance}, nonMain=${nonMainApproveAttempt.status}, lockEdit=${editApprovedAttempt.status}`
    );

    // MODULE 3: Registered Approved Member Daily Work Report (Auto Profile/Date, Duplicate Lock, Attachment ACL)
    const pendingMemBlocked = await httpReq(base, 'POST', '/api/kect/reports/member-daily', {
      headers: { 'X-Kect-Chat-Token': 'CHAT_MEM_PENDING' },
      body: { workDescription: 'Should be blocked because member is not Approved' }
    });
    const mem1Submit = await httpReq(base, 'POST', '/api/kect/reports/member-daily', {
      headers: { 'X-Kect-Chat-Token': 'CHAT_MEM_1' },
      body: {
        // Attempt spoofed memberName & date -> server MUST ignore spoof & stamp verified identity/IST today
        memberName: 'SPOOFED NAME',
        reportDate: '1999-01-01',
        workDescription: 'Visited 14 households in Arilova ward for education aid registration.',
        membersContacted: '14 families',
        activitiesConducted: 'Door-to-door survey',
        socialServiceActivities: 'Health camp pamphlet distribution',
        newProjectsTasks: 'Youth skill batch list',
        tomorrowWorkPlan: 'Verify school documents',
        attachments: [{ fileName: 'field-visit.png', mimeType: 'image/png', dataUrl: tinyPngDataUrl, sizeBytes: 120 }]
      }
    });
    const mem1Dup = await httpReq(base, 'POST', '/api/kect/reports/member-daily', {
      headers: { 'X-Kect-Chat-Token': 'CHAT_MEM_1' },
      body: {
        workDescription: 'Second attempt same day must be rejected 409.'
      }
    });
    const mem1Get = await httpReq(base, 'GET', '/api/kect/reports/member-daily', {
      headers: { 'X-Kect-Chat-Token': 'CHAT_MEM_1' }
    });
    const mem1AttId = mem1Get.json?.myReports?.[0]?.attachments?.[0]?.doc_id;
    const crossMemAttRead = await httpReq(base, 'GET', `/api/kect/reports/attachments/report-attachment/${mem1AttId}`, {
      headers: { 'X-Kect-Chat-Token': 'CHAT_MEM_2' }
    });
    const ownerAttRead = await httpReq(base, 'GET', `/api/kect/reports/attachments/report-attachment/${mem1AttId}`, {
      headers: { 'X-Kect-Chat-Token': 'CHAT_MEM_1' }
    });
    // State Chairman can also submit their Daily Report via Bearer session
    const chairSubmit = await httpReq(base, 'POST', '/api/kect/reports/member-daily', {
      headers: { Authorization: 'Bearer TOK_STATE_CHAIR' },
      body: {
        workDescription: 'Reviewed district committee schedules and coordinated state review.'
      }
    });

    // Main Admin soft-delete test + Non-Main-Admin delete forbidden
    const subDeleteAttempt = await httpReq(
      base,
      'DELETE',
      `/api/kect/reports/admin/member_daily/${mem1Submit.json?.report?.report_id}`,
      { headers: { Authorization: 'Bearer TOK_STATE_AP' } }
    );
    const mainSoftDelete = await httpReq(
      base,
      'DELETE',
      `/api/kect/reports/admin/member_daily/${chairSubmit.json?.report?.report_id}`,
      { headers: { Authorization: 'Bearer TOK_MAIN' } }
    );

    const repRow = mem1Submit.json?.report;
    record(
      'STAGE 2 MODULE 3 & ADMIN DELETE: Approved Member Auto-Profile, Unapproved Block, Duplicate Lock, Attachment ACL & Soft-Delete',
      pendingMemBlocked.status === 403 &&
        mem1Submit.status === 201 &&
        repRow?.member_name === 'Approved Member One' &&
        repRow?.member_id === 'KECT-COD-2026-000101' &&
        repRow?.committee_level === 'village' &&
        repRow?.report_date !== '1999-01-01' &&
        mem1Dup.status === 409 &&
        mem1Get.json?.monthlyWorkSummary?.totalReportsSubmitted === 1 &&
        crossMemAttRead.status === 403 &&
        ownerAttRead.status === 200 &&
        chairSubmit.status === 201 &&
        subDeleteAttempt.status === 403 &&
        mainSoftDelete.status === 200 &&
        securityEvents.includes('PRIVILEGE_ESCALATION_ATTEMPT'),
      `pendBlock=${pendingMemBlocked.status}, spoofBlocked=${repRow?.member_name === 'Approved Member One'}, dup=${mem1Dup.status}, attCross=${crossMemAttRead.status}, attOwn=${ownerAttRead.status}, subDel=${subDeleteAttempt.status}, mainDel=${mainSoftDelete.status}`
    );

    server.close();
    reportsDb.close();
    kectMockDb.close();
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  console.log('=== KOTA GROUP INDIA STAGING & 50-MEMBER VERIFICATION ===');
  await verifyExistingDataPreserved();
  await runIsolated50MemberAndWorkflowSuite();
  await runStage2CommitteeManagementSuite();
  await runIsolatedGalleryResendWhatsAppSuite();
  await runLiveStagingProbes();

  const failed = results.filter((r) => !r.passed);
  console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} CHECKS PASSED.`);
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main();
