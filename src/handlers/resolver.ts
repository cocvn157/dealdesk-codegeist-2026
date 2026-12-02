import Resolver from '@forge/resolver';
import { findDealByKeyOrId } from '../data/fixtures';
import { analyzeApprovalTopology } from '../engine/approvalTopology';
import { evaluateDealApproval } from '../engine/commercialGates';
import { exportDealMemoAdf, exportDealMemoMarkdown } from '../engine/dealPacket';
import { dispatchMcpTool } from '../engine/mcpWorkbench';
import { simulateQuoteMargin } from '../engine/quoteSimulator';
import {
  buildForgeWorkspaceState,
  loadDealsAndLedgers,
  persistExecSignoff
} from '../services/forgeDataService';
import type { DealVerdict, McpToolName, WhatIfQuoteInput } from '../types';

const resolver = new Resolver();

resolver.define('getWorkspaceState', async (req) => {
  const payload = (req.payload ?? {}) as { dealOrIssueKey?: string };
  const ctx = (req.context ?? {}) as {
    extension?: {
      issue?: { key?: string };
      project?: { key?: string };
    };
  };
  const issueKey = ctx.extension?.issue?.key ?? null;
  const projectKey = ctx.extension?.project?.key ?? null;

  return buildForgeWorkspaceState({
    dealOrIssueKey: payload.dealOrIssueKey,
    issueKey,
    projectKey
  });
});

resolver.define('simulateQuote', async (req) => {
  const payload = (req.payload ?? {}) as {
    dealOrIssueKey?: string;
    simulation?: WhatIfQuoteInput;
  };
  const { deals, ledgers } = await loadDealsAndLedgers();
  const deal = findDealByKeyOrId(deals, payload.dealOrIssueKey);
  const ledger = ledgers[deal.dealId] ?? [];
  return simulateQuoteMargin(deal, payload.simulation ?? {}, ledger);
});

resolver.define('runMcpTool', async (req) => {
  const payload = (req.payload ?? {}) as {
    tool?: McpToolName;
    args?: Record<string, unknown>;
  };
  const { deals, ledgers } = await loadDealsAndLedgers();
  const tool = payload.tool ?? 'evaluate-deal-approval';
  if (tool === 'record-exec-signoff') {
    const args = payload.args ?? {};
    const persisted = await persistExecSignoff({
      dealOrIssueKey: String(args.dealOrIssueKey ?? 'DEAL-804'),
      verdict: String(args.verdict ?? 'DESK_REVIEW').toUpperCase() as DealVerdict,
      signerId: String(args.signerId ?? ''),
      signerName: String(args.signerName ?? ''),
      signerRole: typeof args.signerRole === 'string' ? args.signerRole : undefined,
      rationale: String(args.rationale ?? ''),
      postJiraComment: Boolean(args.postJiraComment)
    });
    if (!persisted.ok) {
      return dispatchMcpTool('record-exec-signoff', args, { deals, ledgers });
    }
    ledgers[persisted.deal.dealId] = persisted.ledger;
    return {
      ok: true,
      tool,
      summary: `Persisted SHA-256 signoff #${persisted.ledger[persisted.ledger.length - 1]?.seq ?? 1} on ${persisted.deal.jiraIssueKey}.`,
      reasoningTrace: [
        `1. Loaded deal ${persisted.deal.dealId} (${persisted.deal.jiraIssueKey}).`,
        `2. Verified Teamwork Graph anti-self-approval against ${persisted.deal.accountExecutive.graphNodeId}.`,
        `3. Recorded signoff into @forge/kvs ledger (${persisted.verification.entryCount} entries).`,
        `4. Verified FIPS 180-4 SHA-256 chain integrity: ${persisted.verification.latestHash.slice(0, 16)}….`,
        '5. Returned persisted executive audit status.'
      ],
      citations: {
        jiraKeys: [persisted.deal.jiraIssueKey],
        confluenceIds: [persisted.deal.legalPlaybook.playbookId, persisted.deal.infoSec.dpaDocId],
        teamworkGraphNodes: [persisted.deal.accountExecutive.graphNodeId]
      },
      data: {
        verification: persisted.verification,
        ledger: persisted.ledger
      }
    };
  }
  return dispatchMcpTool(tool, payload.args ?? {}, { deals, ledgers });
});

resolver.define('recordSignoff', async (req) => {
  const payload = (req.payload ?? {}) as {
    dealOrIssueKey: string;
    verdict: DealVerdict;
    signerId: string;
    signerName: string;
    signerRole?: string;
    rationale: string;
    postJiraComment?: boolean;
  };
  const persisted = await persistExecSignoff(payload);
  return {
    ok: persisted.ok,
    error: persisted.error,
    ledger: persisted.ledger,
    verification: persisted.verification
  };
});

resolver.define('exportDealMemo', async (req) => {
  const payload = (req.payload ?? {}) as { dealOrIssueKey?: string };
  const { deals, ledgers } = await loadDealsAndLedgers();
  const deal = findDealByKeyOrId(deals, payload.dealOrIssueKey);
  const ledger = ledgers[deal.dealId] ?? [];
  const evaluation = evaluateDealApproval(deal, ledger);
  const topology = analyzeApprovalTopology(deal, evaluation);

  return {
    dealId: deal.dealId,
    markdown: exportDealMemoMarkdown(deal, evaluation, topology, ledger),
    adf: exportDealMemoAdf(deal, evaluation, topology, ledger)
  };
});

export const handler = resolver.getDefinitions();
