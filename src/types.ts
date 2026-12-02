export type PaymentTerms = 'NET_30' | 'NET_60' | 'NET_90';
export type ContractTermMonths = 12 | 24 | 36;
export type DealVerdict = 'DEAL_APPROVED' | 'DESK_REVIEW' | 'EXEC_ESCALATE';
export type GateStatus = 'PASS' | 'REVIEW' | 'BLOCKED';
export type LiabilityCapTier = '1x_ARR' | '2x_ARR' | 'GT_12M_OR_3X' | 'UNLIMITED';

export interface DealActor {
  accountId: string;
  displayName: string;
  role: string;
  teamId: string;
  teamName: string;
  graphNodeId: string;
}

export interface LegalRedlinePlaybook {
  playbookId: string;
  playbookTitle: string;
  liabilityCap: LiabilityCapTier;
  uncappedIpIndemnity: boolean;
  autoRenewalOptOut: boolean;
  gdprResidencyRequired: boolean;
  gdprResidencyApproved: boolean;
  openRedlineCount: number;
  summaryNote: string;
}

export interface FinanceCreditProfile {
  creditApproved: boolean;
  creditLimitUsd: number;
  creditTier: 'PRIME' | 'STANDARD' | 'WATCHLIST';
  billingSchedule: 'ANNUAL_UPFRONT' | 'SEMI_ANNUAL' | 'QUARTERLY';
  financeNote: string;
}

export interface InfoSecArtifacts {
  soc2Type2DocId: string;
  soc2Type2Verified: boolean;
  dpaDocId: string;
  dpaSigned: boolean;
  sigLiteDocId: string;
  sigLiteCompleted: boolean;
}

export interface QuorumSignoffs {
  salesVpSigned: boolean;
  salesVpActor: DealActor | null;
  legalCounselSigned: boolean;
  legalCounselActor: DealActor | null;
  financeControllerSigned: boolean;
  financeControllerActor: DealActor | null;
  aeSelfApprovalAttempted: boolean;
}

export interface ExecLedgerSeed {
  seq: number;
  timestampIso: string;
  verdict: DealVerdict;
  signerId: string;
  signerName: string;
  signerRole: string;
  rationale: string;
}

export interface DealRecord {
  dealId: string;
  jiraIssueKey: string;
  projectKey: string;
  quarter: string;
  accountName: string;
  industry: string;
  dealSummary: string;
  listArrUsd: number;
  discountPct: number;
  standardDiscountCapPct: number;
  cogsRatioPct: number;
  marginFloorPct: number;
  contractTermMonths: ContractTermMonths;
  paymentTerms: PaymentTerms;
  upfrontPrepaymentPct: number;
  daysToQuarterClose: number;
  slaTargetDays: number;
  accountExecutive: DealActor;
  candidateApprovers: DealActor[];
  legalPlaybook: LegalRedlinePlaybook;
  financeProfile: FinanceCreditProfile;
  infoSec: InfoSecArtifacts;
  quorum: QuorumSignoffs;
  initialLedgerSeed: ExecLedgerSeed[];
}

export interface DealEconomics {
  listArrUsd: number;
  listTcvUsd: number;
  discountPct: number;
  netArrUsd: number;
  netTcvUsd: number;
  cogsAnnualUsd: number;
  dsoDays: number;
  dsoCarryDragPct: number;
  dsoCarryCostUsd: number;
  rawGrossMarginPct: number;
  effectiveGrossMarginPct: number;
  day1CashUsd: number;
}

export interface CommercialGateResult {
  gateKey:
    | 'MARGIN_AND_DISCOUNT'
    | 'LEGAL_MSA_REDLINES'
    | 'FINANCE_CREDIT_BILLING'
    | 'INFOSEC_PROCUREMENT'
    | 'TEAMWORK_QUORUM'
    | 'QUARTER_SLA_AUDIT';
  gateName: string;
  maxPoints: number;
  points: number;
  status: GateStatus;
  findings: string[];
  evidenceRefs: string[];
}

export interface DealEvaluation {
  dealId: string;
  jiraIssueKey: string;
  accountName: string;
  quarter: string;
  totalScore: number;
  verdict: DealVerdict;
  economics: DealEconomics;
  aeSelfApprovalBlocked: boolean;
  isNonStandardDeal: boolean;
  gates: CommercialGateResult[];
  blockers: string[];
  recommendations: string[];
  confluenceRefs: string[];
  teamworkGraphNodes: string[];
}

export interface WhatIfQuoteInput {
  discountPct?: number;
  contractTermMonths?: ContractTermMonths;
  paymentTerms?: PaymentTerms;
  upfrontPrepaymentPct?: number;
  capLiabilityAt2xArr?: boolean;
  attachSignedDpa?: boolean;
  assignFinanceController?: boolean;
  assignIndependentSalesVp?: boolean;
}

export interface QuoteSimulationDeltas {
  scoreDelta: number;
  netArrDeltaUsd: number;
  netTcvDeltaUsd: number;
  effectiveMarginDeltaPct: number;
  day1CashDeltaUsd: number;
  dsoCarryDeltaUsd: number;
}

export interface QuoteSimulationResult {
  dealId: string;
  jiraIssueKey: string;
  accountName: string;
  baseline: DealEvaluation;
  simulated: DealEvaluation;
  deltas: QuoteSimulationDeltas;
  appliedAdjustments: string[];
}

export type ApprovalStageId =
  | 'AE'
  | 'DEAL_DESK'
  | 'LEGAL'
  | 'FINANCE'
  | 'INFOSEC'
  | 'VP_SIGNOFF';

export interface ApprovalStageNode {
  id: ApprovalStageId;
  label: string;
  ownerName: string;
  teamName: string;
  graphNodeId: string;
  status: GateStatus;
  detail: string;
  durationSlaDays: number;
  confluenceRef: string | null;
}

export interface ApprovalStageEdge {
  from: ApprovalStageId;
  to: ApprovalStageId;
  label: string;
  blocked: boolean;
}

export interface ApprovalTopologyAnalysis {
  dealId: string;
  jiraIssueKey: string;
  nodes: ApprovalStageNode[];
  edges: ApprovalStageEdge[];
  bottlenecks: Array<{
    stageId: ApprovalStageId;
    stageLabel: string;
    status: GateStatus;
    reason: string;
  }>;
  criticalPathDays: number;
  canAutoApprove: boolean;
  aeSelfApprovalGuardStatus: 'ENFORCED_CLEAN' | 'BLOCKED_SELF_APPROVAL';
  svgMarkup: string;
}

export interface ExecLedgerEntry {
  seq: number;
  timestampIso: string;
  dealId: string;
  jiraIssueKey: string;
  verdict: DealVerdict;
  signerId: string;
  signerName: string;
  signerRole: string;
  rationale: string;
  netArrUsd: number;
  netTcvUsd: number;
  effectiveGrossMarginPct: number;
  prevHash: string;
  entryHash: string;
}

export interface LedgerVerificationResult {
  valid: boolean;
  entryCount: number;
  latestHash: string;
  tamperedSeq: number | null;
  reason: string;
}

export type McpToolName =
  | 'evaluate-deal-approval'
  | 'simulate-quote-margin'
  | 'audit-quarter-pipeline'
  | 'record-exec-signoff';

export interface McpToolExecutionResult {
  ok: boolean;
  tool: McpToolName;
  summary: string;
  reasoningTrace: string[];
  citations: {
    jiraKeys: string[];
    confluenceIds: string[];
    teamworkGraphNodes: string[];
  };
  data: Record<string, unknown>;
  error?: string;
}

export interface WorkspaceState {
  mode: 'forge-live' | 'standalone-demo';
  activeDealId: string;
  activeIssueKey: string | null;
  activeProjectKey: string | null;
  deals: DealRecord[];
  evaluations: Record<string, DealEvaluation>;
  topologies: Record<string, ApprovalTopologyAnalysis>;
  ledgers: Record<string, ExecLedgerEntry[]>;
  ledgerVerifications: Record<string, LedgerVerificationResult>;
}
