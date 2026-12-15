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

export const ALLOWLISTED_OPEN_FORGE_DOMAINS = [
  'github.com',
  'raw.githubusercontent.com',
  'gitlab.com',
  'codeberg.org',
  'apache.org',
  'gnu.org',
  'kernel.org',
  'freedesktop.org'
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
  "moody's",
  'moodys',
  'adp workforce',
  'automatic data processing',
  'intuit',
  'turbotax',
  'quickbooks',
  'paychex',
  'tyler technologies',
  'godaddy',
  'hubspot',
  'gartner',
  'spotify',
  'walt disney',
  'disney+',
  'netflix',
  'bloomberg terminal',
  'servicenow',
  'palantir'
];

export interface CleanRoomValidationResult {
  valid: boolean;
  violations: string[];
}

function matchesDomainList(rawUrl: string, allowedList: readonly string[]): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return allowedList.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

export function isAllowlistedResearchUrl(rawUrl: string): boolean {
  return matchesDomainList(rawUrl, ALLOWLISTED_RESEARCH_DOMAINS);
}

export function isAllowlistedQuestReferenceUrl(rawUrl: string): boolean {
  return (
    matchesDomainList(rawUrl, ALLOWLISTED_RESEARCH_DOMAINS) ||
    matchesDomainList(rawUrl, ALLOWLISTED_OPEN_FORGE_DOMAINS)
  );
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
  extraForbiddenTokens: string[] = [],
  allowOpenForges = false
): CleanRoomValidationResult {
  const violations: string[] = [];

  const normalizedExtras = extraForbiddenTokens
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const allForbidden = [
    ...DEFAULT_FORBIDDEN_BRAND_TOKENS,
    ...normalizedExtras.map((t) => t.toLowerCase())
  ];

  for (const token of allForbidden) {
    if (!token || token.length < 2) continue;
    const wordBoundaryRegex = new RegExp(`(?<![a-z0-9_])${escapeRegExp(token)}(?![a-z0-9_])`, 'i');
    if (wordBoundaryRegex.test(text)) {
      violations.push(`Brand or proprietary schema token detected in clean-room artifact: "${token}"`);
    }
  }

  for (const rawExtra of extraForbiddenTokens) {
    const trimmed = rawExtra.trim();
    if (trimmed.length === 1 && /^[A-Z]$/.test(trimmed)) {
      const singleTickerRegex = new RegExp(`(?:\\$${trimmed}(?![A-Za-z0-9_])|(?<![A-Za-z0-9_])ticker\\s+${trimmed}(?![A-Za-z0-9_]))`);
      if (singleTickerRegex.test(text)) {
        violations.push(`Single-letter stock ticker detected in clean-room artifact: "${trimmed}"`);
      }
    }
  }

  const embeddedUrls = text.match(URL_REGEX) ?? [];
  for (const url of embeddedUrls) {
    const cleaned = url.replace(/[.,;]+$/, '');
    const allowed = allowOpenForges
      ? isAllowlistedQuestReferenceUrl(cleaned)
      : isAllowlistedResearchUrl(cleaned);
    if (!allowed) {
      violations.push(`Embedded URL outside clean-room allowlist: ${cleaned}`);
    }
  }

  return {
    valid: violations.length === 0,
    violations
  };
}

export interface QuestDraftValidationInput {
  referenceUri: string;
  brandFreeSummary: string;
  targetTicker: string;
  targetLegalName?: string;
}

export interface QuestDraftValidationOutcome {
  ok: boolean;
  reason: string;
  violations: string[];
}

export function validateQuestSubmissionInput(
  input: QuestDraftValidationInput
): QuestDraftValidationOutcome {
  const ref = input.referenceUri.trim();
  const summary = input.brandFreeSummary.trim();
  const combined = `${ref} ${summary}`.trim();

  if (combined.length < 12) {
    return {
      ok: false,
      reason: 'Add a public repo URL, expired USPTO patent number, or parts specification (at least 12 characters).',
      violations: ['Input shorter than 12 characters']
    };
  }

  if (/^https?:\/\//i.test(ref) && !isAllowlistedQuestReferenceUrl(ref)) {
    return {
      ok: false,
      reason: `Blocked non-allowlisted domain in "${ref}". Use public GitHub/GitLab/Codeberg, SEC, IRS, ISO, ROS2, or USPTO/Google Patents URLs only.`,
      violations: [`Disallowed reference URL: ${ref}`]
    };
  }

  const legalCore = input.targetLegalName
    ? input.targetLegalName
        .replace(/,?\s*(Inc\.?|Corp\.?|Corporation|Company|plc|S\.A\.|N\.V\.|Holdings|Group)\.?$/gi, '')
        .trim()
    : '';

  const extraTokens = [
    input.targetTicker,
    ...(legalCore.length >= 3 ? [legalCore] : [])
  ];

  const refScan = validateVendorBlindArtifact(ref, extraTokens, true);
  if (!refScan.valid) {
    return {
      ok: false,
      reason: refScan.violations[0],
      violations: refScan.violations
    };
  }

  if (summary.length > 0) {
    const summaryScan = validateVendorBlindArtifact(summary, extraTokens, true);
    if (!summaryScan.valid) {
      return {
        ok: false,
        reason: summaryScan.violations[0],
        violations: summaryScan.violations
      };
    }
  }

  return {
    ok: true,
    reason: 'Clean-room check passed: brand-free and allowlisted public reference.',
    violations: []
  };
}

export function isPatentExpired(expirationDateIso: string, referenceDate = new Date()): boolean {
  const expiry = new Date(expirationDateIso);
  if (Number.isNaN(expiry.getTime())) return false;
  return expiry.getTime() < referenceDate.getTime();
}
