import type {
  DealActor,
  DealRecord,
  ExecLedgerEntry,
  QuoteSimulationResult,
  WhatIfQuoteInput
} from '../types';
import { evaluateDealApproval } from './commercialGates';

function cloneDealRecord(deal: DealRecord): DealRecord {
  return {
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
  };
}

function pickCandidate(
  deal: DealRecord,
  roleKeyword: string,
  fallbackId: string,
  fallbackName: string,
  fallbackRole: string
): DealActor {
  const match = deal.candidateApprovers.find(
    (a) =>
      a.accountId !== deal.accountExecutive.accountId &&
      a.role.toLowerCase().includes(roleKeyword.toLowerCase())
  );
  if (match) {
    return { ...match };
  }
  return {
    accountId: fallbackId,
    displayName: fallbackName,
    role: fallbackRole,
    teamId: `tg:team:dealdesk-${roleKeyword.toLowerCase()}`,
    teamName: `DealDesk ${fallbackRole}`,
    graphNodeId: `tg:user:${fallbackId}`
  };
}

export function simulateQuoteMargin(
  deal: DealRecord,
  input: WhatIfQuoteInput,
  ledger: ExecLedgerEntry[] = []
): QuoteSimulationResult {
  const baseline = evaluateDealApproval(deal, ledger);
  const nextDeal = cloneDealRecord(deal);
  const appliedAdjustments: string[] = [];

  if (typeof input.discountPct === 'number' && !Number.isNaN(input.discountPct)) {
    const clamped = Math.min(50, Math.max(0, Number(input.discountPct.toFixed(2))));
    if (clamped !== deal.discountPct) {
      appliedAdjustments.push(`Discount adjusted from ${deal.discountPct}% to ${clamped}%`);
    }
    nextDeal.discountPct = clamped;
  }

  if (
    input.contractTermMonths === 12 ||
    input.contractTermMonths === 24 ||
    input.contractTermMonths === 36
  ) {
    if (input.contractTermMonths !== deal.contractTermMonths) {
      appliedAdjustments.push(
        `Contract term adjusted from ${deal.contractTermMonths} mo to ${input.contractTermMonths} mo`
      );
    }
    nextDeal.contractTermMonths = input.contractTermMonths;
  }

  if (
    input.paymentTerms === 'NET_30' ||
    input.paymentTerms === 'NET_60' ||
    input.paymentTerms === 'NET_90'
  ) {
    if (input.paymentTerms !== deal.paymentTerms) {
      appliedAdjustments.push(`Payment terms set from ${deal.paymentTerms} to ${input.paymentTerms}`);
    }
    nextDeal.paymentTerms = input.paymentTerms;
  }

  if (
    typeof input.upfrontPrepaymentPct === 'number' &&
    !Number.isNaN(input.upfrontPrepaymentPct)
  ) {
    const clampedUpfront = Math.min(100, Math.max(0, Math.round(input.upfrontPrepaymentPct)));
    if (clampedUpfront !== deal.upfrontPrepaymentPct) {
      appliedAdjustments.push(
        `Upfront prepayment changed from ${deal.upfrontPrepaymentPct}% to ${clampedUpfront}%`
      );
    }
    nextDeal.upfrontPrepaymentPct = clampedUpfront;
  }

  if (input.capLiabilityAt2xArr) {
    nextDeal.legalPlaybook.liabilityCap = '2x_ARR';
    nextDeal.legalPlaybook.uncappedIpIndemnity = false;
    nextDeal.legalPlaybook.openRedlineCount = 0;
    nextDeal.legalPlaybook.gdprResidencyApproved = true;
    nextDeal.quorum.legalCounselSigned = true;
    if (
      !nextDeal.quorum.legalCounselActor ||
      nextDeal.quorum.legalCounselActor.accountId === nextDeal.accountExecutive.accountId
    ) {
      nextDeal.quorum.legalCounselActor = pickCandidate(
        nextDeal,
        'Legal',
        'acc-legal-claire',
        'Claire Vance',
        'VP Legal Counsel'
      );
    }
    appliedAdjustments.push('Applied 2x ARR liability cap & Legal Counsel playbook signoff');
  }

  if (input.attachSignedDpa) {
    nextDeal.infoSec.dpaSigned = true;
    nextDeal.infoSec.soc2Type2Verified = true;
    nextDeal.infoSec.sigLiteCompleted = true;
    nextDeal.legalPlaybook.gdprResidencyApproved = true;
    appliedAdjustments.push('Attached countersigned DPA & verified InfoSec procurement artifacts');
  }

  if (input.assignFinanceController) {
    nextDeal.financeProfile.creditApproved = true;
    nextDeal.quorum.financeControllerSigned = true;
    if (
      !nextDeal.quorum.financeControllerActor ||
      nextDeal.quorum.financeControllerActor.accountId === nextDeal.accountExecutive.accountId
    ) {
      nextDeal.quorum.financeControllerActor = pickCandidate(
        nextDeal,
        'Finance',
        'acc-fin-marcus',
        'Marcus Sterling',
        'Finance Controller'
      );
    }
    appliedAdjustments.push('Assigned independent Finance Controller & credit clearance');
  }

  if (input.assignIndependentSalesVp) {
    nextDeal.quorum.aeSelfApprovalAttempted = false;
    nextDeal.quorum.salesVpSigned = true;
    nextDeal.quorum.salesVpActor = pickCandidate(
      nextDeal,
      'VP',
      'acc-vp-elena',
      'Elena Rostova',
      'SVP Commercial Sales'
    );
    appliedAdjustments.push('Cleared AE self-approval flag & assigned independent Sales VP signoff');
  }

  const simulated = evaluateDealApproval(nextDeal, ledger);

  return {
    dealId: deal.dealId,
    jiraIssueKey: deal.jiraIssueKey,
    accountName: deal.accountName,
    baseline,
    simulated,
    deltas: {
      scoreDelta: simulated.totalScore - baseline.totalScore,
      netArrDeltaUsd: simulated.economics.netArrUsd - baseline.economics.netArrUsd,
      netTcvDeltaUsd: simulated.economics.netTcvUsd - baseline.economics.netTcvUsd,
      effectiveMarginDeltaPct: Number(
        (
          simulated.economics.effectiveGrossMarginPct -
          baseline.economics.effectiveGrossMarginPct
        ).toFixed(2)
      ),
      day1CashDeltaUsd: simulated.economics.day1CashUsd - baseline.economics.day1CashUsd,
      dsoCarryDeltaUsd: simulated.economics.dsoCarryCostUsd - baseline.economics.dsoCarryCostUsd
    },
    appliedAdjustments
  };
}
