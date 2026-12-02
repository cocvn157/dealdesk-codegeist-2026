import { dispatchMcpTool } from '../engine/mcpWorkbench';
import { loadDealsAndLedgers, persistExecSignoff } from '../services/forgeDataService';
import type { DealVerdict } from '../types';

function extractPayload(event: unknown): Record<string, unknown> {
  if (!event || typeof event !== 'object') return {};
  const obj = event as Record<string, unknown>;
  if (obj.payload && typeof obj.payload === 'object') {
    return obj.payload as Record<string, unknown>;
  }
  return obj;
}

export async function evaluateDealApprovalAction(event: unknown) {
  const args = extractPayload(event);
  const { deals, ledgers } = await loadDealsAndLedgers();
  return dispatchMcpTool('evaluate-deal-approval', args, { deals, ledgers });
}

export async function simulateQuoteMarginAction(event: unknown) {
  const args = extractPayload(event);
  const { deals, ledgers } = await loadDealsAndLedgers();
  return dispatchMcpTool('simulate-quote-margin', args, { deals, ledgers });
}

export async function auditQuarterPipelineAction(event: unknown) {
  const args = extractPayload(event);
  const { deals, ledgers } = await loadDealsAndLedgers();
  return dispatchMcpTool('audit-quarter-pipeline', args, { deals, ledgers });
}

export async function recordExecSignoffAction(event: unknown) {
  const args = extractPayload(event);
  const { deals, ledgers } = await loadDealsAndLedgers();
  const persisted = await persistExecSignoff({
    dealOrIssueKey: String(args.dealOrIssueKey ?? 'DEAL-804'),
    verdict: String(args.verdict ?? 'DESK_REVIEW').toUpperCase() as DealVerdict,
    signerId: String(args.signerId ?? ''),
    signerName: String(args.signerName ?? ''),
    signerRole: typeof args.signerRole === 'string' ? args.signerRole : 'Executive Approver',
    rationale: String(args.rationale ?? ''),
    postJiraComment: Boolean(args.postJiraComment)
  });

  if (!persisted.ok) {
    return dispatchMcpTool('record-exec-signoff', args, { deals, ledgers });
  }

  ledgers[persisted.deal.dealId] = persisted.ledger;
  return dispatchMcpTool('evaluate-deal-approval', { dealOrIssueKey: persisted.deal.dealId }, {
    deals,
    ledgers
  });
}
