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

const RESEARCH_DOMAIN_SET = new Set<string>(ALLOWLISTED_RESEARCH_DOMAINS);
const QUEST_DOMAIN_SET = new Set<string>([
  ...ALLOWLISTED_RESEARCH_DOMAINS,
  ...ALLOWLISTED_OPEN_FORGE_DOMAINS
]);

function extractHttpsHost(rawUrl: string): string | null {
  if (rawUrl.length < 10 || rawUrl.slice(0, 8).toLowerCase() !== 'https://') {
    return null;
  }
  const rest = rawUrl.slice(8);
  let end = rest.length;
  for (let i = 0; i < rest.length; i++) {
    const code = rest.charCodeAt(i);
    if (code === 47 || code === 63 || code === 35 || code === 58) {
      if (code === 58) {
        try {
          const parsed = new URL(rawUrl);
          return parsed.protocol === 'https:' ? parsed.hostname.toLowerCase() : null;
        } catch {
          return null;
        }
      }
      end = i;
      break;
    }
    if (code === 64 || code <= 32) {
      try {
        const parsed = new URL(rawUrl);
        return parsed.protocol === 'https:' ? parsed.hostname.toLowerCase() : null;
      } catch {
        return null;
      }
    }
  }
  if (end === 0) return null;
  return rest.slice(0, end).toLowerCase();
}

function hostInDomainSet(rawUrl: string, domainSet: ReadonlySet<string>): boolean {
  const host = extractHttpsHost(rawUrl);
  if (!host) return false;
  if (domainSet.has(host)) return true;
  let dot = host.indexOf('.');
  while (dot !== -1) {
    const parent = host.slice(dot + 1);
    if (domainSet.has(parent)) return true;
    dot = host.indexOf('.', dot + 1);
  }
  return false;
}

export function isAllowlistedResearchUrl(rawUrl: string): boolean {
  return hostInDomainSet(rawUrl, RESEARCH_DOMAIN_SET);
}

export function isAllowlistedQuestReferenceUrl(rawUrl: string): boolean {
  return hostInDomainSet(rawUrl, QUEST_DOMAIN_SET);
}

const URL_REGEX = /https?:\/\/[^\s)"'<>]+/gi;

export function validateCleanRoomCitations(urls: string[]): CleanRoomValidationResult {
  const violations: string[] = [];
  if (urls.length === 0) {
    violations.push('At least one allowlisted public government or open-standard citation URL is required.');
  }
  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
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

const DEFAULT_BRAND_PATTERN = [...DEFAULT_FORBIDDEN_BRAND_TOKENS]
  .sort((a, b) => b.length - a.length)
  .map(escapeRegExp)
  .join('|');

const DEFAULT_BRAND_REGEX = new RegExp(
  `(?<![a-z0-9_])(?:${DEFAULT_BRAND_PATTERN})(?![a-z0-9_])`,
  'gi'
);

const EXTRA_TOKEN_REGEX_CACHE = new Map<string, RegExp>();
const SINGLE_TICKER_REGEX_CACHE = new Map<string, RegExp>();

function getExtraTokenRegex(lowerToken: string): RegExp {
  let cached = EXTRA_TOKEN_REGEX_CACHE.get(lowerToken);
  if (!cached) {
    if (EXTRA_TOKEN_REGEX_CACHE.size >= 1024) {
      EXTRA_TOKEN_REGEX_CACHE.clear();
    }
    cached = new RegExp(`(?<![a-z0-9_])${escapeRegExp(lowerToken)}(?![a-z0-9_])`, 'i');
    EXTRA_TOKEN_REGEX_CACHE.set(lowerToken, cached);
  }
  return cached;
}

function getSingleTickerRegex(upperChar: string): RegExp {
  let cached = SINGLE_TICKER_REGEX_CACHE.get(upperChar);
  if (!cached) {
    cached = new RegExp(
      `(?:\\$${upperChar}(?![A-Za-z0-9_])|(?<![A-Za-z0-9_])ticker\\s+${upperChar}(?![A-Za-z0-9_]))`
    );
    SINGLE_TICKER_REGEX_CACHE.set(upperChar, cached);
  }
  return cached;
}

export function validateVendorBlindArtifact(
  text: string,
  extraForbiddenTokens: string[] = [],
  allowOpenForges = false
): CleanRoomValidationResult {
  const violations: string[] = [];
  let seenTokens: Set<string> | null = null;

  DEFAULT_BRAND_REGEX.lastIndex = 0;
  let match = DEFAULT_BRAND_REGEX.exec(text);
  while (match !== null) {
    const matchedLower = match[0].toLowerCase();
    if (!seenTokens) seenTokens = new Set<string>();
    if (!seenTokens.has(matchedLower)) {
      seenTokens.add(matchedLower);
      violations.push(
        `Brand or proprietary schema token detected in clean-room artifact: "${matchedLower}"`
      );
    }
    match = DEFAULT_BRAND_REGEX.exec(text);
  }

  for (let i = 0; i < extraForbiddenTokens.length; i++) {
    const trimmed = extraForbiddenTokens[i].trim();
    if (trimmed.length >= 2) {
      const lower = trimmed.toLowerCase();
      if (seenTokens?.has(lower)) continue;
      if (getExtraTokenRegex(lower).test(text)) {
        if (!seenTokens) seenTokens = new Set<string>();
        seenTokens.add(lower);
        violations.push(
          `Brand or proprietary schema token detected in clean-room artifact: "${lower}"`
        );
      }
    } else if (trimmed.length === 1) {
      const code = trimmed.charCodeAt(0);
      if (code >= 65 && code <= 90 && getSingleTickerRegex(trimmed).test(text)) {
        violations.push(
          `Single-letter stock ticker detected in clean-room artifact: "${trimmed}"`
        );
      }
    }
  }

  if (text.includes('http://') || text.includes('https://') || text.includes('HTTP')) {
    URL_REGEX.lastIndex = 0;
    let urlMatch = URL_REGEX.exec(text);
    while (urlMatch !== null) {
      const cleaned = urlMatch[0].replace(/[.,;]+$/, '');
      const allowed = allowOpenForges
        ? isAllowlistedQuestReferenceUrl(cleaned)
        : isAllowlistedResearchUrl(cleaned);
      if (!allowed) {
        violations.push(`Embedded URL outside clean-room allowlist: ${cleaned}`);
      }
      urlMatch = URL_REGEX.exec(text);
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

const LEGAL_SUFFIX_REGEX =
  /,?\s*(?:Inc\.?|Corp\.?|Corporation|Company|plc|S\.A\.|N\.V\.|Holdings|Group)\.?$/i;
const LEGAL_CORE_CACHE = new Map<string, string>();

function getLegalCore(legalName: string): string {
  let cached = LEGAL_CORE_CACHE.get(legalName);
  if (cached === undefined) {
    if (LEGAL_CORE_CACHE.size >= 1024) LEGAL_CORE_CACHE.clear();
    cached = legalName.replace(LEGAL_SUFFIX_REGEX, '').trim();
    LEGAL_CORE_CACHE.set(legalName, cached);
  }
  return cached;
}

export function validateQuestSubmissionInput(
  input: QuestDraftValidationInput
): QuestDraftValidationOutcome {
  const ref = input.referenceUri.trim();
  const summary = input.brandFreeSummary.trim();
  const totalLen = ref.length + (ref.length > 0 && summary.length > 0 ? 1 : 0) + summary.length;

  if (totalLen < 12) {
    return {
      ok: false,
      reason:
        'Add a public repo URL, expired USPTO patent number, or parts specification (at least 12 characters).',
      violations: ['Input shorter than 12 characters']
    };
  }

  if (
    (ref.startsWith('http://') ||
      ref.startsWith('https://') ||
      /^https?:\/\//i.test(ref)) &&
    !isAllowlistedQuestReferenceUrl(ref)
  ) {
    return {
      ok: false,
      reason: `Blocked non-allowlisted domain in "${ref}". Use public GitHub/GitLab/Codeberg, SEC, IRS, ISO, ROS2, or USPTO/Google Patents URLs only.`,
      violations: [`Disallowed reference URL: ${ref}`]
    };
  }

  const legalCore = input.targetLegalName ? getLegalCore(input.targetLegalName) : '';
  const extraTokens =
    legalCore.length >= 3 ? [input.targetTicker, legalCore] : [input.targetTicker];

  if (ref.length > 0) {
    const refScan = validateVendorBlindArtifact(ref, extraTokens, true);
    if (!refScan.valid) {
      return {
        ok: false,
        reason: refScan.violations[0],
        violations: refScan.violations
      };
    }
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
