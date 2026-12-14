import type { CompanyTearDown, SP500IndexEntry } from '@osa/shared';

export type QuestTrack = 'FREE_TOOL' | 'CODE_MODULE' | 'EXPIRED_PATENT' | 'LOCAL_GEAR';

export interface QuestTrackMeta {
  id: QuestTrack;
  label: string;
  shortBadge: string;
  whoCanDoIt: string;
  typicalTime: string;
}

export const QUEST_TRACKS: Record<QuestTrack, QuestTrackMeta> = {
  FREE_TOOL: {
    id: 'FREE_TOOL',
    label: 'Link a free tool (no coding)',
    shortBadge: 'Match free tool',
    whoCanDoIt: 'Anyone who knows open-source apps in their field',
    typicalTime: '10 mins'
  },
  CODE_MODULE: {
    id: 'CODE_MODULE',
    label: 'Build a code module (+AI prompt)',
    shortBadge: 'Build code module',
    whoCanDoIt: 'Developers or anyone with an AI coding agent',
    typicalTime: '35 mins'
  },
  EXPIRED_PATENT: {
    id: 'EXPIRED_PATENT',
    label: 'Unlock an expired patent',
    shortBadge: 'Expired patent hunt',
    whoCanDoIt: 'Engineers, mechanics, students on Google Patents',
    typicalTime: '15 mins'
  },
  LOCAL_GEAR: {
    id: 'LOCAL_GEAR',
    label: 'Price local shop gear',
    shortBadge: 'Price local gear',
    whoCanDoIt: 'Shop owners, farmers, clinic admins, warehouse crews',
    typicalTime: '20 mins'
  }
};

export interface CompanyPieceProgress {
  alreadyOpenPct: number;
  softwareToBuildPct: number;
  physicalAndPatentsPct: number;
  unlockedPieces: number;
  softwarePiecesLeft: number;
  hardwarePiecesLeft: number;
  totalPiecesLeft: number;
  totalPieces: number;
  tierLabel: string;
  isNear100: boolean;
}

export interface ConcreteQuest {
  id: string;
  ticker: string;
  companyName: string;
  track: QuestTrack;
  boostPct: number;
  title: string;
  deliverable: string;
  acceptanceCheck: string;
  agentPrompt: string;
}

export function computeCompanyPieces(
  entry: Pick<SP500IndexEntry, 'moatSplit'>,
  bonusPct = 0
): CompanyPieceProgress {
  const rawAlready = Math.min(100, entry.moatSplit.alreadyOpenPct + bonusPct);
  const remaining = Math.max(0, 100 - rawAlready);
  const origRemaining = Math.max(1, entry.moatSplit.cleanRoomGapPct + entry.moatSplit.hardAtomsAndPatentsPct);
  const softwareShare = entry.moatSplit.cleanRoomGapPct / origRemaining;

  const softwareToBuildPct = Math.round(remaining * softwareShare);
  const physicalAndPatentsPct = Math.max(0, remaining - softwareToBuildPct);

  const unlockedPieces = Math.max(1, Math.round(rawAlready / 7));
  const softwarePiecesLeft = softwareToBuildPct > 0 ? Math.max(1, Math.round(softwareToBuildPct / 7)) : 0;
  const hardwarePiecesLeft =
    physicalAndPatentsPct > 0 ? Math.max(1, Math.round(physicalAndPatentsPct / 9)) : 0;
  const totalPiecesLeft = remaining === 0 ? 0 : Math.max(1, softwarePiecesLeft + hardwarePiecesLeft);
  const totalPieces = unlockedPieces + totalPiecesLeft;

  const tierLabel =
    rawAlready >= 100
      ? '100% Unlocked'
      : rawAlready >= 64
        ? 'Final stretch'
        : rawAlready >= 50
          ? 'Over halfway open'
          : rawAlready >= 35
            ? 'Climbing'
            : 'Heavy hardware';

  return {
    alreadyOpenPct: rawAlready,
    softwareToBuildPct,
    physicalAndPatentsPct,
    unlockedPieces,
    softwarePiecesLeft,
    hardwarePiecesLeft,
    totalPiecesLeft,
    totalPieces,
    tierLabel,
    isNear100: rawAlready >= 62
  };
}

export function sortEntriesByOpenRank(
  entries: SP500IndexEntry[],
  boostsByTicker: Record<string, number> = {}
): SP500IndexEntry[] {
  return [...entries].sort((a, b) => {
    const openA = Math.min(100, a.moatSplit.alreadyOpenPct + (boostsByTicker[a.ticker] || 0));
    const openB = Math.min(100, b.moatSplit.alreadyOpenPct + (boostsByTicker[b.ticker] || 0));
    if (openB !== openA) return openB - openA;
    if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
    const totalA = openA + a.moatSplit.cleanRoomGapPct;
    const totalB = openB + b.moatSplit.cleanRoomGapPct;
    if (totalB !== totalA) return totalB - totalA;
    return b.marketCapBillions - a.marketCapBillions;
  });
}

export const FEATURED_QUESTS: ConcreteQuest[] = [
  {
    id: 'quest-ptc-cad-solver',
    ticker: 'PTC',
    companyName: 'PTC Inc.',
    track: 'FREE_TOOL',
    boostPct: 7,
    title: 'Match an open 3D assembly constraint solver against paid parametric CAD seats',
    deliverable: 'Link an MIT/LGPL 3D geometric constraint library (such as FreeCAD SolveSpace/Ondsel solver) mapped to public STEP AP242 files.',
    acceptanceCheck: 'Permissive license verified, reads ISO 10303-242 STEP assemblies, zero proprietary file formats.',
    agentPrompt:
      'Write a clean-room TypeScript/Python adapter and test suite that validates ISO 10303-242 (STEP AP242) 3D assembly constraints using an open geometric solver, with zero brand names or proprietary CAD SDKs.'
  },
  {
    id: 'quest-trmb-gnss-rtk',
    ticker: 'TRMB',
    companyName: 'Trimble Inc.',
    track: 'LOCAL_GEAR',
    boostPct: 7,
    title: 'Price a two-tripod centimeter GPS jobsite base station using off-the-shelf receivers',
    deliverable: 'Itemized parts list for a 1.5 cm RTK-GNSS survey kit (dual-band u-blox F9P + LoRa radio + open NTRIP caster).',
    acceptanceCheck: 'Every part purchasable off the shelf under $1,200 total with open RTCM 3.3 message output.',
    agentPrompt:
      'Generate a brand-free Bill of Materials JSON and RTCM 3.3 packet parser test suite for a dual-band centimeter RTK-GNSS jobsite base station using standard public RTCM specifications.'
  },
  {
    id: 'quest-msft-office-sync',
    ticker: 'MSFT',
    companyName: 'Microsoft Corporation',
    track: 'FREE_TOOL',
    boostPct: 6,
    title: 'Verify a self-hosted document, mail, and identity stack for a 50-person local office',
    deliverable: 'Docker Compose blueprint pairing Nextcloud/Collabora, Stalwart Mail, and Keycloak SSO on a single $1,400 mini-server.',
    acceptanceCheck: 'All components OSI-approved open source, OIDC single sign-on tested, zero per-user cloud fees.',
    agentPrompt:
      'Create a brand-free Docker Compose specification and health-check script integrating an open OIDC identity provider, IMAP/JMAP mail server, and collaborative ODF document editor for 50 local users.'
  },
  {
    id: 'quest-crm-quote-state',
    ticker: 'CRM',
    companyName: 'Salesforce, Inc.',
    track: 'CODE_MODULE',
    boostPct: 8,
    title: 'Build a brand-free price-quote, discount approval, and invoice renewal module',
    deliverable: 'TypeScript state machine + PostgreSQL schema handling multi-line quotes, volume tiers, and net-30 invoice schedules.',
    acceptanceCheck: 'Zero company names or tickers in code, 100% integer cents math, passes 10 deterministic renewal edge cases.',
    agentPrompt:
      'Implement a standalone MIT-licensed TypeScript module and node:test suite for B2B quote-to-invoice state transitions (draft -> discount_review -> signed -> recurring_schedule) using integer cents and zero external SaaS terms.'
  },
  {
    id: 'quest-adp-payroll-ach',
    ticker: 'ADP',
    companyName: 'Automatic Data Processing, Inc.',
    track: 'CODE_MODULE',
    boostPct: 8,
    title: 'Ship a 2026 IRS Publication 15-T paycheck withholding & NACHA direct-deposit generator',
    deliverable: 'Pure TypeScript calculator turning employee hours + W-4 inputs into exact tax withholdings and a standard bank ACH batch file.',
    acceptanceCheck: 'Matches official IRS Pub 15-T worksheet examples to the penny and outputs valid 94-character NACHA lines.',
    agentPrompt:
      'Build a vendor-blind MIT TypeScript module implementing IRS Publication 15-T percentage-method federal tax withholding and standard 94-byte NACHA ACH batch formatting, with deterministic penny-exact unit tests.'
  },
  {
    id: 'quest-mco-edgar-credit',
    ticker: 'MCO',
    companyName: "Moody's Corporation",
    track: 'CODE_MODULE',
    boostPct: 8,
    title: 'Build an automatic debt-coverage and default-risk scorer from free SEC XBRL filings',
    deliverable: 'Script that reads public SEC EDGAR companyfacts JSON and computes interest coverage, leverage, and Altman Z-score.',
    acceptanceCheck: 'Fetches strictly from data.sec.gov, explains every ratio transparently, zero proprietary rating labels.',
    agentPrompt:
      'Write a clean-room TypeScript module that parses public SEC EDGAR XBRL companyfacts JSON to compute interest-coverage, net-debt-to-EBITDA, and public Altman Z-score ratios with deterministic fixture tests.'
  },
  {
    id: 'quest-syy-cold-depot',
    ticker: 'SYY',
    companyName: 'Sysco Corporation',
    track: 'LOCAL_GEAR',
    boostPct: 8,
    title: 'Price a 3-temperature walk-in cold depot & 4-truck morning route kit for 80 restaurants',
    deliverable: 'Off-the-shelf parts quote for freezer temperature probes, barcode handsets, pallet scales, and open route-planning server.',
    acceptanceCheck: 'Includes part specs, public food-safety HACCP logging, and off-the-shelf unit pricing for a 5-person crew.',
    agentPrompt:
      'Produce a vendor-blind JSON Bill of Materials and TypeScript multi-stop refrigerated vehicle time-window route validator complying with FDA FSMA cold-chain temperature log rules.'
  },
  {
    id: 'quest-de-planter-patent',
    ticker: 'DE',
    companyName: 'Deere & Company',
    track: 'EXPIRED_PATENT',
    boostPct: 9,
    title: 'Log an expired pre-2006 seed-row spacing & hydraulic downforce patent into open CAD specs',
    deliverable: 'Verify expiration status on a pre-2006 mechanical row-unit patent and list off-the-shelf 12V PWM valve replacements.',
    acceptanceCheck: 'Patent filing >20 years old confirmed expired in public domain, paired with standard ISO 11783 CAN message IDs.',
    agentPrompt:
      'Create a vendor-blind hardware interface spec and J1939/ISO-11783 CAN frame encoder test suite for 12V PWM seed-row downforce valve control derived strictly from pre-2005 expired public-domain agricultural patents.'
  }
];

export function buildCompanySpecificQuests(company: CompanyTearDown): ConcreteQuest[] {
  const existing = FEATURED_QUESTS.filter((q) => q.ticker === company.ticker);
  const generated: ConcreteQuest[] = company.capabilities
    .filter((cap) => cap.alreadyOpenPct < 95)
    .map((cap, idx) => {
      const hasExpiredPatent = cap.patentLock?.status === 'EXPIRED_PUBLIC_DOMAIN';
      const isPhysical = cap.layer.includes('PHYSICAL') || cap.layer.includes('REGULATORY');
      const track: QuestTrack = hasExpiredPatent
        ? 'EXPIRED_PATENT'
        : isPhysical
          ? 'LOCAL_GEAR'
          : idx % 2 === 0
            ? 'CODE_MODULE'
            : 'FREE_TOOL';
      const boostPct = Math.max(4, Math.min(10, Math.round((100 - cap.alreadyOpenPct) * 0.15)));
      return {
        id: `cap-quest-${company.ticker}-${cap.id}`,
        ticker: company.ticker,
        companyName: company.legalName,
        track,
        boostPct,
        title:
          track === 'EXPIRED_PATENT'
            ? `Turn expired patent ${cap.patentLock?.patentNumber} into an open shop build guide for ${cap.title}`
            : track === 'LOCAL_GEAR'
              ? `Price off-the-shelf local equipment for ${cap.title}`
              : track === 'FREE_TOOL'
                ? `Link & verify a permissive open-source project covering the rest of ${cap.title}`
                : `Build a brand-free open module & test suite for ${cap.title}`,
        deliverable: cap.description,
        acceptanceCheck: 'Zero brand names or private URLs, cites public SEC/USPTO/standard records, passes automated check.',
        agentPrompt: `Build a vendor-blind MIT/Apache-2.0 TypeScript reference module (or off-the-shelf hardware JSON BOM) and deterministic test suite covering: ${cap.title}. Constraints: zero company names, zero stock tickers, cite only public standards or expired patents.`
      };
    });

  const seenIds = new Set(existing.map((q) => q.id));
  const merged = [...existing];
  for (const g of generated) {
    if (!seenIds.has(g.id)) merged.push(g);
  }
  return merged.slice(0, 4);
}

const FORBIDDEN_PRIVATE_DOMAINS = ['salesforce.com', 'adp.com', 'deere.com', 'sysco.com', 'moodys.com'];

export function validateContributionDraft(
  draftUrlOrRef: string,
  draftSummary: string,
  targetTicker: string
): { ok: boolean; reason: string } {
  const combined = `${draftUrlOrRef} ${draftSummary}`.trim();
  if (combined.length < 12) {
    return { ok: false, reason: 'Add a repo link, patent number, or short parts quote (at least 12 characters).' };
  }
  const lower = combined.toLowerCase();
  for (const dom of FORBIDDEN_PRIVATE_DOMAINS) {
    if (lower.includes(dom)) {
      return {
        ok: false,
        reason: `Blocked private company domain (${dom}). Use public GitHub, USPTO/Google Patents, SEC, or off-the-shelf supplier specs only.`
      };
    }
  }
  const tickerRegex = new RegExp(`(?<![a-z0-9])${targetTicker.toLowerCase()}(?![a-z0-9])`, 'i');
  if (draftSummary.length > 0 && tickerRegex.test(draftSummary)) {
    return {
      ok: false,
      reason: `Keep the module description brand-free (remove ticker "${targetTicker}" so anyone can use the module cleanly).`
    };
  }
  return { ok: true, reason: 'Clean-room check passed: brand-free and safe to preview or submit.' };
}

export function buildGithubQuestSubmissionUrl(
  quest: ConcreteQuest,
  contributorHandle: string,
  referenceInput: string,
  summaryInput: string
): string {
  const title = `[Quest +${quest.boostPct}%] ${quest.ticker}: ${quest.title}`;
  const body = [
    `## OpenSourceAnything Piece Submission (+${quest.boostPct}% toward 100%)`,
    `- **Target Company:** ${quest.companyName} (\`${quest.ticker}\`)`,
    `- **Contribution Type:** ${QUEST_TRACKS[quest.track].label}`,
    `- **Contributor Handle:** ${contributorHandle || '@edge-builder'}`,
    `- **Open Repo / Patent / Parts Reference:** ${referenceInput || '(to be attached)'}`,
    '',
    '### Plain-English Summary (Brand-Free)',
    summaryInput || quest.deliverable,
    '',
    '### Clean-Room Origin Pledge (DCO)',
    '- [x] Built from public standards, public SEC/IRS filings, permissive OSS, or expired >20-year patents.',
    '- [x] Zero copied proprietary code, private SaaS logins, or trademarks.'
  ].join('\n');

  return `https://github.com/jeanpauldaum/opensourceanything/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}
