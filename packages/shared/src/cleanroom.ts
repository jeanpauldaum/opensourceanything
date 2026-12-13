/**
 * Strict clean-room source allowlist and vendor-blind sanitization engine.
 * Enforces the Two-Room firewall so Room B primitives contain zero trademarks,
 * proprietary schema tokens, or ToS-gated SaaS documentation URLs.
 */

export const ALLOWLISTED_RESEARCH_DOMAINS = [
  'sec.gov',
  'data.sec.gov',
  'efts.sec.gov',
  'uspto.gov',
  'developer.uspto.gov',
  'patents.google.com',
  'bls.gov',
  'census.gov',
  'irs.gov',
  'epa.gov',
  'osha.gov',
  'fda.gov',
  'usda.gov',
  'rfc-editor.org',
  'iso.org',
  'w3.org',
  'ros.org',
  'docs.ros.org',
  'spdx.org',
  'opensource.org'
] as const;

export const DEFAULT_FORBIDDEN_BRAND_TOKENS = [
  'salesforce',
  'force.com',
  'opportunity__c',
  'account__c',
  'apexclass',
  'trailhead',
  'workday',
  'john deere',
  'deere & company',
  'commandcenter',
  'exactemerg',
  'see & spray',
  'sysco',
  'moody\'s',
  'moodys',
  'adp workforce',
  'automatic data processing',
  'turbotax',
  'quickbooks',
  'bloomberg terminal',
  'servicenow',
  'palantir'
];

export interface CleanRoomValidationResult {
  valid: boolean;
  violations: string[];
}

export function isAllowlistedResearchUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return ALLOWLISTED_RESEARCH_DOMAINS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`)
    );
  } catch {
    return false;
  }
}

const URL_REGEX = /https?:\/\/[^\s)"'<>]+/gi;

export function validateCleanRoomCitations(urls: string[]): CleanRoomValidationResult {
  const violations: string[] = [];
  if (urls.length === 0) {
    violations.push('At least one allowlisted public government or open-standard citation URL is required.');
  }
  for (const url of urls) {
    if (!isAllowlistedResearchUrl(url)) {
      violations.push(`Disallowed non-public/ToS-risk citation origin: ${url}`);
    }
  }
  return {
    valid: violations.length === 0,
    violations
  };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function validateVendorBlindArtifact(
  text: string,
  extraForbiddenTokens: string[] = []
): CleanRoomValidationResult {
  const violations: string[] = [];

  const allForbidden = [...DEFAULT_FORBIDDEN_BRAND_TOKENS, ...extraForbiddenTokens.map((t) => t.toLowerCase().trim())];
  for (const token of allForbidden) {
    if (!token || token.length < 2) continue;
    const wordBoundaryRegex = new RegExp(`(?<![a-z0-9_])${escapeRegExp(token)}(?![a-z0-9_])`, 'i');
    if (wordBoundaryRegex.test(text)) {
      violations.push(`Brand or proprietary schema token detected in Room B artifact: "${token}"`);
    }
  }

  // Ensure any embedded URLs inside vendor-blind specs/code are strictly allowlisted standards/gov origins
  const embeddedUrls = text.match(URL_REGEX) ?? [];
  for (const url of embeddedUrls) {
    const cleaned = url.replace(/[.,;]+$/, '');
    if (!isAllowlistedResearchUrl(cleaned)) {
      violations.push(`Embedded URL outside clean-room allowlist: ${cleaned}`);
    }
  }

  return {
    valid: violations.length === 0,
    violations
  };
}

export function isPatentExpired(expirationDateIso: string, referenceDate = new Date()): boolean {
  const expiry = new Date(expirationDateIso);
  if (Number.isNaN(expiry.getTime())) return false;
  return expiry.getTime() < referenceDate.getTime();
}
