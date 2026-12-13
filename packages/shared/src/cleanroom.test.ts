import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isAllowlistedResearchUrl,
  validateCleanRoomCitations,
  validateVendorBlindArtifact,
  isPatentExpired
} from './cleanroom.js';
import {
  generateEd25519Identity,
  signComputeSubmission,
  verifySignedSubmission
} from './crypto-node.js';
import type { ComputeSubmissionPayload } from './types.js';

test('clean-room URL allowlist permits SEC EDGAR, USPTO, IRS, ROS2 and blocks SaaS domains', () => {
  assert.equal(isAllowlistedResearchUrl('https://www.sec.gov/Archives/edgar/data/1108524/000110852425000012/crm-20250131.htm'), true);
  assert.equal(isAllowlistedResearchUrl('https://patents.google.com/patent/US6128574A/en'), true);
  assert.equal(isAllowlistedResearchUrl('https://docs.ros.org/en/jazzy/index.html'), true);
  assert.equal(isAllowlistedResearchUrl('https://developer.salesforce.com/docs/atlas.en-us.api.meta'), false);
  assert.equal(isAllowlistedResearchUrl('http://www.sec.gov/insecure'), false);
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

  // Tamper with tokensProcessed
  signed.payload.tokensProcessed = 9999999;
  const tampered = verifySignedSubmission(signed);
  assert.equal(tampered.valid, false);
});
