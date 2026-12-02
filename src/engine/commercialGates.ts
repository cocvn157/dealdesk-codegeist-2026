import type {
  CommercialGateResult,
  DealEconomics,
  DealEvaluation,
  DealRecord,
  DealVerdict,
  ExecLedgerEntry,
  GateStatus
} from '../types';

export function computeDealEconomics(deal: DealRecord): DealEconomics {
  const listArrUsd = Math.max(0, Math.round(deal.listArrUsd));
  const listTcvUsd = Math.round(listArrUsd * (deal.contractTermMonths / 12));
  const discountPct = Math.min(50, Math.max(0, Number(deal.discountPct.toFixed(2))));
  const netArrUsd = Math.round(listArrUsd * (1 - discountPct / 100));
  const netTcvUsd = Math.round(netArrUsd * (deal.contractTermMonths / 12));
  const cogsAnnualUsd = Math.round(listArrUsd * (deal.cogsRatioPct / 100));

  const dsoDays =
    deal.paymentTerms === 'NET_30' ? 30 : deal.paymentTerms === 'NET_60' ? 60 : 90;
  const upfrontFraction = Math.min(1, Math.max(0, deal.upfrontPrepaymentPct / 100));
  const deferredFraction = 1 - upfrontFraction;

  // Working-capital financing drag above standard Net-30 terms, offset by upfront prepayment
  const annualCarryRatePct =
    deal.paymentTerms === 'NET_30' ? 0 : deal.paymentTerms === 'NET_60' ? 1.4 : 3.2;
  const dsoCarryDragPct = Number((annualCarryRatePct * deferredFraction).toFixed(2));
  const dsoCarryCostUsd = Math.round(netArrUsd * (dsoCarryDragPct / 100));

  const rawGrossMarginPct =
    netArrUsd > 0 ? Number((((netArrUsd - cogsAnnualUsd) / netArrUsd) * 100).toFixed(2)) : 0;
  const effectiveGrossMarginPct = Number((rawGrossMarginPct - dsoCarryDragPct).toFixed(2));
  const day1CashUsd = Math.round(netTcvUsd * upfrontFraction);

  return {
    listArrUsd,
    listTcvUsd,
    discountPct,
    netArrUsd,
    netTcvUsd,
    cogsAnnualUsd,
    dsoDays,
    dsoCarryDragPct,
    dsoCarryCostUsd,
    rawGrossMarginPct,
    effectiveGrossMarginPct,
    day1CashUsd
  };
}

function hasLegalExceptions(deal: DealRecord): boolean {
  const lp = deal.legalPlaybook;
  return (
    lp.liabilityCap === 'GT_12M_OR_3X' ||
    lp.liabilityCap === 'UNLIMITED' ||
    lp.uncappedIpIndemnity ||
    lp.autoRenewalOptOut ||
    (lp.gdprResidencyRequired && !lp.gdprResidencyApproved) ||
    lp.openRedlineCount > 0
  );
}

export function isNonStandardDeal(deal: DealRecord, economics: DealEconomics): boolean {
  return (
    economics.discountPct > deal.standardDiscountCapPct ||
    deal.paymentTerms !== 'NET_30' ||
    hasLegalExceptions(deal) ||
    !deal.financeProfile.creditApproved
  );
}

export function evaluateDealApproval(
  deal: DealRecord,
  ledger: ExecLedgerEntry[] = []
): DealEvaluation {
  const economics = computeDealEconomics(deal);
  const nonStandard = isNonStandardDeal(deal, economics);
  const blockers: string[] = [];
  const recommendations: string[] = [];

  // Gate 1: Discount Band & Gross Margin Floor (25 pts)
  const gate1Findings: string[] = [];
  let gate1Points = 25;
  if (economics.discountPct > deal.standardDiscountCapPct) {
    const excess = economics.discountPct - deal.standardDiscountCapPct;
    const penalty = Math.min(12, Math.ceil(excess * 0.9));
    gate1Points -= penalty;
    gate1Findings.push(
      `Blended discount ${economics.discountPct.toFixed(1)}% exceeds ${deal.standardDiscountCapPct.toFixed(1)}% AE band (-${penalty} pts).`
    );
  } else {
    gate1Findings.push(
      `Discount ${economics.discountPct.toFixed(1)}% is within standard ${deal.standardDiscountCapPct.toFixed(1)}% AE authority.`
    );
  }

  if (economics.effectiveGrossMarginPct < deal.marginFloorPct) {
    const gap = deal.marginFloorPct - economics.effectiveGrossMarginPct;
    const penalty = gap >= 4 ? 13 : Math.min(10, Math.ceil(gap * 2));
    gate1Points -= penalty;
    gate1Findings.push(
      `Effective gross margin ${economics.effectiveGrossMarginPct.toFixed(2)}% falls below ${deal.marginFloorPct.toFixed(1)}% floor after ${economics.dsoCarryDragPct.toFixed(2)}% DSO carry (-${penalty} pts).`
    );
    blockers.push(
      `Gross margin ${economics.effectiveGrossMarginPct.toFixed(2)}% below ${deal.marginFloorPct.toFixed(1)}% floor.`
    );
    recommendations.push(
      `Reduce discount toward ${deal.standardDiscountCapPct}% or increase upfront prepayment to lift effective margin.`
    );
  } else {
    gate1Findings.push(
      `Effective gross margin ${economics.effectiveGrossMarginPct.toFixed(2)}% clears ${deal.marginFloorPct.toFixed(1)}% floor (DSO carry ${economics.dsoCarryDragPct.toFixed(2)}%).`
    );
  }

  if (economics.dsoCarryDragPct > 1.5) {
    gate1Points = Math.max(0, gate1Points - 3);
    gate1Findings.push(
      `${deal.paymentTerms} with ${deal.upfrontPrepaymentPct}% upfront adds $${economics.dsoCarryCostUsd.toLocaleString('en-US')} annual DSO carry cost (-3 pts).`
    );
  }
  gate1Points = Math.max(0, gate1Points);
  const gate1Status: GateStatus =
    economics.effectiveGrossMarginPct < deal.marginFloorPct - 4
      ? 'BLOCKED'
      : gate1Points >= 20
        ? 'PASS'
        : 'REVIEW';

  // Gate 2: Legal Redlines & MSA Clause Risk (20 pts)
  const lp = deal.legalPlaybook;
  const gate2Findings: string[] = [];
  let gate2Points = 20;

  if (lp.liabilityCap === 'UNLIMITED') {
    gate2Points -= 10;
    gate2Findings.push('Unlimited liability clause violates Confluence Legal Playbook cap (-10 pts).');
    blockers.push(`Unlimited liability exception on ${lp.playbookId}.`);
    recommendations.push(`Cap aggregate liability at 2x ARR per ${lp.playbookId}.`);
  } else if (lp.liabilityCap === 'GT_12M_OR_3X') {
    gate2Points -= 6;
    gate2Findings.push('Liability cap >12 months / 3x ARR requires Legal Counsel fallback (-6 pts).');
    recommendations.push(`Step liability cap down to 2x ARR under ${lp.playbookId}.`);
  } else {
    gate2Findings.push(`Liability cap (${lp.liabilityCap.replace('_', ' ')}) complies with ${lp.playbookId}.`);
  }

  if (lp.uncappedIpIndemnity) {
    gate2Points -= 7;
    gate2Findings.push('Uncapped IP indemnity redline remains open (-7 pts).');
    blockers.push('Uncapped IP indemnity redline requires GC/VP escalation.');
  }

  if (lp.autoRenewalOptOut) {
    gate2Points -= 3;
    gate2Findings.push('Customer requested non-standard auto-renewal opt-out (-3 pts).');
  }

  if (lp.gdprResidencyRequired && !lp.gdprResidencyApproved) {
    gate2Points -= 5;
    gate2Findings.push('EU GDPR data residency addendum awaiting Legal signoff (-5 pts).');
    blockers.push('GDPR residency addendum not yet approved.');
  }

  if (lp.openRedlineCount > 0) {
    const redlinePenalty = Math.min(4, lp.openRedlineCount * 2);
    gate2Points -= redlinePenalty;
    gate2Findings.push(`${lp.openRedlineCount} open MSA redline(s) tracked against ${lp.playbookId} (-${redlinePenalty} pts).`);
  }
  gate2Points = Math.max(0, gate2Points);
  const gate2Status: GateStatus =
    lp.uncappedIpIndemnity || lp.liabilityCap === 'UNLIMITED'
      ? 'BLOCKED'
      : gate2Points >= 16
        ? 'PASS'
        : 'REVIEW';

  // Gate 3: Finance Credit & Multi-Year Billing (15 pts)
  const fp = deal.financeProfile;
  const gate3Findings: string[] = [];
  let gate3Points = 15;

  if (!fp.creditApproved) {
    gate3Points -= 6;
    gate3Findings.push(`Credit check pending (${fp.creditTier} tier, limit $${fp.creditLimitUsd.toLocaleString('en-US')}) (-6 pts).`);
    blockers.push('Finance credit approval is pending.');
    recommendations.push('Complete Finance Controller credit clearance or collect >=50% upfront prepayment.');
  } else {
    gate3Findings.push(`Credit approved (${fp.creditTier} tier, limit $${fp.creditLimitUsd.toLocaleString('en-US')}).`);
  }

  if (deal.paymentTerms === 'NET_90') {
    gate3Points -= 6;
    gate3Findings.push('Net-90 extended payment terms trigger working-capital exception (-6 pts).');
    recommendations.push('Negotiate Net-30 or Net-60 payment terms to eliminate DSO working-capital drag.');
  } else if (deal.paymentTerms === 'NET_60') {
    gate3Points -= 3;
    gate3Findings.push('Net-60 payment terms require Deal Desk / Finance review (-3 pts).');
  } else {
    gate3Findings.push('Standard Net-30 payment terms satisfied.');
  }

  if (deal.upfrontPrepaymentPct < 25) {
    gate3Points -= 3;
    gate3Findings.push(`Upfront prepayment ${deal.upfrontPrepaymentPct}% is below 25% multi-year floor (-3 pts).`);
  } else {
    gate3Findings.push(`Day-1 upfront prepayment set to ${deal.upfrontPrepaymentPct}% ($${economics.day1CashUsd.toLocaleString('en-US')}).`);
  }
  gate3Points = Math.max(0, gate3Points);
  const gate3Status: GateStatus =
    deal.paymentTerms === 'NET_90' && !fp.creditApproved
      ? 'BLOCKED'
      : gate3Points >= 12
        ? 'PASS'
        : 'REVIEW';

  // Gate 4: InfoSec & Procurement Artifacts (15 pts)
  const sec = deal.infoSec;
  const gate4Findings: string[] = [];
  let gate4Points = 0;

  if (sec.soc2Type2Verified) {
    gate4Points += 5;
    gate4Findings.push(`SOC 2 Type II report verified (${sec.soc2Type2DocId}).`);
  } else {
    gate4Findings.push(`SOC 2 Type II packet missing (${sec.soc2Type2DocId}).`);
    blockers.push(`Missing SOC 2 Type II verification (${sec.soc2Type2DocId}).`);
  }

  if (sec.dpaSigned) {
    gate4Points += 5;
    gate4Findings.push(`Signed DPA on file (${sec.dpaDocId}).`);
  } else {
    gate4Findings.push(`Countersigned DPA hold active (${sec.dpaDocId}).`);
    blockers.push(`Countersigned DPA missing (${sec.dpaDocId}).`);
    recommendations.push(`Attach countersigned DPA (${sec.dpaDocId}) prior to execution.`);
  }

  if (sec.sigLiteCompleted) {
    gate4Points += 5;
    gate4Findings.push(`SIG-Lite security questionnaire completed (${sec.sigLiteDocId}).`);
  } else {
    gate4Findings.push(`SIG-Lite questionnaire incomplete (${sec.sigLiteDocId}).`);
    blockers.push(`SIG-Lite security questionnaire incomplete (${sec.sigLiteDocId}).`);
  }
  const gate4Status: GateStatus =
    gate4Points === 15 ? 'PASS' : gate4Points >= 10 ? 'REVIEW' : 'BLOCKED';

  // Gate 5: Teamwork Graph Cross-Functional Signoff Quorum (15 pts)
  const q = deal.quorum;
  const needsSalesVp = economics.discountPct > deal.standardDiscountCapPct || economics.netTcvUsd >= 500_000;
  const needsLegal = hasLegalExceptions(deal);
  const needsFinance = deal.paymentTerms !== 'NET_30' || deal.upfrontPrepaymentPct < 50 || !fp.creditApproved;

  const vpSameAsAe =
    q.salesVpActor !== null && q.salesVpActor.accountId === deal.accountExecutive.accountId;
  const legalSameAsAe =
    q.legalCounselActor !== null && q.legalCounselActor.accountId === deal.accountExecutive.accountId;
  const finSameAsAe =
    q.financeControllerActor !== null &&
    q.financeControllerActor.accountId === deal.accountExecutive.accountId;

  const aeSelfApprovalBlocked =
    nonStandard && (q.aeSelfApprovalAttempted || vpSameAsAe || legalSameAsAe || finSameAsAe);

  const gate5Findings: string[] = [];
  let gate5Points = 15;

  if (aeSelfApprovalBlocked) {
    gate5Points = 0;
    gate5Findings.push(
      `AE self-approval strictly blocked: ${deal.accountExecutive.displayName} (${deal.accountExecutive.graphNodeId}) cannot approve non-standard discount or terms.`
    );
    blockers.push(
      `Anti-self-approval violation: AE ${deal.accountExecutive.displayName} attempted self-approval on non-standard deal.`
    );
    recommendations.push(
      'Route approval through independent Sales VP, Legal Counsel, and Finance Controller in Teamwork Graph.'
    );
  } else {
    if (needsSalesVp && !q.salesVpSigned) {
      gate5Points -= 5;
      gate5Findings.push('Sales VP Teamwork Graph signoff required for discount/TCV tier (-5 pts).');
      recommendations.push('Obtain Sales VP signoff in Teamwork Graph.');
    } else if (q.salesVpSigned && q.salesVpActor) {
      gate5Findings.push(`Sales VP signed: ${q.salesVpActor.displayName} (${q.salesVpActor.graphNodeId}).`);
    }

    if (needsLegal && !q.legalCounselSigned) {
      gate5Points -= 5;
      gate5Findings.push('Legal Counsel Teamwork Graph signoff required for MSA redlines (-5 pts).');
      recommendations.push('Assign Legal Counsel review for open playbook exceptions.');
    } else if (q.legalCounselSigned && q.legalCounselActor) {
      gate5Findings.push(`Legal Counsel signed: ${q.legalCounselActor.displayName} (${q.legalCounselActor.graphNodeId}).`);
    }

    if (needsFinance && !q.financeControllerSigned) {
      gate5Points -= 5;
      gate5Findings.push('Finance Controller Teamwork Graph signoff required for payment/credit terms (-5 pts).');
      recommendations.push('Assign Finance Controller signoff for Net-60/90 or credit variance.');
    } else if (q.financeControllerSigned && q.financeControllerActor) {
      gate5Findings.push(
        `Finance Controller signed: ${q.financeControllerActor.displayName} (${q.financeControllerActor.graphNodeId}).`
      );
    }

    if (gate5Findings.length === 0) {
      gate5Findings.push('Standard commercial terms require no cross-functional exception quorum.');
    }
  }
  gate5Points = Math.max(0, gate5Points);
  const gate5Status: GateStatus = aeSelfApprovalBlocked
    ? 'BLOCKED'
    : gate5Points === 15
      ? 'PASS'
      : 'REVIEW';

  // Gate 6: Quarter-End Close SLA & Executive Audit Trail (10 pts)
  const gate6Findings: string[] = [];
  let gate6Points = 10;

  if (deal.daysToQuarterClose <= 3 && blockers.length > 0) {
    gate6Points -= 4;
    gate6Findings.push(
      `Quarter close in ${deal.daysToQuarterClose} day(s) with unresolved blockers compresses SLA (-4 pts).`
    );
  } else {
    gate6Findings.push(
      `${deal.daysToQuarterClose} day(s) remaining in ${deal.quarter} (SLA target ${deal.slaTargetDays}d).`
    );
  }

  const hasValidLedgerEntry = ledger.some(
    (entry) => !(nonStandard && entry.signerId === deal.accountExecutive.accountId)
  );
  if (!hasValidLedgerEntry) {
    gate6Points -= 4;
    gate6Findings.push('No independent executive attestation recorded in SHA-256 ledger yet (-4 pts).');
  } else {
    gate6Findings.push(
      `${ledger.length} hash-chained ledger attestation(s) recorded in @forge/kvs.`
    );
  }
  gate6Points = Math.max(0, gate6Points);
  const gate6Status: GateStatus =
    gate6Points >= 8 ? 'PASS' : gate6Points >= 5 ? 'REVIEW' : 'BLOCKED';

  const gates: CommercialGateResult[] = [
    {
      gateKey: 'MARGIN_AND_DISCOUNT',
      gateName: 'Discount Band & Gross Margin Floor',
      maxPoints: 25,
      points: gate1Points,
      status: gate1Status,
      findings: gate1Findings,
      evidenceRefs: [deal.jiraIssueKey]
    },
    {
      gateKey: 'LEGAL_MSA_REDLINES',
      gateName: 'Legal Redlines & MSA Clause Risk',
      maxPoints: 20,
      points: gate2Points,
      status: gate2Status,
      findings: gate2Findings,
      evidenceRefs: [lp.playbookId]
    },
    {
      gateKey: 'FINANCE_CREDIT_BILLING',
      gateName: 'Finance Credit & Multi-Year Billing',
      maxPoints: 15,
      points: gate3Points,
      status: gate3Status,
      findings: gate3Findings,
      evidenceRefs: [deal.jiraIssueKey, `CREDIT-${fp.creditTier}`]
    },
    {
      gateKey: 'INFOSEC_PROCUREMENT',
      gateName: 'InfoSec & Procurement Artifacts',
      maxPoints: 15,
      points: gate4Points,
      status: gate4Status,
      findings: gate4Findings,
      evidenceRefs: [sec.soc2Type2DocId, sec.dpaDocId, sec.sigLiteDocId]
    },
    {
      gateKey: 'TEAMWORK_QUORUM',
      gateName: 'Teamwork Graph Signoff Quorum',
      maxPoints: 15,
      points: gate5Points,
      status: gate5Status,
      findings: gate5Findings,
      evidenceRefs: [
        deal.accountExecutive.graphNodeId,
        ...(q.salesVpActor ? [q.salesVpActor.graphNodeId] : []),
        ...(q.legalCounselActor ? [q.legalCounselActor.graphNodeId] : []),
        ...(q.financeControllerActor ? [q.financeControllerActor.graphNodeId] : [])
      ]
    },
    {
      gateKey: 'QUARTER_SLA_AUDIT',
      gateName: 'Quarter-End Close SLA & Audit Trail',
      maxPoints: 10,
      points: gate6Points,
      status: gate6Status,
      findings: gate6Findings,
      evidenceRefs: [`LEDGER-${deal.dealId}`]
    }
  ];

  const totalScore = gates.reduce((sum, g) => sum + g.points, 0);

  let verdict: DealVerdict;
  const criticalEscalation =
    aeSelfApprovalBlocked ||
    lp.uncappedIpIndemnity ||
    lp.liabilityCap === 'UNLIMITED' ||
    economics.effectiveGrossMarginPct < deal.marginFloorPct - 4 ||
    (deal.paymentTerms === 'NET_90' && !q.financeControllerSigned) ||
    totalScore < 55;

  const missingRequiredQuorum =
    (needsSalesVp && !q.salesVpSigned) ||
    (needsLegal && !q.legalCounselSigned) ||
    (needsFinance && !q.financeControllerSigned);

  if (criticalEscalation) {
    verdict = 'EXEC_ESCALATE';
  } else if (
    totalScore >= 85 &&
    !missingRequiredQuorum &&
    sec.soc2Type2Verified &&
    sec.dpaSigned &&
    sec.sigLiteCompleted &&
    economics.effectiveGrossMarginPct >= deal.marginFloorPct &&
    !(lp.gdprResidencyRequired && !lp.gdprResidencyApproved)
  ) {
    verdict = 'DEAL_APPROVED';
  } else {
    verdict = 'DESK_REVIEW';
  }

  const confluenceRefs = Array.from(
    new Set([lp.playbookId, sec.soc2Type2DocId, sec.dpaDocId, sec.sigLiteDocId])
  );
  const teamworkGraphNodes = Array.from(
    new Set([
      deal.accountExecutive.graphNodeId,
      deal.accountExecutive.teamId,
      ...(q.salesVpActor ? [q.salesVpActor.graphNodeId, q.salesVpActor.teamId] : []),
      ...(q.legalCounselActor ? [q.legalCounselActor.graphNodeId, q.legalCounselActor.teamId] : []),
      ...(q.financeControllerActor
        ? [q.financeControllerActor.graphNodeId, q.financeControllerActor.teamId]
        : [])
    ])
  );

  return {
    dealId: deal.dealId,
    jiraIssueKey: deal.jiraIssueKey,
    accountName: deal.accountName,
    quarter: deal.quarter,
    totalScore,
    verdict,
    economics,
    aeSelfApprovalBlocked,
    isNonStandardDeal: nonStandard,
    gates,
    blockers,
    recommendations,
    confluenceRefs,
    teamworkGraphNodes
  };
}
