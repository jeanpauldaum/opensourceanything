import {
  BARRIER_TYPE_LABELS,
  EROSION_HORIZON_LABELS,
  computeCompanyPieces,
  sortEntriesByUnlockScore,
  validateQuestSubmissionInput,
  type CompanyPieceProgress,
  type CompanyTearDown,
  type QuestBountyPool,
  type QuestTrack
} from '@osa/shared';

export {
  BARRIER_TYPE_LABELS,
  EROSION_HORIZON_LABELS,
  computeCompanyPieces,
  sortEntriesByUnlockScore,
  type CompanyPieceProgress,
  type QuestTrack
};

export interface QuestTrackMeta {
  id: QuestTrack;
  label: string;
  shortBadge: string;
  whoCanDoIt: string;
  typicalTime: string;
}

export const QUEST_TRACKS: Record<QuestTrack, QuestTrackMeta> = {
  DATA_ESCAPE: {
    id: 'DATA_ESCAPE',
    label: 'Build a 1-click CSV / file exporter (breaks paper moats)',
    shortBadge: '1-click data escape',
    whoCanDoIt: 'Developers or power users who know export formats',
    typicalTime: '25 mins'
  },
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

export interface ConcreteQuest {
  id: string;
  ticker: string;
  companyName: string;
  track: QuestTrack;
  boostPct: number;
  bountyPool: QuestBountyPool;
  title: string;
  deliverable: string;
  acceptanceCheck: string;
  agentPrompt: string;
}

export const FEATURED_QUESTS: ConcreteQuest[] = [
  {
    id: 'quest-intu-tax-escape',
    ticker: 'INTU',
    companyName: 'Intuit Inc.',
    track: 'DATA_ESCAPE',
    boostPct: 7,
    bountyPool: { pledgedUsd: 18500, backerCount: 37, protocolFeePct: 10, payoutLicense: 'MIT' },
    title: 'Build a 1-click prior-year tax PDF & ledger CSV importer into open accounting tables',
    deliverable: 'Standalone parser extracting W-2 / 1099 / Schedule C lines and chart-of-accounts CSVs into an open SQLite/Postgres ledger.',
    acceptanceCheck: '12/100 stickiness paper moat: zero copyright lock on IRS forms, passes 15 tax-line reconciliation fixtures.',
    agentPrompt:
      'Write a vendor-blind MIT TypeScript parser and node:test suite that imports prior-year IRS Form 1040/Schedule C fields and standard double-entry general-ledger CSV exports into a clean open schema, using integer cents and zero brand names.'
  },
  {
    id: 'quest-payx-payroll-ach',
    ticker: 'PAYX',
    companyName: 'Paychex, Inc.',
    track: 'CODE_MODULE',
    boostPct: 8,
    bountyPool: { pledgedUsd: 14200, backerCount: 24, protocolFeePct: 10, payoutLicense: 'MIT' },
    title: 'Ship a 2026 IRS Publication 15-T paycheck withholding & 94-byte NACHA direct-deposit module',
    deliverable: 'Pure TypeScript calculator turning hours + W-4 inputs into exact tax withholdings and a standard bank ACH batch file.',
    acceptanceCheck: '13/100 stickiness paper moat: IRS tax tables are public law; matches official Pub 15-T examples to the penny.',
    agentPrompt:
      'Build a vendor-blind MIT TypeScript module implementing IRS Publication 15-T percentage-method federal tax withholding and standard 94-byte NACHA ACH batch formatting, with deterministic penny-exact unit tests.'
  },
  {
    id: 'quest-tyl-civic-permits',
    ticker: 'TYL',
    companyName: 'Tyler Technologies, Inc.',
    track: 'FREE_TOOL',
    boostPct: 7,
    bountyPool: { pledgedUsd: 26000, backerCount: 13, protocolFeePct: 10, payoutLicense: 'Apache-2.0' },
    title: 'Match an open municipal permitting & FOIA docket portal for county governments',
    deliverable: 'Docker Compose recipe pairing an open form workflow engine, PostgreSQL audit log, and public parcel map viewer.',
    acceptanceCheck: '15/100 stickiness paper moat: county records are public statute; zero per-seat municipal renewal tolls.',
    agentPrompt:
      'Create a brand-free Docker Compose stack and schema test suite for county building permits, inspection checklists, and public FOIA docket search using open geospatial and relational standards.'
  },
  {
    id: 'quest-crm-quote-escape',
    ticker: 'CRM',
    companyName: 'Salesforce, Inc.',
    track: 'DATA_ESCAPE',
    boostPct: 8,
    bountyPool: { pledgedUsd: 22400, backerCount: 28, protocolFeePct: 10, payoutLicense: 'MIT' },
    title: 'Build a custom-field CRM bulk exporter + brand-free quote-to-invoice state machine',
    deliverable: 'Script that maps custom CRM entity CSVs/JSON straight into PostgreSQL + deterministic multi-year renewal billing rules.',
    acceptanceCheck: '19/100 stickiness paper moat: dissolves custom-schema switching friction with zero proprietary query languages.',
    agentPrompt:
      'Implement a standalone MIT TypeScript CRM custom-object schema migrator and B2B quote-to-invoice state machine (draft -> discount_approval -> active_schedule) using integer cents and zero SaaS brand terms.'
  },
  {
    id: 'quest-adp-w2-importer',
    ticker: 'ADP',
    companyName: 'Automatic Data Processing, Inc.',
    track: 'DATA_ESCAPE',
    boostPct: 8,
    bountyPool: { pledgedUsd: 16800, backerCount: 21, protocolFeePct: 10, payoutLicense: 'MIT' },
    title: 'Build an employee roster, PTO balance, and year-to-date wage importer for open payroll',
    deliverable: 'Clean-room validator migrating mid-year YTD Social Security/Medicare wage caps without double-withholding.',
    acceptanceCheck: '15/100 stickiness paper moat: solves mid-year payroll switching penalty with penny-accurate FICA cap tests.',
    agentPrompt:
      'Write a vendor-blind MIT TypeScript mid-year payroll migration calculator and test suite that preserves YTD FICA/FUTA wage-base caps across employer switchovers.'
  },
  {
    id: 'quest-syy-cold-depot',
    ticker: 'SYY',
    companyName: 'Sysco Corporation',
    track: 'LOCAL_GEAR',
    boostPct: 8,
    bountyPool: { pledgedUsd: 11500, backerCount: 19, protocolFeePct: 10, payoutLicense: 'Apache-2.0' },
    title: 'Price a 3-temperature walk-in cold depot & 4-truck morning route kit for 80 restaurants',
    deliverable: 'Off-the-shelf parts quote for freezer probes, barcode handsets, pallet scales, and open OR-Tools truck routing.',
    acceptanceCheck: '31/100 local-fleet stickiness: zero exclusive IP; 5-person local crew can stand up a regional depot for ~$221k.',
    agentPrompt:
      'Produce a vendor-blind JSON Bill of Materials and TypeScript multi-stop refrigerated vehicle time-window route validator complying with FDA FSMA cold-chain temperature log rules.'
  },
  {
    id: 'quest-de-planter-patent',
    ticker: 'DE',
    companyName: 'Deere & Company',
    track: 'EXPIRED_PATENT',
    boostPct: 9,
    bountyPool: { pledgedUsd: 19200, backerCount: 32, protocolFeePct: 10, payoutLicense: 'Apache-2.0' },
    title: 'Log expired pre-2006 seed-row spacing & hydraulic downforce patents into open shop CAD',
    deliverable: 'Verify public-domain expiration on pre-2006 row-unit patents and pair with off-the-shelf 12V PWM valve part numbers.',
    acceptanceCheck: '36/100 local-fleet stickiness: bypasses dealer ECU locks on pre-2015 tractors using standard ISO 11783 CAN messages.',
    agentPrompt:
      'Create a vendor-blind hardware interface spec and J1939/ISO-11783 CAN frame encoder test suite for 12V PWM seed-row downforce valve control derived strictly from pre-2005 expired public-domain agricultural patents.'
  },
  {
    id: 'quest-ptc-step-cad',
    ticker: 'PTC',
    companyName: 'PTC Inc.',
    track: 'FREE_TOOL',
    boostPct: 7,
    bountyPool: { pledgedUsd: 9600, backerCount: 16, protocolFeePct: 10, payoutLicense: 'MIT' },
    title: 'Verify an open ISO 10303-242 STEP 3D assembly constraint solver against paid CAD seats',
    deliverable: 'Benchmark & adapter linking FreeCAD/SolveSpace geometric constraint solving to standard STEP AP242 mechanical assemblies.',
    acceptanceCheck: '24/100 file-history stickiness: unlocks mechanical part collaboration without $4,000/yr proprietary CAD seats.',
    agentPrompt:
      'Write a clean-room Python/TypeScript validation suite testing ISO 10303-242 (STEP AP242) 3D assembly tolerances using an open geometric constraint solver.'
  }
];

export function buildCompanySpecificQuests(company: CompanyTearDown): ConcreteQuest[] {
  const pieces = computeCompanyPieces(company);
  const existing = FEATURED_QUESTS.filter((q) => q.ticker === company.ticker);

  if (
    pieces.barrierType === 'EXCLUSIVE_LICENSES_CATALOG' ||
    pieces.barrierType === 'CULTURAL_IP_CHARACTER_LOVE'
  ) {
    return [
      {
        id: `ip-bypass-${company.ticker}-1`,
        ticker: company.ticker,
        companyName: company.legalName,
        track: 'CODE_MODULE',
        boostPct: 4,
        bountyPool: { pledgedUsd: 4800, backerCount: 12, protocolFeePct: 10, payoutLicense: 'MIT' },
        title: 'Build an open creator-direct distribution & instant split-royalty rail (long-term bypass)',
        deliverable: `Cloning ${company.legalName}'s app code (${pieces.alreadyOpenPct}% open) cannot pierce ${pieces.barrierHeadline.toLowerCase()} (${pieces.stickinessScore}/100 stickiness). Instead, ship zero-middleman creator publishing & fan-ownership tools.`,
        acceptanceCheck: '100% open protocol, instant creator payout math, zero copyrighted catalog assets touched.',
        agentPrompt:
          'Build a vendor-blind MIT TypeScript direct creator-to-audience streaming manifest and instant split-royalty ledger with zero proprietary catalog dependencies.'
      },
      {
        id: `ip-bypass-${company.ticker}-2`,
        ticker: company.ticker,
        companyName: company.legalName,
        track: 'FREE_TOOL',
        boostPct: 4,
        bountyPool: { pledgedUsd: 3600, backerCount: 9, protocolFeePct: 10, payoutLicense: 'MIT' },
        title: 'Assemble a local-AI interactive media & world-building studio stack (3–7 yr experience shift)',
        deliverable: 'Cultural IP erodes only when independent creators deliver a more personal, interactive entertainment experience than passive legacy franchises.',
        acceptanceCheck: 'Combines OSI-approved open engines (Godot, Blender, FFmpeg, local open-weight audio/video models).',
        agentPrompt:
          'Create an open-source local-first interactive storytelling and procedural audio/scene pipeline specification integrating Godot, Blender, and local open-weight inference.'
      }
    ];
  }

  const generated: ConcreteQuest[] = company.capabilities
    .filter((cap) => cap.alreadyOpenPct < 95)
    .map((cap, idx) => {
      const hasExpiredPatent = cap.patentLock?.status === 'EXPIRED_PUBLIC_DOMAIN';
      const isPhysical = cap.layer.includes('PHYSICAL') || cap.layer.includes('REGULATORY');
      const track: QuestTrack = hasExpiredPatent
        ? 'EXPIRED_PATENT'
        : isPhysical
          ? 'LOCAL_GEAR'
          : idx === 0 && pieces.stickinessScore <= 28
            ? 'DATA_ESCAPE'
            : idx % 2 === 0
              ? 'CODE_MODULE'
              : 'FREE_TOOL';
      const boostPct = Math.max(4, Math.min(9, Math.round((100 - cap.alreadyOpenPct) * 0.15)));
      const basePledge = pieces.stickinessScore <= 28 ? 8500 + idx * 2500 : 5400 + idx * 1800;
      return {
        id: `cap-quest-${company.ticker}-${cap.id}`,
        ticker: company.ticker,
        companyName: company.legalName,
        track,
        boostPct,
        bountyPool: {
          pledgedUsd: basePledge,
          backerCount: Math.max(4, Math.round(basePledge / 650)),
          protocolFeePct: 10,
          payoutLicense: isPhysical ? 'Apache-2.0' : 'MIT'
        },
        title:
          track === 'EXPIRED_PATENT'
            ? `Turn expired patent ${cap.patentLock?.patentNumber} into an open shop build guide for ${cap.title}`
            : track === 'LOCAL_GEAR'
              ? `Price off-the-shelf local equipment for ${cap.title}`
              : track === 'DATA_ESCAPE'
                ? `Build a 1-click CSV & schema migration importer for ${cap.title}`
                : track === 'FREE_TOOL'
                  ? `Link & verify a permissive open-source project covering ${cap.title}`
                  : `Build a brand-free open module & test suite for ${cap.title}`,
        deliverable: cap.description,
        acceptanceCheck: 'Zero brand names or private URLs, cites public SEC/USPTO/standard records, passes automated check.',
        agentPrompt: `Build a vendor-blind MIT/Apache-2.0 TypeScript reference module (or off-the-shelf hardware JSON BOM) and deterministic test suite covering: ${cap.title}. Constraints: zero company names, zero stock tickers, cite only public standards or expired patents.`
      };
    });

  if (generated.length === 0 && existing.length === 0) {
    generated.push({
      id: `generic-escape-${company.ticker}`,
      ticker: company.ticker,
      companyName: company.legalName,
      track: pieces.stickinessScore <= 30 ? 'DATA_ESCAPE' : 'LOCAL_GEAR',
      boostPct: 6,
      bountyPool: { pledgedUsd: 7200, backerCount: 11, protocolFeePct: 10, payoutLicense: 'MIT' },
      title:
        pieces.stickinessScore <= 30
          ? `Build a 1-click customer data exporter & open schema mapping for ${company.subIndustry}`
          : `Document off-the-shelf equipment & public standards for ${company.subIndustry}`,
      deliverable: pieces.erosionMechanism,
      acceptanceCheck: 'Brand-free MIT/Apache-2.0 spec citing public SEC 10-K disclosures and open industry standards.',
      agentPrompt: `Create a vendor-blind MIT TypeScript data migration / open workflow specification and test suite for ${company.subIndustry}, citing only public standards and containing zero brand names.`
    });
  }

  const seenIds = new Set(existing.map((q) => q.id));
  const merged = [...existing];
  for (const g of generated) {
    if (!seenIds.has(g.id)) merged.push(g);
  }
  return merged.slice(0, 4);
}

export function validateContributionDraft(
  draftUrlOrRef: string,
  draftSummary: string,
  targetTicker: string,
  targetLegalName?: string
): { ok: boolean; reason: string } {
  const res = validateQuestSubmissionInput({
    referenceUri: draftUrlOrRef,
    brandFreeSummary: draftSummary,
    targetTicker,
    targetLegalName
  });
  return { ok: res.ok, reason: res.reason };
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
    `- **Escrowed Bounty Pool:** $${quest.bountyPool.pledgedUsd.toLocaleString()} (${quest.bountyPool.payoutLicense}, ${quest.bountyPool.protocolFeePct}% clean-room verification fee)`,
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
