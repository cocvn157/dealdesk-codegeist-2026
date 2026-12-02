import { evaluateDealApproval } from '../engine/commercialGates';
import { buildLedgerFromSeeds } from '../engine/dealPacket';
import type { DealActor, DealRecord, ExecLedgerEntry } from '../types';

const APPROVER_POOL: DealActor[] = [
  {
    accountId: 'acc-vp-elena',
    displayName: 'Elena Rostova',
    role: 'SVP Commercial Sales',
    teamId: 'tg:team:exec-sales',
    teamName: 'Executive Revenue Leadership',
    graphNodeId: 'tg:user:acc-vp-elena'
  },
  {
    accountId: 'acc-legal-claire',
    displayName: 'Claire Vance',
    role: 'VP Legal Counsel',
    teamId: 'tg:team:commercial-legal',
    teamName: 'Commercial Legal & Contracts',
    graphNodeId: 'tg:user:acc-legal-claire'
  },
  {
    accountId: 'acc-fin-marcus',
    displayName: 'Marcus Sterling',
    role: 'Finance Controller',
    teamId: 'tg:team:revenue-finance',
    teamName: 'Revenue Finance & Treasury',
    graphNodeId: 'tg:user:acc-fin-marcus'
  },
  {
    accountId: 'acc-desk-nina',
    displayName: 'Nina Patel',
    role: 'Deal Desk Director',
    teamId: 'tg:team:deal-desk',
    teamName: 'Global Deal Desk',
    graphNodeId: 'tg:user:acc-desk-nina'
  }
];

export const DEALDESK_FIXTURES: DealRecord[] = [
  {
    dealId: 'DEAL-804',
    jiraIssueKey: 'DEAL-804',
    projectKey: 'DEAL',
    quarter: 'FY26-Q4',
    accountName: 'Northstar Retail Group',
    industry: 'Enterprise Omnichannel Retail',
    dealSummary:
      'Multi-year global inventory & pricing intelligence rollout across 420 retail hubs with custom Net-60 billing.',
    listArrUsd: 480000,
    discountPct: 18,
    standardDiscountCapPct: 15,
    cogsRatioPct: 15,
    marginFloorPct: 76,
    contractTermMonths: 24,
    paymentTerms: 'NET_60',
    upfrontPrepaymentPct: 25,
    daysToQuarterClose: 6,
    slaTargetDays: 5,
    accountExecutive: {
      accountId: 'acc-ae-jordan',
      displayName: 'Jordan Mercer',
      role: 'Enterprise Account Executive',
      teamId: 'tg:team:na-ent-sales',
      teamName: 'North America Enterprise Sales',
      graphNodeId: 'tg:user:acc-ae-jordan'
    },
    candidateApprovers: APPROVER_POOL,
    legalPlaybook: {
      playbookId: 'CONF-LEG-104',
      playbookTitle: 'Enterprise SaaS MSA Fallback Playbook v4.2',
      liabilityCap: 'GT_12M_OR_3X',
      uncappedIpIndemnity: false,
      autoRenewalOptOut: false,
      gdprResidencyRequired: false,
      gdprResidencyApproved: true,
      openRedlineCount: 1,
      summaryNote: 'Customer counsel requested 3x ARR super-cap; standard fallback is 2x ARR.'
    },
    financeProfile: {
      creditApproved: true,
      creditLimitUsd: 1200000,
      creditTier: 'PRIME',
      billingSchedule: 'ANNUAL_UPFRONT',
      financeNote: 'Dun & Bradstreet Prime rating cleared; awaiting Finance Controller Net-60 signoff.'
    },
    infoSec: {
      soc2Type2DocId: 'CONF-SEC-201',
      soc2Type2Verified: true,
      dpaDocId: 'CONF-SEC-204',
      dpaSigned: true,
      sigLiteDocId: 'CONF-SEC-209',
      sigLiteCompleted: true
    },
    quorum: {
      salesVpSigned: true,
      salesVpActor: APPROVER_POOL[0],
      legalCounselSigned: false,
      legalCounselActor: null,
      financeControllerSigned: false,
      financeControllerActor: null,
      aeSelfApprovalAttempted: false
    },
    initialLedgerSeed: [
      {
        seq: 1,
        timestampIso: '2026-12-01T14:20:00.000Z',
        verdict: 'DESK_REVIEW',
        signerId: 'acc-desk-nina',
        signerName: 'Nina Patel',
        signerRole: 'Deal Desk Director',
        rationale:
          'Initial commercial intake cleared Sales VP discount band; routed to Legal for 2x ARR cap fallback and Finance for Net-60 carry review.'
      }
    ]
  },
  {
    dealId: 'DEAL-819',
    jiraIssueKey: 'DEAL-819',
    projectKey: 'DEAL',
    quarter: 'FY26-Q4',
    accountName: 'Helios Logistics',
    industry: 'Global Freight & Cold-Chain',
    dealSummary:
      'Strategic 36-month fleet telemetry expansion with Net-90 terms, deep 28% discount, and uncapped IP indemnity redline.',
    listArrUsd: 920000,
    discountPct: 28,
    standardDiscountCapPct: 15,
    cogsRatioPct: 16,
    marginFloorPct: 76,
    contractTermMonths: 36,
    paymentTerms: 'NET_90',
    upfrontPrepaymentPct: 10,
    daysToQuarterClose: 3,
    slaTargetDays: 5,
    accountExecutive: {
      accountId: 'acc-ae-devon',
      displayName: 'Devon Brooks',
      role: 'Strategic Account Executive',
      teamId: 'tg:team:strat-sales',
      teamName: 'Strategic Accounts East',
      graphNodeId: 'tg:user:acc-ae-devon'
    },
    candidateApprovers: APPROVER_POOL,
    legalPlaybook: {
      playbookId: 'CONF-LEG-108',
      playbookTitle: 'Strategic Indemnity & Liability Escalation Standard',
      liabilityCap: 'UNLIMITED',
      uncappedIpIndemnity: true,
      autoRenewalOptOut: true,
      gdprResidencyRequired: true,
      gdprResidencyApproved: false,
      openRedlineCount: 3,
      summaryNote:
        'Procurement demands unlimited liability and uncapped IP indemnity; direct violation of CONF-LEG-108.'
    },
    financeProfile: {
      creditApproved: false,
      creditLimitUsd: 1500000,
      creditTier: 'WATCHLIST',
      billingSchedule: 'QUARTERLY',
      financeNote:
        'Net-90 terms with 10% upfront creates 2.88% DSO working-capital drag; credit review open.'
    },
    infoSec: {
      soc2Type2DocId: 'CONF-SEC-201',
      soc2Type2Verified: true,
      dpaDocId: 'CONF-SEC-204',
      dpaSigned: false,
      sigLiteDocId: 'CONF-SEC-209',
      sigLiteCompleted: true
    },
    quorum: {
      salesVpSigned: false,
      salesVpActor: null,
      legalCounselSigned: false,
      legalCounselActor: null,
      financeControllerSigned: false,
      financeControllerActor: null,
      aeSelfApprovalAttempted: true
    },
    initialLedgerSeed: [
      {
        seq: 1,
        timestampIso: '2026-12-01T18:05:00.000Z',
        verdict: 'EXEC_ESCALATE',
        signerId: 'acc-desk-nina',
        signerName: 'Nina Patel',
        signerRole: 'Deal Desk Director',
        rationale:
          'Automated gate blocked AE self-approval attempt by Devon Brooks on 28% discount / Net-90 terms; escalated to CFO & GC.'
      }
    ]
  },
  {
    dealId: 'DEAL-842',
    jiraIssueKey: 'DEAL-842',
    projectKey: 'DEAL',
    quarter: 'FY26-Q4',
    accountName: 'Kestrel FinServ',
    industry: 'Regional Banking & Capital Markets',
    dealSummary:
      '24-month compliance workflow deployment held pending EU GDPR residency addendum and countersigned DPA.',
    listArrUsd: 310000,
    discountPct: 14,
    standardDiscountCapPct: 15,
    cogsRatioPct: 14,
    marginFloorPct: 76,
    contractTermMonths: 24,
    paymentTerms: 'NET_30',
    upfrontPrepaymentPct: 50,
    daysToQuarterClose: 5,
    slaTargetDays: 5,
    accountExecutive: {
      accountId: 'acc-ae-priya',
      displayName: 'Priya Nair',
      role: 'Enterprise Account Executive',
      teamId: 'tg:team:emea-finserv',
      teamName: 'EMEA Financial Services Sales',
      graphNodeId: 'tg:user:acc-ae-priya'
    },
    candidateApprovers: APPROVER_POOL,
    legalPlaybook: {
      playbookId: 'CONF-LEG-112',
      playbookTitle: 'Financial Services GDPR & EU Residency Addendum',
      liabilityCap: '2x_ARR',
      uncappedIpIndemnity: false,
      autoRenewalOptOut: false,
      gdprResidencyRequired: true,
      gdprResidencyApproved: false,
      openRedlineCount: 1,
      summaryNote:
        'Commercial economics are clean, but Frankfurt region DPA & GDPR residency addendum await countersignature.'
    },
    financeProfile: {
      creditApproved: true,
      creditLimitUsd: 900000,
      creditTier: 'PRIME',
      billingSchedule: 'ANNUAL_UPFRONT',
      financeNote: 'Standard Net-30 with 50% Day-1 prepayment cleared.'
    },
    infoSec: {
      soc2Type2DocId: 'CONF-SEC-201',
      soc2Type2Verified: true,
      dpaDocId: 'CONF-SEC-215',
      dpaSigned: false,
      sigLiteDocId: 'CONF-SEC-209',
      sigLiteCompleted: true
    },
    quorum: {
      salesVpSigned: true,
      salesVpActor: APPROVER_POOL[0],
      legalCounselSigned: false,
      legalCounselActor: null,
      financeControllerSigned: true,
      financeControllerActor: APPROVER_POOL[2],
      aeSelfApprovalAttempted: false
    },
    initialLedgerSeed: [
      {
        seq: 1,
        timestampIso: '2026-12-01T11:45:00.000Z',
        verdict: 'DESK_REVIEW',
        signerId: 'acc-fin-marcus',
        signerName: 'Marcus Sterling',
        signerRole: 'Finance Controller',
        rationale:
          'Finance and Sales VP cleared Net-30 50% upfront economics; held in Desk Review until countersigned DPA (CONF-SEC-215) is attached.'
      }
    ]
  },
  {
    dealId: 'DEAL-855',
    jiraIssueKey: 'DEAL-855',
    projectKey: 'DEAL',
    quarter: 'FY26-Q4',
    accountName: 'Summit Media',
    industry: 'Digital Publishing & Streaming',
    dealSummary:
      'Clean 12-month standard enterprise renewal with 10% loyalty discount, Net-30 terms, and 100% upfront annual billing.',
    listArrUsd: 165000,
    discountPct: 10,
    standardDiscountCapPct: 15,
    cogsRatioPct: 13,
    marginFloorPct: 76,
    contractTermMonths: 12,
    paymentTerms: 'NET_30',
    upfrontPrepaymentPct: 100,
    daysToQuarterClose: 8,
    slaTargetDays: 5,
    accountExecutive: {
      accountId: 'acc-ae-jordan',
      displayName: 'Jordan Mercer',
      role: 'Enterprise Account Executive',
      teamId: 'tg:team:na-ent-sales',
      teamName: 'North America Enterprise Sales',
      graphNodeId: 'tg:user:acc-ae-jordan'
    },
    candidateApprovers: APPROVER_POOL,
    legalPlaybook: {
      playbookId: 'CONF-LEG-104',
      playbookTitle: 'Enterprise SaaS MSA Fallback Playbook v4.2',
      liabilityCap: '1x_ARR',
      uncappedIpIndemnity: false,
      autoRenewalOptOut: false,
      gdprResidencyRequired: false,
      gdprResidencyApproved: true,
      openRedlineCount: 0,
      summaryNote: 'Executed on standard DealDesk paper with zero MSA redlines.'
    },
    financeProfile: {
      creditApproved: true,
      creditLimitUsd: 600000,
      creditTier: 'PRIME',
      billingSchedule: 'ANNUAL_UPFRONT',
      financeNote: '100% upfront Net-30 invoice verified.'
    },
    infoSec: {
      soc2Type2DocId: 'CONF-SEC-201',
      soc2Type2Verified: true,
      dpaDocId: 'CONF-SEC-204',
      dpaSigned: true,
      sigLiteDocId: 'CONF-SEC-209',
      sigLiteCompleted: true
    },
    quorum: {
      salesVpSigned: true,
      salesVpActor: APPROVER_POOL[0],
      legalCounselSigned: true,
      legalCounselActor: APPROVER_POOL[1],
      financeControllerSigned: true,
      financeControllerActor: APPROVER_POOL[2],
      aeSelfApprovalAttempted: false
    },
    initialLedgerSeed: [
      {
        seq: 1,
        timestampIso: '2026-11-30T16:10:00.000Z',
        verdict: 'DEAL_APPROVED',
        signerId: 'acc-desk-nina',
        signerName: 'Nina Patel',
        signerRole: 'Deal Desk Director',
        rationale:
          'All 6 commercial, legal, finance, and InfoSec gates passed cleanly at 85.56% gross margin.'
      }
    ]
  }
];

export function cloneDeals(): DealRecord[] {
  return DEALDESK_FIXTURES.map((deal) => ({
    ...deal,
    accountExecutive: { ...deal.accountExecutive },
    candidateApprovers: deal.candidateApprovers.map((a) => ({ ...a })),
    legalPlaybook: { ...deal.legalPlaybook },
    financeProfile: { ...deal.financeProfile },
    infoSec: { ...deal.infoSec },
    quorum: {
      ...deal.quorum,
      salesVpActor: deal.quorum.salesVpActor ? { ...deal.quorum.salesVpActor } : null,
      legalCounselActor: deal.quorum.legalCounselActor
        ? { ...deal.quorum.legalCounselActor }
        : null,
      financeControllerActor: deal.quorum.financeControllerActor
        ? { ...deal.quorum.financeControllerActor }
        : null
    },
    initialLedgerSeed: deal.initialLedgerSeed.map((s) => ({ ...s }))
  }));
}

export function buildInitialLedgers(deals: DealRecord[]): Record<string, ExecLedgerEntry[]> {
  const ledgers: Record<string, ExecLedgerEntry[]> = {};
  for (const deal of deals) {
    const baseEval = evaluateDealApproval(deal, []);
    ledgers[deal.dealId] = buildLedgerFromSeeds(deal, baseEval);
  }
  return ledgers;
}

export function findDealByKeyOrId(deals: DealRecord[], dealOrIssueKey?: string): DealRecord {
  const q = (dealOrIssueKey ?? '').trim().toUpperCase();
  if (!q) return deals[0];
  return (
    deals.find(
      (d) =>
        d.dealId.toUpperCase() === q ||
        d.jiraIssueKey.toUpperCase() === q ||
        d.accountName.toUpperCase().includes(q)
    ) ?? deals[0]
  );
}
