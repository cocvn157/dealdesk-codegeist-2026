import { buildInitialLedgers, cloneDeals, findDealByKeyOrId } from '../../src/data/fixtures';
import { analyzeApprovalTopology } from '../../src/engine/approvalTopology';
import { evaluateDealApproval } from '../../src/engine/commercialGates';
import {
  exportDealMemoAdf,
  exportDealMemoMarkdown,
  verifyLedgerChain
} from '../../src/engine/dealPacket';
import { dispatchMcpTool } from '../../src/engine/mcpWorkbench';
import { simulateQuoteMargin } from '../../src/engine/quoteSimulator';
import type {
  ApprovalTopologyAnalysis,
  DealEvaluation,
  DealRecord,
  DealVerdict,
  ExecLedgerEntry,
  LedgerVerificationResult,
  McpToolExecutionResult,
  McpToolName,
  QuoteSimulationResult,
  WhatIfQuoteInput,
  WorkspaceState
} from '../../src/types';

class StandaloneDealStore {
  deals: DealRecord[] = cloneDeals();
  ledgers: Record<string, ExecLedgerEntry[]> = buildInitialLedgers(this.deals);

  getWorkspaceState(dealOrIssueKey?: string): WorkspaceState {
    const activeDeal = findDealByKeyOrId(this.deals, dealOrIssueKey ?? 'DEAL-804');
    const evaluations: Record<string, DealEvaluation> = {};
    const topologies: Record<string, ApprovalTopologyAnalysis> = {};
    const ledgerVerifications: Record<string, LedgerVerificationResult> = {};

    for (const deal of this.deals) {
      const ledger = this.ledgers[deal.dealId] ?? [];
      const ev = evaluateDealApproval(deal, ledger);
      evaluations[deal.dealId] = ev;
      topologies[deal.dealId] = analyzeApprovalTopology(deal, ev);
      ledgerVerifications[deal.dealId] = verifyLedgerChain(ledger);
    }

    return {
      mode: 'standalone-demo',
      activeDealId: activeDeal.dealId,
      activeIssueKey: null,
      activeProjectKey: null,
      deals: this.deals,
      evaluations,
      topologies,
      ledgers: this.ledgers,
      ledgerVerifications
    };
  }
}

type BridgeModule = typeof import('@forge/bridge');
let bridgeModulePromise: Promise<BridgeModule> | null = null;

function hasForgeBridge(): boolean {
  const g = globalThis as { __bridge?: { callBridge?: unknown } };
  return Boolean(g.__bridge && g.__bridge.callBridge);
}

async function getBridge(): Promise<BridgeModule> {
  if (!bridgeModulePromise) {
    bridgeModulePromise = import('@forge/bridge');
  }
  return bridgeModulePromise;
}

const standaloneStore = new StandaloneDealStore();
let isForgeHost: boolean | null = null;

async function detectForgeHost(): Promise<boolean> {
  if (isForgeHost !== null) return isForgeHost;
  try {
    if (!hasForgeBridge()) {
      isForgeHost = false;
      return false;
    }
    const bridge = await getBridge();
    const ctx = await Promise.race([
      bridge.view.getContext(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 650))
    ]);
    isForgeHost = Boolean(ctx && typeof ctx === 'object');
  } catch {
    isForgeHost = false;
  }
  return isForgeHost;
}

async function invokeForge<T>(fnKey: string, payload?: Record<string, unknown>): Promise<T> {
  const bridge = await getBridge();
  const res = await bridge.invoke<T>(fnKey, payload);
  if (res && typeof res === 'object' && 'body' in res) {
    return (res as unknown as { body: T }).body;
  }
  return res as T;
}

export async function fetchWorkspaceState(dealOrIssueKey?: string): Promise<WorkspaceState> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<WorkspaceState>('getWorkspaceState', { dealOrIssueKey });
    } catch {
      // Fall back cleanly if Forge resolver fails
    }
  }
  return standaloneStore.getWorkspaceState(dealOrIssueKey);
}

export async function runQuoteSimulation(
  dealOrIssueKey: string,
  simulation: WhatIfQuoteInput
): Promise<QuoteSimulationResult> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<QuoteSimulationResult>('simulateQuote', {
        dealOrIssueKey,
        simulation
      });
    } catch {
      // Fall back locally
    }
  }
  const deal = findDealByKeyOrId(standaloneStore.deals, dealOrIssueKey);
  const ledger = standaloneStore.ledgers[deal.dealId] ?? [];
  return simulateQuoteMargin(deal, simulation, ledger);
}

export async function executeMcpToolCall(
  tool: McpToolName,
  args: Record<string, unknown>
): Promise<McpToolExecutionResult> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<McpToolExecutionResult>('runMcpTool', { tool, args });
    } catch {
      // Fall back locally
    }
  }
  return dispatchMcpTool(tool, args, {
    deals: standaloneStore.deals,
    ledgers: standaloneStore.ledgers,
    nowIso: new Date().toISOString()
  });
}

export async function submitExecSignoff(payload: {
  dealOrIssueKey: string;
  verdict: DealVerdict;
  signerId: string;
  signerName: string;
  signerRole?: string;
  rationale: string;
  postJiraComment: boolean;
}): Promise<{
  ok: boolean;
  error?: string;
  ledger: ExecLedgerEntry[];
  verification: LedgerVerificationResult;
}> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<{
        ok: boolean;
        error?: string;
        ledger: ExecLedgerEntry[];
        verification: LedgerVerificationResult;
      }>('recordSignoff', payload);
    } catch {
      // Fall back locally
    }
  }
  const deal = findDealByKeyOrId(standaloneStore.deals, payload.dealOrIssueKey);
  const res = dispatchMcpTool(
    'record-exec-signoff',
    {
      dealOrIssueKey: deal.dealId,
      verdict: payload.verdict,
      signerId: payload.signerId,
      signerName: payload.signerName,
      signerRole: payload.signerRole ?? 'Executive Approver',
      rationale: payload.rationale
    },
    {
      deals: standaloneStore.deals,
      ledgers: standaloneStore.ledgers,
      nowIso: new Date().toISOString()
    }
  );
  const ledger = standaloneStore.ledgers[deal.dealId] ?? [];
  return {
    ok: res.ok,
    error: res.error,
    ledger,
    verification: verifyLedgerChain(ledger)
  };
}

export async function generateDealMemo(dealOrIssueKey: string): Promise<{
  dealId: string;
  markdown: string;
  adf: ReturnType<typeof exportDealMemoAdf>;
}> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<{
        dealId: string;
        markdown: string;
        adf: ReturnType<typeof exportDealMemoAdf>;
      }>('exportDealMemo', { dealOrIssueKey });
    } catch {
      // Fall back locally
    }
  }
  const deal = findDealByKeyOrId(standaloneStore.deals, dealOrIssueKey);
  const ledger = standaloneStore.ledgers[deal.dealId] ?? [];
  const evaluation = evaluateDealApproval(deal, ledger);
  const topology = analyzeApprovalTopology(deal, evaluation);
  return {
    dealId: deal.dealId,
    markdown: exportDealMemoMarkdown(deal, evaluation, topology, ledger),
    adf: exportDealMemoAdf(deal, evaluation, topology, ledger)
  };
}
