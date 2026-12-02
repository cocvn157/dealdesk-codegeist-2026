import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import { buildInitialLedgers, cloneDeals, findDealByKeyOrId } from '../data/fixtures';
import { analyzeApprovalTopology } from '../engine/approvalTopology';
import { evaluateDealApproval } from '../engine/commercialGates';
import {
  appendExecSignoffEntry,
  exportDealMemoAdf,
  verifyLedgerChain
} from '../engine/dealPacket';
import type {
  ApprovalTopologyAnalysis,
  DealEvaluation,
  DealRecord,
  DealVerdict,
  ExecLedgerEntry,
  LedgerVerificationResult,
  WorkspaceState
} from '../types';

const KVS_DEALS_KEY = 'dealdesk:deals:v1';
const ledgerStorageKey = (dealId: string): string => `dealdesk:ledger:${dealId}:v1`;

export async function loadDealsAndLedgers(): Promise<{
  deals: DealRecord[];
  ledgers: Record<string, ExecLedgerEntry[]>;
}> {
  let deals: DealRecord[] = cloneDeals();
  try {
    const storedDeals = await kvs.get<DealRecord[]>(KVS_DEALS_KEY);
    if (Array.isArray(storedDeals) && storedDeals.length > 0) {
      deals = storedDeals;
    } else {
      await kvs.set(KVS_DEALS_KEY, deals);
    }
  } catch {
    // Graceful fallback when executed outside Forge KVS runtime
  }

  const defaults = buildInitialLedgers(deals);
  const ledgers: Record<string, ExecLedgerEntry[]> = {};

  for (const deal of deals) {
    try {
      const stored = await kvs.get<ExecLedgerEntry[]>(ledgerStorageKey(deal.dealId));
      if (Array.isArray(stored) && stored.length > 0) {
        ledgers[deal.dealId] = stored;
      } else {
        ledgers[deal.dealId] = defaults[deal.dealId] ?? [];
        await kvs.set(ledgerStorageKey(deal.dealId), ledgers[deal.dealId]);
      }
    } catch {
      ledgers[deal.dealId] = defaults[deal.dealId] ?? [];
    }
  }

  return { deals, ledgers };
}

export async function enrichDealFromJiraContext(
  deal: DealRecord,
  issueKey?: string | null
): Promise<DealRecord> {
  if (!issueKey) return deal;
  try {
    const response = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}`, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) {
      return deal;
    }
    const issueJson = (await response.json()) as {
      key?: string;
      fields?: { summary?: string; project?: { key?: string } };
    };
    const summary = issueJson.fields?.summary;
    const projectKey = issueJson.fields?.project?.key;
    return {
      ...deal,
      jiraIssueKey: issueJson.key ?? deal.jiraIssueKey,
      projectKey: projectKey ?? deal.projectKey,
      dealSummary: summary ? `${summary} — ${deal.dealSummary}` : deal.dealSummary
    };
  } catch {
    return deal;
  }
}

export async function buildForgeWorkspaceState(options: {
  dealOrIssueKey?: string;
  issueKey?: string | null;
  projectKey?: string | null;
}): Promise<WorkspaceState> {
  const { deals, ledgers } = await loadDealsAndLedgers();
  const targetKey = options.dealOrIssueKey ?? options.issueKey ?? 'DEAL-804';
  const baseActive = findDealByKeyOrId(deals, targetKey);
  const enrichedActive = await enrichDealFromJiraContext(baseActive, options.issueKey);

  const resolvedDeals = deals.map((d) =>
    d.dealId === enrichedActive.dealId ? enrichedActive : d
  );

  const evaluations: Record<string, DealEvaluation> = {};
  const topologies: Record<string, ApprovalTopologyAnalysis> = {};
  const ledgerVerifications: Record<string, LedgerVerificationResult> = {};

  for (const deal of resolvedDeals) {
    const ledger = ledgers[deal.dealId] ?? [];
    const ev = evaluateDealApproval(deal, ledger);
    evaluations[deal.dealId] = ev;
    topologies[deal.dealId] = analyzeApprovalTopology(deal, ev);
    ledgerVerifications[deal.dealId] = verifyLedgerChain(ledger);
  }

  return {
    mode: 'forge-live',
    activeDealId: enrichedActive.dealId,
    activeIssueKey: options.issueKey ?? null,
    activeProjectKey: options.projectKey ?? null,
    deals: resolvedDeals,
    evaluations,
    topologies,
    ledgers,
    ledgerVerifications
  };
}

export async function persistExecSignoff(params: {
  dealOrIssueKey: string;
  verdict: DealVerdict;
  signerId: string;
  signerName: string;
  signerRole?: string;
  rationale: string;
  postJiraComment?: boolean;
}): Promise<{
  ok: boolean;
  error?: string;
  deal: DealRecord;
  ledger: ExecLedgerEntry[];
  verification: LedgerVerificationResult;
}> {
  const { deals, ledgers } = await loadDealsAndLedgers();
  const deal = findDealByKeyOrId(deals, params.dealOrIssueKey);
  const existingLedger = ledgers[deal.dealId] ?? [];
  const evaluation = evaluateDealApproval(deal, existingLedger);

  const result = appendExecSignoffEntry(deal, evaluation, existingLedger, {
    verdict: params.verdict,
    signerId: params.signerId,
    signerName: params.signerName,
    signerRole: params.signerRole,
    rationale: params.rationale
  });

  if (!result.ok) {
    return {
      ok: false,
      error: result.error,
      deal,
      ledger: existingLedger,
      verification: result.verification
    };
  }

  try {
    await kvs.set(ledgerStorageKey(deal.dealId), result.ledger);
  } catch {
    // Non-fatal in standalone test contexts
  }

  if (params.postJiraComment) {
    try {
      const updatedEval = evaluateDealApproval(deal, result.ledger);
      const updatedTopology = analyzeApprovalTopology(deal, updatedEval);
      const adfBody = exportDealMemoAdf(deal, updatedEval, updatedTopology, result.ledger);
      await api.asApp().requestJira(route`/rest/api/3/issue/${deal.jiraIssueKey}/comment`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ body: adfBody })
      });
    } catch {
      // Jira comment posting is best-effort when running without live Jira issue
    }
  }

  return {
    ok: true,
    deal,
    ledger: result.ledger,
    verification: result.verification
  };
}
