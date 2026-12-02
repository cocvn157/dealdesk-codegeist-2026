import type {
  ContractTermMonths,
  DealRecord,
  DealVerdict,
  ExecLedgerEntry,
  McpToolExecutionResult,
  McpToolName,
  PaymentTerms
} from '../types';
import { analyzeApprovalTopology } from './approvalTopology';
import { evaluateDealApproval } from './commercialGates';
import { appendExecSignoffEntry } from './dealPacket';
import { simulateQuoteMargin } from './quoteSimulator';

export interface McpRuntimeContext {
  deals: DealRecord[];
  ledgers: Record<string, ExecLedgerEntry[]>;
  nowIso?: string;
}

function resolveDeal(deals: DealRecord[], dealOrIssueKey?: string): DealRecord {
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

export function dispatchMcpTool(
  tool: McpToolName,
  args: Record<string, unknown>,
  ctx: McpRuntimeContext
): McpToolExecutionResult {
  const nowIso = ctx.nowIso ?? new Date().toISOString();

  if (tool === 'evaluate-deal-approval') {
    const deal = resolveDeal(ctx.deals, String(args.dealOrIssueKey ?? ''));
    const ledger = ctx.ledgers[deal.dealId] ?? [];
    const evaluation = evaluateDealApproval(deal, ledger);
    const topology = analyzeApprovalTopology(deal, evaluation);

    const reasoningTrace = [
      `1. Loaded commercial record ${deal.dealId} (${deal.jiraIssueKey}) for ${deal.accountName} (${deal.quarter}, ${deal.daysToQuarterClose}d to close).`,
      `2. Computed SaaS economics: Net ARR $${evaluation.economics.netArrUsd.toLocaleString('en-US')}, Net TCV $${evaluation.economics.netTcvUsd.toLocaleString('en-US')}, Effective Gross Margin ${evaluation.economics.effectiveGrossMarginPct.toFixed(2)}% (DSO carry drag ${evaluation.economics.dsoCarryDragPct.toFixed(2)}%).`,
      `3. Cross-referenced Confluence Legal Playbook ${deal.legalPlaybook.playbookId} and InfoSec docs (${deal.infoSec.soc2Type2DocId}, ${deal.infoSec.dpaDocId}, ${deal.infoSec.sigLiteDocId}).`,
      `4. Verified Teamwork Graph quorum (${evaluation.teamworkGraphNodes.join(', ')}) and AE anti-self-approval guard (${topology.aeSelfApprovalGuardStatus}).`,
      `5. Finalized score ${evaluation.totalScore}/100 with verdict ${evaluation.verdict} across ${topology.bottlenecks.length} open bottleneck(s).`
    ];

    return {
      ok: true,
      tool,
      summary: `${deal.jiraIssueKey} (${deal.accountName}): ${evaluation.verdict} (${evaluation.totalScore}/100, Net ARR $${evaluation.economics.netArrUsd.toLocaleString('en-US')}, Margin ${evaluation.economics.effectiveGrossMarginPct.toFixed(2)}%).`,
      reasoningTrace,
      citations: {
        jiraKeys: [deal.jiraIssueKey],
        confluenceIds: evaluation.confluenceRefs,
        teamworkGraphNodes: evaluation.teamworkGraphNodes
      },
      data: {
        evaluation,
        topology: {
          criticalPathDays: topology.criticalPathDays,
          aeSelfApprovalGuardStatus: topology.aeSelfApprovalGuardStatus,
          bottlenecks: topology.bottlenecks
        }
      }
    };
  }

  if (tool === 'simulate-quote-margin') {
    const deal = resolveDeal(ctx.deals, String(args.dealOrIssueKey ?? ''));
    const ledger = ctx.ledgers[deal.dealId] ?? [];
    const rawTerm = Number(args.contractTermMonths);
    const contractTermMonths: ContractTermMonths | undefined =
      rawTerm === 12 || rawTerm === 24 || rawTerm === 36 ? rawTerm : undefined;
    const rawTerms = typeof args.paymentTerms === 'string' ? args.paymentTerms.toUpperCase() : '';
    const paymentTerms: PaymentTerms | undefined =
      rawTerms === 'NET_30' || rawTerms === 'NET_60' || rawTerms === 'NET_90'
        ? rawTerms
        : undefined;

    const result = simulateQuoteMargin(
      deal,
      {
        discountPct: typeof args.discountPct === 'number' ? args.discountPct : undefined,
        contractTermMonths,
        paymentTerms,
        upfrontPrepaymentPct:
          typeof args.upfrontPrepaymentPct === 'number' ? args.upfrontPrepaymentPct : undefined,
        capLiabilityAt2xArr: Boolean(args.capLiabilityAt2xArr),
        attachSignedDpa: Boolean(args.attachSignedDpa),
        assignFinanceController: Boolean(args.assignFinanceController),
        assignIndependentSalesVp: Boolean(args.assignIndependentSalesVp)
      },
      ledger
    );

    const reasoningTrace = [
      `1. Cloned ${deal.dealId} (${deal.jiraIssueKey}) immutably; baseline score ${result.baseline.totalScore}/100 (${result.baseline.verdict}).`,
      `2. Applied non-destructive quote adjustments: ${result.appliedAdjustments.length ? result.appliedAdjustments.join('; ') : 'baseline comparison'}.`,
      `3. Recomputed Net TCV $${result.simulated.economics.netTcvUsd.toLocaleString('en-US')} (delta ${result.deltas.netTcvDeltaUsd >= 0 ? '+' : ''}$${result.deltas.netTcvDeltaUsd.toLocaleString('en-US')}) and Day-1 Cash $${result.simulated.economics.day1CashUsd.toLocaleString('en-US')}.`,
      `4. Re-evaluated Confluence Legal (${deal.legalPlaybook.playbookId}), InfoSec (${deal.infoSec.dpaDocId}), and Teamwork Graph quorum (${result.simulated.teamworkGraphNodes.join(', ')}).`,
      `5. Simulated outcome: ${result.simulated.verdict} (${result.simulated.totalScore}/100, margin ${result.simulated.economics.effectiveGrossMarginPct.toFixed(2)}%, delta ${result.deltas.scoreDelta >= 0 ? '+' : ''}${result.deltas.scoreDelta} pts).`
    ];

    return {
      ok: true,
      tool,
      summary: `What-If on ${deal.jiraIssueKey}: ${result.baseline.verdict} (${result.baseline.totalScore}) -> ${result.simulated.verdict} (${result.simulated.totalScore}), Margin ${result.simulated.economics.effectiveGrossMarginPct.toFixed(2)}%, Day-1 Cash $${result.simulated.economics.day1CashUsd.toLocaleString('en-US')}.`,
      reasoningTrace,
      citations: {
        jiraKeys: [deal.jiraIssueKey],
        confluenceIds: result.simulated.confluenceRefs,
        teamworkGraphNodes: result.simulated.teamworkGraphNodes
      },
      data: { simulation: result }
    };
  }

  if (tool === 'audit-quarter-pipeline') {
    const filterKey = String(args.projectOrQuarterKey ?? 'DEAL').trim().toUpperCase();
    const verdictFilter =
      typeof args.verdictFilter === 'string' && args.verdictFilter.trim()
        ? (args.verdictFilter.trim().toUpperCase() as DealVerdict)
        : null;
    const maxRecords = Math.min(25, Math.max(1, Number(args.maxRecords ?? 10) || 10));

    const matchedDeals = ctx.deals.filter(
      (d) =>
        filterKey === 'ALL' ||
        filterKey === 'DEAL' ||
        d.projectKey.toUpperCase() === filterKey ||
        d.quarter.toUpperCase() === filterKey
    );
    const pool = matchedDeals.length > 0 ? matchedDeals : ctx.deals;

    const evaluated = pool
      .map((deal) => {
        const ev = evaluateDealApproval(deal, ctx.ledgers[deal.dealId] ?? []);
        return { deal, ev };
      })
      .filter((item) => (!verdictFilter ? true : item.ev.verdict === verdictFilter))
      .sort((a, b) => a.ev.totalScore - b.ev.totalScore)
      .slice(0, maxRecords);

    const totalNetArrUsd = evaluated.reduce((s, x) => s + x.ev.economics.netArrUsd, 0);
    const totalNetTcvUsd = evaluated.reduce((s, x) => s + x.ev.economics.netTcvUsd, 0);
    const escalatedCount = evaluated.filter((x) => x.ev.verdict === 'EXEC_ESCALATE').length;
    const reviewCount = evaluated.filter((x) => x.ev.verdict === 'DESK_REVIEW').length;

    const reasoningTrace = [
      `1. Scanned ${pool.length} deal(s) matching scope "${filterKey}"${verdictFilter ? ` with verdict filter ${verdictFilter}` : ''}.`,
      `2. Aggregated active Net ARR $${totalNetArrUsd.toLocaleString('en-US')} and Net TCV $${totalNetTcvUsd.toLocaleString('en-US')} across quarter pipeline.`,
      `3. Ranked pipeline holds by approval risk: ${escalatedCount} EXEC_ESCALATE, ${reviewCount} DESK_REVIEW.`,
      `4. Collected Confluence Legal/InfoSec evidence IDs and Teamwork Graph stakeholder blockers per deal.`,
      `5. Returned top ${evaluated.length} deal(s) ordered from highest escalation risk to approved.`
    ];

    return {
      ok: true,
      tool,
      summary: `Audited ${evaluated.length} quarter pipeline deal(s): $${totalNetArrUsd.toLocaleString('en-US')} Net ARR (${escalatedCount} escalated, ${reviewCount} desk review).`,
      reasoningTrace,
      citations: {
        jiraKeys: evaluated.map((x) => x.deal.jiraIssueKey),
        confluenceIds: Array.from(new Set(evaluated.flatMap((x) => x.ev.confluenceRefs))),
        teamworkGraphNodes: Array.from(new Set(evaluated.flatMap((x) => x.ev.teamworkGraphNodes)))
      },
      data: {
        scope: filterKey,
        totalNetArrUsd,
        totalNetTcvUsd,
        escalatedCount,
        reviewCount,
        deals: evaluated.map((x) => ({
          dealId: x.deal.dealId,
          jiraIssueKey: x.deal.jiraIssueKey,
          accountName: x.deal.accountName,
          quarter: x.deal.quarter,
          daysToQuarterClose: x.deal.daysToQuarterClose,
          netArrUsd: x.ev.economics.netArrUsd,
          netTcvUsd: x.ev.economics.netTcvUsd,
          effectiveGrossMarginPct: x.ev.economics.effectiveGrossMarginPct,
          totalScore: x.ev.totalScore,
          verdict: x.ev.verdict,
          blockers: x.ev.blockers
        }))
      }
    };
  }

  if (tool === 'record-exec-signoff') {
    const deal = resolveDeal(ctx.deals, String(args.dealOrIssueKey ?? ''));
    const existingLedger = ctx.ledgers[deal.dealId] ?? [];
    const evaluation = evaluateDealApproval(deal, existingLedger);
    const verdict = String(args.verdict ?? evaluation.verdict).toUpperCase() as DealVerdict;
    const signerId = String(args.signerId ?? '').trim();
    const signerName = String(args.signerName ?? '').trim();
    const signerRole = String(args.signerRole ?? 'Executive Approver').trim();
    const rationale = String(args.rationale ?? '').trim();

    const appended = appendExecSignoffEntry(deal, evaluation, existingLedger, {
      verdict,
      signerId,
      signerName,
      signerRole,
      rationale,
      timestampIso: nowIso
    });

    if (appended.ok) {
      ctx.ledgers[deal.dealId] = appended.ledger;
    }

    const reasoningTrace = [
      `1. Retrieved deal ${deal.dealId} (${deal.jiraIssueKey}) and verified existing ledger (${existingLedger.length} entry/entries).`,
      `2. Checked Teamwork Graph anti-self-approval rule against AE ${deal.accountExecutive.displayName} (${deal.accountExecutive.graphNodeId}).`,
      appended.ok
        ? `3. Validated independent signatory ${signerName} (${signerId}, ${signerRole}) for verdict ${verdict}.`
        : `3. Rejected signoff request: ${appended.error ?? 'validation error'}.`,
      `4. Linked Confluence evidence (${evaluation.confluenceRefs.join(', ')}) to commercial snapshot ($${evaluation.economics.netArrUsd.toLocaleString('en-US')} Net ARR, ${evaluation.economics.effectiveGrossMarginPct.toFixed(2)}% GM).`,
      appended.ok
        ? `5. Appended FIPS 180-4 SHA-256 chain entry #${appended.entry!.seq} (${appended.entry!.entryHash.slice(0, 16)}…).`
        : `5. Ledger unchanged; integrity status remains ${appended.verification.valid ? 'VALID' : 'TAMPERED'}.`
    ];

    return {
      ok: appended.ok,
      tool,
      summary: appended.ok
        ? `Recorded SHA-256 signoff #${appended.entry!.seq} (${verdict}) on ${deal.jiraIssueKey} by ${signerName}.`
        : `Signoff rejected on ${deal.jiraIssueKey}: ${appended.error}`,
      reasoningTrace,
      citations: {
        jiraKeys: [deal.jiraIssueKey],
        confluenceIds: evaluation.confluenceRefs,
        teamworkGraphNodes: [
          deal.accountExecutive.graphNodeId,
          `tg:user:${signerId || 'unknown'}`
        ]
      },
      data: {
        entry: appended.entry ?? null,
        verification: appended.verification
      },
      error: appended.error
    };
  }

  return {
    ok: false,
    tool,
    summary: `Unknown MCP tool: ${String(tool)}`,
    reasoningTrace: ['1. Unsupported tool key requested.'],
    citations: { jiraKeys: [], confluenceIds: [], teamworkGraphNodes: [] },
    data: {},
    error: `Unsupported MCP tool: ${String(tool)}`
  };
}
