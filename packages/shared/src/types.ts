export type GicsSector =
  | 'Information Technology'
  | 'Financials'
  | 'Health Care'
  | 'Industrials'
  | 'Consumer Staples'
  | 'Consumer Discretionary'
  | 'Communication Services'
  | 'Energy'
  | 'Materials'
  | 'Utilities'
  | 'Real Estate';

export type VerificationTier = 'QUEUED' | 'PROVISIONAL' | 'QUORUM_VERIFIED';

export type ComputeClass = 'LOCAL_OPEN_WEIGHT' | 'CLOUD_API';

export interface MoatSplit {
  /** % of business capability already available in permissive MIT/Apache/BSD open source today */
  alreadyOpenPct: number;
  /** % of capability representing clean-room software or automation blueprint gaps `osa` can build */
  cleanRoomGapPct: number;
  /** % locked behind physical atoms/land/grid capex, regulatory charters, or active unexpired patents */
  hardAtomsAndPatentsPct: number;
}

export type StickinessBarrierType =
  | 'WORKFLOW_SWITCHING_FRICTION'
  | 'EXPIRED_PATENTS_LOCAL_FLEET'
  | 'BRAND_HABIT_DISTRIBUTION'
  | 'REGULATORY_CHARTER_GATE'
  | 'TWO_SIDED_NETWORK_DEFAULT'
  | 'EXCLUSIVE_LICENSES_CATALOG'
  | 'CULTURAL_IP_CHARACTER_LOVE'
  | 'ACTIVE_PATENTS_EXTREME_PHYSICS';

export type ErosionHorizon =
  | 'NOW_WITH_CODE_AND_IMPORT'
  | '1_3_YR_LOCAL_CREW_ROLLOUT'
  | '3_7_YR_BETTER_EXPERIENCE'
  | 'HARD_PATENT_OR_TREATY_WALL';

export interface LastMileStickiness {
  barrierType: StickinessBarrierType;
  /** 0..100 score of how impenetrable the remaining non-open slice is (0 = paper wall, 100 = impenetrable fortress) */
  stickinessScore: number;
  /** Short plain-English name of what guards the remaining %, e.g. "Major-label music contracts" or "CSV & workflow habits" */
  barrierHeadline: string;
  /** Plain-English explanation of why code alone does or doesn't break it, and what erodes it over time */
  erosionMechanism: string;
  erosionHorizon: ErosionHorizon;
  /** 0..100 multiplicative score of realistic unlockability once bottlenecked by last-mile stickiness */
  trueUnlockScore: number;
}

export type QuestTrack =
  | 'DATA_ESCAPE'
  | 'FREE_TOOL'
  | 'CODE_MODULE'
  | 'EXPIRED_PATENT'
  | 'LOCAL_GEAR';

export interface QuestBountyPool {
  pledgedUsd: number;
  backerCount: number;
  protocolFeePct: 10;
  payoutLicense: 'MIT' | 'Apache-2.0';
}

export interface PersistedQuestSubmission {
  submissionId: string;
  questId: string;
  ticker: string;
  companyName: string;
  track: QuestTrack;
  title: string;
  contributorHandle: string;
  referenceUri: string;
  brandFreeSummary: string;
  boostPct: number;
  status: 'PREVIEW_LOCAL' | 'PROVISIONAL_1_OF_2' | 'VERIFIED_2_OF_2';
  createdAt: string;
}

export interface EdgeCommercialOffer {
  openCoreApplianceUsd: number;
  fixedFeeExitRangeUsd: [number, number];
  estimatedPaybackDays: number;
  activeBountyUsd: number;
  bountyBackerCount: number;
  eligibleForFastExit: boolean;
}

export interface EdgeIntakeRequest {
  intakeId?: string;
  kind: 'BOUNTY_BACKING' | 'OPEN_CORE_BOX' | 'FIXED_FEE_EXIT';
  ticker: string;
  questId?: string;
  contactEmailOrHandle: string;
  organizationSize?: string;
  pledgeOrBudgetUsd: number;
  notes?: string;
  createdAt?: string;
}

export interface SP500IndexEntry {
  ticker: string;
  legalName: string;
  cik: string;
  sector: GicsSector;
  subIndustry: string;
  globePillarId: string;
  marketCapBillions: number;
  annualRevenueBillions: number;
  operatingMarginPct: number;
  estimatedAnnualRentBillions: number;
  moatSplit: MoatSplit;
  lastMileStickiness?: LastMileStickiness;
  commercialOffer?: EdgeCommercialOffer;
  /** Estimated consumer RTX 4090-class local GPU hours to clean-room specify, build & verify missing software/automation stack */
  homeGpuHoursToReplicate: number;
  electricityCostUsd: number;
  isPhysicalHeavy: boolean;
  flagship: boolean;
  verificationTier: VerificationTier;
  summaryThesis: string;
}

export interface PublicCitation {
  sourceType: 'SEC_EDGAR' | 'USPTO_PATENT' | 'US_CUSTOMS_BOL' | 'BLS_LABOR' | 'GOV_STANDARD' | 'OSI_REPO';
  title: string;
  url: string;
  filingDate?: string;
  excerpt?: string;
}

export interface ExistingOssMapping {
  name: string;
  license: string;
  repoUrl: string;
  coveragePct: number;
  role: string;
}

export interface PatentNode {
  patentNumber: string;
  title: string;
  assigneeFilingName: string;
  filingDate: string;
  expirationDate: string;
  status: 'EXPIRED_PUBLIC_DOMAIN' | 'ACTIVE_PATENT_LOCKED';
  url: string;
  unlockImpact: string;
}

export interface CapabilityNode {
  id: string;
  title: string;
  layer: 'SOFTWARE_LOGIC' | 'DATA_PROTOCOL' | 'PHYSICAL_AUTOMATION' | 'REGULATORY_RESIDUAL';
  incumbentRevenueSharePct: number;
  alreadyOpenPct: number;
  cleanRoomGapPct: number;
  existingOss: ExistingOssMapping[];
  targetPrimitiveSlug?: string;
  gpuHoursRequired: number;
  gpuHoursCompleted: number;
  patentLock?: PatentNode;
  description: string;
  verificationTier: VerificationTier;
}

export type SupplyChainStage = 'RAW_INPUTS' | 'MANUFACTURING_PROCESSING' | 'LOGISTICS_DISTRIBUTION' | 'LAST_MILE_FIELD';

export type AutomationHorizon =
  | 'AUTOMATABLE_TODAY'
  | 'EXPIRED_PATENT_UNLOCK'
  | 'ROBOTICS_FRONTIER_1_3YR'
  | 'HARD_ATOMS_OR_PATENT_LOCKED';

export interface BomComponent {
  item: string;
  spec: string;
  openHardwareOrCots: string;
  estimatedUnitCostUsd: number;
}

export interface SupplyChainNode {
  id: string;
  stage: SupplyChainStage;
  title: string;
  upstreamDependencies: string[];
  horizon: AutomationHorizon;
  currentLaborBottleneck: string;
  automationPath: string;
  ros2OrOpenStack: string[];
  bom: BomComponent[];
  patentReference?: PatentNode;
  nodeCapexUsd: number;
  incumbentMarginCapturedPct: number;
  publicCitations: PublicCitation[];
}

export interface MinimumViableLocalScale {
  headline: string;
  regionalUnitDescription: string;
  teamSize: number;
  totalCapexUsd: number;
  annualThroughputDescription: string;
  estimatedPaybackMonths: number;
  incumbentGrossMarginPct: number;
  openLocalGrossMarginPct: number;
  openStackSummary: string[];
  equipmentBreakdown: { label: string; costUsd: number; notes: string }[];
}

export interface CompanyTearDown extends SP500IndexEntry {
  lastUpdated: string;
  edgar10kUrl: string;
  executiveXRay: string;
  rentExtractionMechanism: string;
  residualMoatAnalysis: string;
  capabilities: CapabilityNode[];
  supplyChain: SupplyChainNode[];
  minimumViableLocalScale?: MinimumViableLocalScale;
  patents: PatentNode[];
  citations: PublicCitation[];
}

export interface AttestationRecord {
  attestationId: string;
  nodeId: string;
  contributorHandle: string;
  publicKeyPem: string;
  computeClass: ComputeClass;
  modelName: string;
  tokensProcessed: number;
  gpuSeconds: number;
  dcoAccepted: boolean;
  subnetHash: string;
  payloadSha256: string;
  signatureBase64: string;
  timestamp: string;
}

export interface CleanRoomPrimitive {
  slug: string;
  title: string;
  category: 'SOFTWARE_PRIMITIVE' | 'DATA_ENGINE' | 'PHYSICAL_ROS2_BLUEPRINT';
  license: 'MIT' | 'Apache-2.0';
  verificationTier: VerificationTier;
  functionalSpecMarkdown: string;
  interfaceOrBomCode: string;
  referenceImplementationCode: string;
  deterministicTestCode: string;
  publicStandardsCited: PublicCitation[];
  attestations: AttestationRecord[];
}

export type TaskRoom = 'ROOM_A_SEC_DECOMPOSE' | 'CLEANROOM_VERIFY' | 'ROOM_B_BLIND_BUILD';

export interface ComputeTask {
  taskId: string;
  room: TaskRoom;
  /** Present ONLY in Room A macro research tasks; stripped before Room B blind build tasks */
  ticker?: string;
  cik?: string;
  primitiveSlug?: string;
  title: string;
  promptSpec: string;
  allowlistedUrls: string[];
  estimatedTokens: number;
  rewardGpuMinutes: number;
  verificationTier: VerificationTier;
  verifierCount: number;
  requiredQuorum: number;
}

export interface ComputeSubmissionPayload {
  taskId: string;
  nodeId: string;
  contributorHandle: string;
  publicKeyPem: string;
  computeClass: ComputeClass;
  modelName: string;
  tokensProcessed: number;
  gpuSeconds: number;
  dcoAccepted: boolean;
  citations: PublicCitation[];
  artifactSummary: string;
  vendorBlindSpec?: string;
  referenceCode?: string;
  deterministicTestsPassed: boolean;
  timestamp: string;
}

export interface SignedComputeSubmission {
  payload: ComputeSubmissionPayload;
  payloadSha256: string;
  signatureBase64: string;
}

export interface ContributorStats {
  nodeId: string;
  handle: string;
  computeClass: ComputeClass;
  primaryModel: string;
  tasksVerified: number;
  tokensDonated: number;
  gpuHoursDonated: number;
  lastSeen: string;
}

export interface NetworkTelemetry {
  localOpenWeightGpuHours: number;
  localOpenWeightTokens: number;
  localActiveNodes: number;
  cloudApiGpuEqHours: number;
  cloudApiTokens: number;
  cloudActiveNodes: number;
  quorumVerifiedArtifacts: number;
  provisionalArtifacts: number;
  gitCommitsRecorded: number;
  sp500MarketCapAnalyzedTrillions: number;
  sp500RentExposedTrillions: number;
  contributors: ContributorStats[];
  recentEvents: {
    id: string;
    timestamp: string;
    handle: string;
    computeClass: ComputeClass;
    modelName: string;
    action: string;
    target: string;
    tier: VerificationTier;
  }[];
}
