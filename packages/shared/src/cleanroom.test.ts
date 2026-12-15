import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isAllowlistedResearchUrl,
  isAllowlistedQuestReferenceUrl,
  validateCleanRoomCitations,
  validateVendorBlindArtifact,
  validateQuestSubmissionInput,
  isPatentExpired
} from './cleanroom.js';
import {
  computeCompanyPieces,
  computeTrueUnlockScore,
  sortEntriesByUnlockScore
} from './stickiness.js';
import {
  generateEd25519Identity,
  signComputeSubmission,
  verifySignedSubmission
} from './crypto-node.js';
import type { ComputeSubmissionPayload, SP500IndexEntry } from './types.js';

test('clean-room URL allowlist permits SEC EDGAR, USPTO, IRS, ROS2 and blocks SaaS domains', () => {
  assert.equal(isAllowlistedResearchUrl('https://www.sec.gov/Archives/edgar/data/1108524/000110852425000012/crm-20250131.htm'), true);
  assert.equal(isAllowlistedResearchUrl('https://patents.google.com/patent/US6128574A/en'), true);
  assert.equal(isAllowlistedResearchUrl('https://docs.ros.org/en/jazzy/index.html'), true);
  assert.equal(isAllowlistedResearchUrl('https://developer.salesforce.com/docs/atlas.en-us.api.meta'), false);
  assert.equal(isAllowlistedResearchUrl('http://www.sec.gov/insecure'), false);
});

test('quest reference URL allowlist permits GitHub/GitLab/Codeberg open forges while blocking corporate logins', () => {
  assert.equal(isAllowlistedQuestReferenceUrl('https://github.com/postgres/postgres'), true);
  assert.equal(isAllowlistedQuestReferenceUrl('https://gitlab.com/freecad/FreeCAD'), true);
  assert.equal(isAllowlistedQuestReferenceUrl('https://codeberg.org/open/module'), true);
  assert.equal(isAllowlistedQuestReferenceUrl('https://login.workday.com/tenant/sso'), false);
  assert.equal(isAllowlistedQuestReferenceUrl('https://app.hubspot.com/contacts'), false);
});

test('vendor-blind sanitizer catches brand names, proprietary tokens, and non-allowlisted links', () => {
  const dirty = 'Replicate Salesforce Opportunity__c schema from https://help.salesforce.com/s/articleView';
  const res = validateVendorBlindArtifact(dirty, ['CRM']);
  assert.equal(res.valid, false);
  assert.ok(res.violations.length >= 3);

  const clean = 'Multi-tenant B2B revenue pipeline state machine compliant with https://www.rfc-editor.org/rfc/rfc9110 and https://www.irs.gov/pub/irs-pdf/p15t.pdf';
  const cleanRes = validateVendorBlindArtifact(clean);
  assert.equal(cleanRes.valid, true);
});

test('word-boundary sanitizer avoids false positives on English substrings like specification vs CAT or platform vs F', () => {
  const prose = 'Deterministic specification and platform state machine for hydraulic valve PWM timing.';
  const catCheck = validateVendorBlindArtifact(prose, ['CAT', 'F', 'V']);
  assert.equal(catCheck.valid, true);

  const explicitSingleTicker = 'Clones $V card rail rules directly.';
  const dirtySingle = validateVendorBlindArtifact(explicitSingleTicker, ['V']);
  assert.equal(dirtySingle.valid, false);
});

test('unified quest submission validator rejects non-allowlisted SaaS domains and ticker leaks, accepts clean GitHub & USPTO refs', () => {
  const badDomain = validateQuestSubmissionInput({
    referenceUri: 'https://login.workday.com/export.csv',
    brandFreeSummary: 'Exports employee ledger tables',
    targetTicker: 'WDAY',
    targetLegalName: 'Workday, Inc.'
  });
  assert.equal(badDomain.ok, false);
  assert.match(badDomain.reason, /Blocked non-allowlisted domain/i);

  const leakedTicker = validateQuestSubmissionInput({
    referenceUri: 'https://github.com/postgres/postgres',
    brandFreeSummary: 'Replaces INTU tax tables with integer cents parser',
    targetTicker: 'INTU',
    targetLegalName: 'Intuit Inc.'
  });
  assert.equal(leakedTicker.ok, false);
  assert.match(leakedTicker.reason, /intu/i);

  const cleanPatent = validateQuestSubmissionInput({
    referenceUri: 'US6128574A (expired 2017-11-18)',
    brandFreeSummary: 'Pure-pursuit RTK-GNSS steering loop over ISO 11783 CAN frames',
    targetTicker: 'DE',
    targetLegalName: 'Deere & Company'
  });
  assert.equal(cleanPatent.ok, true);
});

test('True Unlock Score discounts high-code IP traps (Spotify, Disney) below low-stickiness Paper Moats (Intuit, Paychex)', () => {
  const intuitScore = computeTrueUnlockScore(66, 28, 12);
  const paychexScore = computeTrueUnlockScore(62, 30, 13);
  const spotifyScore = computeTrueUnlockScore(65, 29, 89);
  const disneyScore = computeTrueUnlockScore(44, 22, 88);

  assert.ok(intuitScore >= 80, `Expected Intuit >= 80, got ${intuitScore}`);
  assert.ok(paychexScore >= 78, `Expected Paychex >= 78, got ${paychexScore}`);
  assert.ok(spotifyScore <= 25, `Expected Spotify <= 25, got ${spotifyScore}`);
  assert.ok(disneyScore <= 18, `Expected Disney <= 18, got ${disneyScore}`);
});

test('computeCompanyPieces increases open percentage and unlock score monotonically when quest bonus is applied', () => {
  const baseEntry = {
    moatSplit: { alreadyOpenPct: 62, cleanRoomGapPct: 29, hardAtomsAndPatentsPct: 9 },
    lastMileStickiness: {
      barrierType: 'WORKFLOW_SWITCHING_FRICTION' as const,
      stickinessScore: 19,
      barrierHeadline: 'Custom CRM fields',
      erosionMechanism: 'Open Postgres importer',
      erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT' as const,
      trueUnlockScore: 75
    }
  };
  const before = computeCompanyPieces(baseEntry, 0);
  const after = computeCompanyPieces(baseEntry, 8);

  assert.equal(before.alreadyOpenPct, 62);
  assert.equal(after.alreadyOpenPct, 70);
  assert.ok(after.trueUnlockScore > before.trueUnlockScore);
  assert.equal(after.alreadyOpenPct + after.softwareToBuildPct + after.physicalAndPatentsPct, 100);
  assert.equal(before.isPaperMoat, true);
  assert.equal(before.isIpTrap, false);
});

test('computeCompanyPieces flags high-code high-stickiness companies as IP traps', () => {
  const spotEntry = {
    moatSplit: { alreadyOpenPct: 65, cleanRoomGapPct: 29, hardAtomsAndPatentsPct: 6 },
    lastMileStickiness: {
      barrierType: 'EXCLUSIVE_LICENSES_CATALOG' as const,
      stickinessScore: 89,
      barrierHeadline: 'Major-label music contracts',
      erosionMechanism: 'Direct artist split rails',
      erosionHorizon: '3_7_YR_BETTER_EXPERIENCE' as const,
      trueUnlockScore: 21
    }
  };
  const p = computeCompanyPieces(spotEntry, 0);
  assert.equal(p.isIpTrap, true);
  assert.equal(p.isPaperMoat, false);
});

test('sortEntriesByUnlockScore ranks low-stickiness paper moats ahead of higher raw-code IP traps', () => {
  const mockEntries = [
    {
      ticker: 'SPOT',
      legalName: 'Spotify Technology S.A.',
      cik: '0001639920',
      sector: 'Communication Services',
      subIndustry: 'Movies & Entertainment',
      globePillarId: 'media-creative-tools',
      marketCapBillions: 118,
      annualRevenueBillions: 16.9,
      operatingMarginPct: 22.7,
      estimatedAnnualRentBillions: 2.5,
      moatSplit: { alreadyOpenPct: 65, cleanRoomGapPct: 29, hardAtomsAndPatentsPct: 6 },
      lastMileStickiness: {
        barrierType: 'EXCLUSIVE_LICENSES_CATALOG',
        stickinessScore: 89,
        barrierHeadline: 'Major-label music deals',
        erosionMechanism: 'Direct artist rails',
        erosionHorizon: '3_7_YR_BETTER_EXPERIENCE',
        trueUnlockScore: 21
      },
      homeGpuHoursToReplicate: 3000,
      electricityCostUsd: 168,
      isPhysicalHeavy: false,
      flagship: false,
      verificationTier: 'QUEUED',
      summaryThesis: 'Music streaming'
    },
    {
      ticker: 'ADP',
      legalName: 'Automatic Data Processing, Inc.',
      cik: '0000008670',
      sector: 'Industrials',
      subIndustry: 'Human Resource & Employment Services',
      globePillarId: 'payroll-tax-rails',
      marketCapBillions: 125,
      annualRevenueBillions: 19.2,
      operatingMarginPct: 25.8,
      estimatedAnnualRentBillions: 4.1,
      moatSplit: { alreadyOpenPct: 54, cleanRoomGapPct: 34, hardAtomsAndPatentsPct: 12 },
      lastMileStickiness: {
        barrierType: 'WORKFLOW_SWITCHING_FRICTION',
        stickinessScore: 15,
        barrierHeadline: 'Payroll switching inertia',
        erosionMechanism: 'Public IRS Pub 15-T',
        erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
        trueUnlockScore: 75
      },
      homeGpuHoursToReplicate: 3150,
      electricityCostUsd: 176,
      isPhysicalHeavy: false,
      flagship: true,
      verificationTier: 'QUORUM_VERIFIED',
      summaryThesis: 'Payroll'
    }
  ] as SP500IndexEntry[];

  const ranked = sortEntriesByUnlockScore(mockEntries);
  assert.equal(ranked[0].ticker, 'ADP');
  assert.equal(ranked[1].ticker, 'SPOT');
});

test('patent expiration check distinguishes public-domain expired patents from active locks', () => {
  assert.equal(isPatentExpired('2019-05-14', new Date('2026-12-13')), true);
  assert.equal(isPatentExpired('2031-08-01', new Date('2026-12-13')), false);
});

test('Ed25519 signing and verification validates authentic DCO compute submissions and rejects tampering', () => {
  const id = generateEd25519Identity();
  const payload: ComputeSubmissionPayload = {
    taskId: 'task-payroll-15t',
    nodeId: id.nodeId,
    contributorHandle: '@sovereign-gpu',
    publicKeyPem: id.publicKeyPem,
    computeClass: 'LOCAL_OPEN_WEIGHT',
    modelName: 'qwen2.5-coder:32b-q4_K_M',
    tokensProcessed: 18420,
    gpuSeconds: 312,
    dcoAccepted: true,
    citations: [
      {
        sourceType: 'GOV_STANDARD',
        title: 'IRS Publication 15-T Federal Income Tax Withholding Methods',
        url: 'https://www.irs.gov/pub/irs-pdf/p15t.pdf'
      }
    ],
    artifactSummary: 'Implemented clean-room federal tax bracket withholding pure function + test vectors.',
    vendorBlindSpec: 'Pure withholding engine using published IRS percentage method tables.',
    deterministicTestsPassed: true,
    timestamp: new Date().toISOString()
  };

  const citationCheck = validateCleanRoomCitations(payload.citations.map((c) => c.url));
  assert.equal(citationCheck.valid, true);

  const signed = signComputeSubmission(payload, id.privateKeyPem);
  assert.deepEqual(verifySignedSubmission(signed), { valid: true });

  signed.payload.tokensProcessed = 9999999;
  const tampered = verifySignedSubmission(signed);
  assert.equal(tampered.valid, false);
});
