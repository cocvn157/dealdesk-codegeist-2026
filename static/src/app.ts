import { analyzeApprovalTopology } from '../../src/engine/approvalTopology';
import {
  exportDealMemoAdf,
  exportDealMemoMarkdown,
  tamperLedgerForDrill,
  verifyLedgerChain
} from '../../src/engine/dealPacket';
import { simulateQuoteMargin } from '../../src/engine/quoteSimulator';
import type {
  ApprovalStageId,
  ContractTermMonths,
  DealEvaluation,
  DealRecord,
  DealVerdict,
  ExecLedgerEntry,
  McpToolExecutionResult,
  McpToolName,
  PaymentTerms,
  WhatIfQuoteInput,
  WorkspaceState
} from '../../src/types';
import {
  executeMcpToolCall,
  fetchWorkspaceState,
  generateDealMemo,
  runQuoteSimulation,
  submitExecSignoff
} from './bridgeClient';

type TabKey = 'gates' | 'quorum' | 'radar';

interface AppState {
  workspace: WorkspaceState | null;
  activeTab: TabKey;
  selectedDealId: string;
  simInput: WhatIfQuoteInput;
  selectedStageId: ApprovalStageId;
  pipelineFilter: 'ALL' | DealVerdict;
  mcpTool: McpToolName;
  mcpResult: McpToolExecutionResult | null;
  mcpDiscountArg: number;
  mcpTermsArg: PaymentTerms;
  signoffSignerId: string;
  signoffVerdict: DealVerdict;
  signoffRationale: string;
  signoffPostJira: boolean;
  signoffFeedback: { ok: boolean; text: string } | null;
  tamperDrillActive: boolean;
  tamperedLedger: ExecLedgerEntry[] | null;
  exportedMemoFormat: 'markdown' | 'adf' | null;
  exportedMemoText: string;
  statusBanner: string | null;
}

const state: AppState = {
  workspace: null,
  activeTab: 'gates',
  selectedDealId: 'DEAL-804',
  simInput: {},
  selectedStageId: 'LEGAL',
  pipelineFilter: 'ALL',
  mcpTool: 'evaluate-deal-approval',
  mcpResult: null,
  mcpDiscountArg: 15,
  mcpTermsArg: 'NET_30',
  signoffSignerId: 'acc-fin-marcus',
  signoffVerdict: 'DESK_REVIEW',
  signoffRationale:
    'Reviewed commercial margin floor, Confluence Legal Playbook, and Teamwork Graph quorum.',
  signoffPostJira: false,
  signoffFeedback: null,
  tamperDrillActive: false,
  tamperedLedger: null,
  exportedMemoFormat: null,
  exportedMemoText: '',
  statusBanner: null
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatUsd(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(amount)).toLocaleString('en-US')}`;
}

function formatDeltaUsd(amount: number): string {
  if (amount === 0) return '$0 vs baseline';
  const sign = amount > 0 ? '+' : '-';
  return `${sign}$${Math.abs(Math.round(amount)).toLocaleString('en-US')} vs baseline`;
}

function verdictBadgeClass(verdict: DealVerdict): string {
  if (verdict === 'DEAL_APPROVED') return 'badge badge-approved';
  if (verdict === 'DESK_REVIEW') return 'badge badge-review';
  return 'badge badge-escalate';
}

function verdictLabel(verdict: DealVerdict): string {
  if (verdict === 'DEAL_APPROVED') return 'Deal Approved';
  if (verdict === 'DESK_REVIEW') return 'Desk Review';
  return 'Exec Escalate';
}

function statusBadgeClass(status: 'PASS' | 'REVIEW' | 'BLOCKED'): string {
  if (status === 'PASS') return 'badge badge-approved';
  if (status === 'REVIEW') return 'badge badge-review';
  return 'badge badge-escalate';
}

function lineIcon(
  name: 'sliders' | 'network' | 'radar' | 'shield' | 'check' | 'doc'
): string {
  const paths: Record<typeof name, string> = {
    sliders:
      '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    network:
      '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 11l9-4M7.5 13l9 4"/>',
    radar:
      '<path d="M3 3v18h18"/><path d="M7 14l4-4 4 3 5-6"/>',
    shield:
      '<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/>',
    check: '<path d="M5 13l4 4L19 7"/>',
    doc: '<path d="M7 3h7l5 5v13H7V3z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h4"/>'
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}

function getActiveDeal(): DealRecord {
  const ws = state.workspace!;
  return ws.deals.find((d) => d.dealId === state.selectedDealId) ?? ws.deals[0];
}

function getActiveLedger(): ExecLedgerEntry[] {
  const ws = state.workspace!;
  if (state.tamperDrillActive && state.tamperedLedger) {
    return state.tamperedLedger;
  }
  return ws.ledgers[state.selectedDealId] ?? [];
}

function getDefaultSimInput(deal: DealRecord): WhatIfQuoteInput {
  return {
    discountPct: deal.discountPct,
    contractTermMonths: deal.contractTermMonths,
    paymentTerms: deal.paymentTerms,
    upfrontPrepaymentPct: deal.upfrontPrepaymentPct,
    capLiabilityAt2xArr: false,
    attachSignedDpa: false,
    assignFinanceController: false,
    assignIndependentSalesVp: false
  };
}

function syncDealContext(deal: DealRecord): void {
  state.selectedDealId = deal.dealId;
  state.simInput = getDefaultSimInput(deal);
  state.tamperDrillActive = false;
  state.tamperedLedger = null;
  state.exportedMemoFormat = null;
  state.exportedMemoText = '';
  state.signoffFeedback = null;
  state.mcpDiscountArg = Math.min(deal.discountPct, deal.standardDiscountCapPct);
  state.mcpTermsArg = 'NET_30';
  const firstApprover = deal.candidateApprovers[0];
  if (firstApprover) {
    state.signoffSignerId = firstApprover.accountId;
  }
}

function getEffectiveSimulatedEvaluation(deal: DealRecord): {
  simResult: ReturnType<typeof simulateQuoteMargin>;
  activeEval: DealEvaluation;
  activeDealSnapshot: DealRecord;
} {
  const ledger = state.workspace!.ledgers[deal.dealId] ?? [];
  const simResult = simulateQuoteMargin(deal, state.simInput, ledger);
  const snapshot: DealRecord = {
    ...deal,
    discountPct: state.simInput.discountPct ?? deal.discountPct,
    contractTermMonths: state.simInput.contractTermMonths ?? deal.contractTermMonths,
    paymentTerms: state.simInput.paymentTerms ?? deal.paymentTerms,
    upfrontPrepaymentPct: state.simInput.upfrontPrepaymentPct ?? deal.upfrontPrepaymentPct,
    legalPlaybook: {
      ...deal.legalPlaybook,
      liabilityCap: state.simInput.capLiabilityAt2xArr
        ? '2x_ARR'
        : deal.legalPlaybook.liabilityCap,
      uncappedIpIndemnity: state.simInput.capLiabilityAt2xArr
        ? false
        : deal.legalPlaybook.uncappedIpIndemnity,
      openRedlineCount: state.simInput.capLiabilityAt2xArr
        ? 0
        : deal.legalPlaybook.openRedlineCount,
      gdprResidencyApproved:
        state.simInput.capLiabilityAt2xArr || state.simInput.attachSignedDpa
          ? true
          : deal.legalPlaybook.gdprResidencyApproved
    },
    infoSec: {
      ...deal.infoSec,
      dpaSigned: state.simInput.attachSignedDpa ? true : deal.infoSec.dpaSigned,
      soc2Type2Verified: state.simInput.attachSignedDpa
        ? true
        : deal.infoSec.soc2Type2Verified,
      sigLiteCompleted: state.simInput.attachSignedDpa ? true : deal.infoSec.sigLiteCompleted
    },
    financeProfile: {
      ...deal.financeProfile,
      creditApproved: state.simInput.assignFinanceController
        ? true
        : deal.financeProfile.creditApproved
    },
    quorum: {
      ...deal.quorum,
      legalCounselSigned: state.simInput.capLiabilityAt2xArr
        ? true
        : deal.quorum.legalCounselSigned,
      legalCounselActor: state.simInput.capLiabilityAt2xArr
        ? deal.candidateApprovers.find((a) => a.role.includes('Legal')) ??
          deal.quorum.legalCounselActor
        : deal.quorum.legalCounselActor,
      financeControllerSigned: state.simInput.assignFinanceController
        ? true
        : deal.quorum.financeControllerSigned,
      financeControllerActor: state.simInput.assignFinanceController
        ? deal.candidateApprovers.find((a) => a.role.includes('Finance')) ??
          deal.quorum.financeControllerActor
        : deal.quorum.financeControllerActor,
      salesVpSigned: state.simInput.assignIndependentSalesVp
        ? true
        : deal.quorum.salesVpSigned,
      salesVpActor: state.simInput.assignIndependentSalesVp
        ? deal.candidateApprovers.find((a) => a.role.includes('SVP')) ??
          deal.quorum.salesVpActor
        : deal.quorum.salesVpActor,
      aeSelfApprovalAttempted: state.simInput.assignIndependentSalesVp
        ? false
        : deal.quorum.aeSelfApprovalAttempted
    }
  };
  return {
    simResult,
    activeEval: simResult.simulated,
    activeDealSnapshot: snapshot
  };
}

function renderTopbar(deal: DealRecord, activeEval: DealEvaluation): string {
  const ws = state.workspace!;
  const modeLabel = ws.mode === 'forge-live' ? 'Atlassian Forge Live' : 'Standalone Demo';

  return `
  <header class="topbar">
    <div class="brand-group">
      <div class="brand-mark">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="7" fill="#1E3A5F" />
          <path d="M8 9h9a7 7 0 0 1 0 14H8V9zm4 3.5v7h5a3.5 3.5 0 0 0 0-7h-5z" fill="#FBF9F5" />
          <circle cx="24" cy="23" r="3" fill="#14532D" stroke="#FBF9F5" stroke-width="1.5" />
        </svg>
      </div>
      <div>
        <h1 class="brand-title">DealDesk Context</h1>
        <p class="brand-subtitle">Executive Deal Room &amp; Commercial Margin Gate</p>
      </div>
    </div>

    <div class="header-controls">
      <label class="sr-only" for="deal-selector">Active Deal</label>
      <select id="deal-selector" class="deal-select" aria-label="Select enterprise deal">
        ${ws.deals
          .map(
            (d) =>
              `<option value="${escapeHtml(d.dealId)}" ${
                d.dealId === deal.dealId ? 'selected' : ''
              }>${escapeHtml(d.jiraIssueKey)} — ${escapeHtml(d.accountName)} (${formatUsd(
                d.listArrUsd
              )} List)</option>`
          )
          .join('')}
      </select>

      <div class="metric-chip">
        <span class="metric-chip-label">Net ARR</span>
        <span class="metric-chip-value">${formatUsd(activeEval.economics.netArrUsd)}</span>
      </div>

      <div class="metric-chip">
        <span class="metric-chip-label">Score</span>
        <span class="metric-chip-value">${activeEval.totalScore}/100</span>
      </div>

      <span class="${verdictBadgeClass(activeEval.verdict)}">${verdictLabel(
    activeEval.verdict
  )}</span>
      <span class="badge badge-mode">${modeLabel}</span>
    </div>
  </header>`;
}

function renderTabs(): string {
  const tabs: Array<{ key: TabKey; label: string; icon: 'sliders' | 'network' | 'radar' }> = [
    { key: 'gates', label: 'Deal Gate & Quote Margin Simulator', icon: 'sliders' },
    { key: 'quorum', label: 'Approval Quorum & Stakeholder Flow', icon: 'network' },
    { key: 'radar', label: 'Quarter Pipeline Radar, Rovo/MCP & Exec Ledger', icon: 'radar' }
  ];

  return `
  <nav class="tab-bar" aria-label="DealDesk views">
    ${tabs
      .map(
        (t) => `
      <button type="button" class="tab-btn ${
        state.activeTab === t.key ? 'active' : ''
      }" data-tab="${t.key}">
        ${lineIcon(t.icon)}
        <span>${escapeHtml(t.label)}</span>
      </button>`
      )
      .join('')}
  </nav>`;
}

function renderContextStrip(deal: DealRecord, activeEval: DealEvaluation): string {
  return `
  <section class="context-strip">
    <div>
      <h2 class="context-title">${escapeHtml(deal.jiraIssueKey)} · ${escapeHtml(
    deal.accountName
  )} (${escapeHtml(deal.industry)})</h2>
      <p class="context-desc">${escapeHtml(deal.dealSummary)}</p>
    </div>
    <div class="context-meta tabular">
      <div><strong>Quarter:</strong> ${escapeHtml(deal.quarter)} · ${
    deal.daysToQuarterClose
  }d to close (SLA ${deal.slaTargetDays}d)</div>
      <div><strong>AE Owner:</strong> ${escapeHtml(
        deal.accountExecutive.displayName
      )} <span class="mono">${escapeHtml(deal.accountExecutive.graphNodeId)}</span></div>
      <div><strong>Confluence Refs:</strong> <span class="mono">${escapeHtml(
        activeEval.confluenceRefs.join(', ')
      )}</span></div>
    </div>
  </section>`;
}

function renderGatesView(deal: DealRecord): string {
  const { simResult, activeEval } = getEffectiveSimulatedEvaluation(deal);
  const { baseline, deltas } = simResult;
  const currentDiscount = state.simInput.discountPct ?? deal.discountPct;
  const currentTerm = state.simInput.contractTermMonths ?? deal.contractTermMonths;
  const currentTerms = state.simInput.paymentTerms ?? deal.paymentTerms;
  const currentUpfront = state.simInput.upfrontPrepaymentPct ?? deal.upfrontPrepaymentPct;

  return `
  <div class="workspace-grid">
    <section class="card" aria-label="Interactive Quote Structuring and Margin What-If Simulator">
      <div class="card-header">
        <div>
          <h3 class="card-title">${lineIcon('sliders')}<span>Quote Structuring Simulator</span></h3>
          <p class="card-subtitle">Immutable What-If modeling without altering stored deal state</p>
        </div>
        <button type="button" class="btn" id="btn-reset-sim">Reset</button>
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <label for="sim-discount-range">Blended Discount</label>
          <span class="tabular"><strong>${currentDiscount.toFixed(1)}%</strong> (Cap ${deal.standardDiscountCapPct.toFixed(1)}%)</span>
        </div>
        <input id="sim-discount-range" class="range-input" type="range" min="0" max="45" step="0.5" value="${currentDiscount}" />
        <div class="stepper-row">
          <button type="button" class="btn" data-disc-step="-1">-1%</button>
          <input id="sim-discount-num" class="input-field" type="number" min="0" max="50" step="0.5" value="${currentDiscount}" aria-label="Discount percent value" />
          <button type="button" class="btn" data-disc-step="1">+1%</button>
        </div>
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <span>Contract Term</span>
          <span class="tabular">${currentTerm} months</span>
        </div>
        <div class="seg-group">
          ${([12, 24, 36] as ContractTermMonths[])
            .map(
              (m) =>
                `<button type="button" class="seg-btn ${
                  currentTerm === m ? 'active' : ''
                }" data-term="${m}">${m} mo</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <span>Payment Terms &amp; DSO</span>
          <span class="tabular">${currentTerms.replace('_', '-')}</span>
        </div>
        <div class="seg-group">
          ${(['NET_30', 'NET_60', 'NET_90'] as PaymentTerms[])
            .map(
              (pt) =>
                `<button type="button" class="seg-btn ${
                  currentTerms === pt ? 'active' : ''
                }" data-payment="${pt}">${pt.replace('_', '-')}</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <label for="sim-upfront-range">Day-1 Upfront Prepayment</label>
          <span class="tabular"><strong>${currentUpfront}%</strong> of Net TCV</span>
        </div>
        <input id="sim-upfront-range" class="range-input" type="range" min="0" max="100" step="5" value="${currentUpfront}" />
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <span>Legal &amp; Quorum Fallbacks</span>
        </div>
        <div class="check-list">
          <label class="check-row">
            <input type="checkbox" id="chk-cap-liability" ${
              state.simInput.capLiabilityAt2xArr ? 'checked' : ''
            } />
            <span>Cap liability at 2x ARR &amp; clear Legal Counsel signoff (${escapeHtml(
              deal.legalPlaybook.playbookId
            )})</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="chk-attach-dpa" ${
              state.simInput.attachSignedDpa ? 'checked' : ''
            } />
            <span>Attach countersigned DPA &amp; InfoSec packet (${escapeHtml(
              deal.infoSec.dpaDocId
            )})</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="chk-finance-ctrl" ${
              state.simInput.assignFinanceController ? 'checked' : ''
            } />
            <span>Assign independent Finance Controller &amp; clear credit</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="chk-sales-vp" ${
              state.simInput.assignIndependentSalesVp ? 'checked' : ''
            } />
            <span>Assign independent Sales VP &amp; clear AE self-approval</span>
          </label>
        </div>
      </div>
    </section>

    <section class="card" aria-label="Commercial Gate Evaluation and Economics">
      <div class="card-header">
        <div>
          <h3 class="card-title">${lineIcon('shield')}<span>Six Commercial Approval Gates</span></h3>
          <p class="card-subtitle">Baseline ${baseline.totalScore}/100 (${verdictLabel(
    baseline.verdict
  )}) compared with live quote structure</p>
        </div>
        <span class="${verdictBadgeClass(activeEval.verdict)}">${verdictLabel(
    activeEval.verdict
  )} · ${activeEval.totalScore}/100</span>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Net TCV</div>
          <div class="kpi-value">${formatUsd(activeEval.economics.netTcvUsd)}</div>
          <div class="kpi-delta ${
            deltas.netTcvDeltaUsd > 0
              ? 'delta-pos'
              : deltas.netTcvDeltaUsd < 0
                ? 'delta-neg'
                : 'delta-neutral'
          }">${formatDeltaUsd(deltas.netTcvDeltaUsd)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Effective Gross Margin</div>
          <div class="kpi-value">${activeEval.economics.effectiveGrossMarginPct.toFixed(2)}%</div>
          <div class="kpi-delta ${
            deltas.effectiveMarginDeltaPct > 0
              ? 'delta-pos'
              : deltas.effectiveMarginDeltaPct < 0
                ? 'delta-neg'
                : 'delta-neutral'
          }">${
    deltas.effectiveMarginDeltaPct >= 0 ? '+' : ''
  }${deltas.effectiveMarginDeltaPct.toFixed(2)}% (Floor ${deal.marginFloorPct.toFixed(1)}%)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Day-1 Cash Collected</div>
          <div class="kpi-value">${formatUsd(activeEval.economics.day1CashUsd)}</div>
          <div class="kpi-delta ${
            deltas.day1CashDeltaUsd > 0
              ? 'delta-pos'
              : deltas.day1CashDeltaUsd < 0
                ? 'delta-neg'
                : 'delta-neutral'
          }">${formatDeltaUsd(deltas.day1CashDeltaUsd)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">DSO Financing Carry</div>
          <div class="kpi-value">${formatUsd(activeEval.economics.dsoCarryCostUsd)}</div>
          <div class="kpi-delta delta-neutral">${activeEval.economics.dsoDays}d DSO · ${activeEval.economics.dsoCarryDragPct.toFixed(
    2
  )}% drag</div>
        </div>
      </div>

      ${
        activeEval.aeSelfApprovalBlocked
          ? `<div class="alert-banner alert-err"><strong>AE Self-Approval Guard Triggered:</strong> ${escapeHtml(
              deal.accountExecutive.displayName
            )} cannot approve non-standard discount or terms. Assign an independent Sales VP or revert to standard terms.</div>`
          : ''
      }

      <div class="gates-list">
        ${activeEval.gates
          .map(
            (gate) => `
          <div class="gate-item">
            <div class="gate-top">
              <span class="gate-name">${escapeHtml(gate.gateName)}</span>
              <div class="gate-meta">
                <span class="gate-score">${gate.points}/${gate.maxPoints}</span>
                <span class="${statusBadgeClass(gate.status)}">${gate.status}</span>
              </div>
            </div>
            <ul class="gate-findings">
              ${gate.findings.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
            </ul>
          </div>`
          )
          .join('')}
      </div>
    </section>
  </div>`;
}

function renderQuorumView(deal: DealRecord): string {
  const { activeEval, activeDealSnapshot } = getEffectiveSimulatedEvaluation(deal);
  const topology = analyzeApprovalTopology(activeDealSnapshot, activeEval);
  const selectedStage =
    topology.nodes.find((n) => n.id === state.selectedStageId) ?? topology.nodes[0];

  return `
  <div class="stack-grid">
    <section class="card" aria-label="Cross-Functional Approval Flow Graph">
      <div class="card-header">
        <div>
          <h3 class="card-title">${lineIcon('network')}<span>Cross-Functional Stakeholder Approval Flow</span></h3>
          <p class="card-subtitle">Synced live with Quote Structuring Simulator · Critical Path SLA ${topology.criticalPathDays.toFixed(
            1
          )} business days</p>
        </div>
        <span class="${
          topology.aeSelfApprovalGuardStatus === 'BLOCKED_SELF_APPROVAL'
            ? 'badge badge-escalate'
            : 'badge badge-approved'
        }">${
    topology.aeSelfApprovalGuardStatus === 'BLOCKED_SELF_APPROVAL'
      ? 'AE Self-Approval Blocked'
      : 'AE Separation-of-Duties Verified'
  }</span>
      </div>

      <div class="topology-svg-wrap">
        ${topology.svgMarkup}
      </div>

      <div class="stage-cards-grid" style="margin-top: 16px;">
        ${topology.nodes
          .map(
            (node) => `
          <button type="button" class="stage-card ${
            node.id === selectedStage.id ? 'selected' : ''
          }" data-stage-btn="${node.id}">
            <div class="gate-top">
              <strong style="font-size: 13px; color: var(--ink);">${escapeHtml(
                node.label
              )}</strong>
              <span class="${statusBadgeClass(node.status)}">${node.status}</span>
            </div>
            <div style="font-size: 12px; color: var(--ink-muted);">${escapeHtml(
              node.ownerName
            )}</div>
            <div class="tabular" style="font-size: 12px; margin-top: 4px; color: var(--ink);">${escapeHtml(
              node.detail
            )} · ${node.durationSlaDays.toFixed(1)}d SLA</div>
          </button>`
          )
          .join('')}
      </div>
    </section>

    <div class="quorum-grid">
      <section class="card" aria-label="Selected Stage Inspector">
        <div class="card-header">
          <div>
            <h3 class="card-title">${lineIcon('doc')}<span>Stage Inspector — ${escapeHtml(
    selectedStage.label
  )}</span></h3>
            <p class="card-subtitle">Teamwork Graph node &amp; Confluence playbook binding</p>
          </div>
          <span class="${statusBadgeClass(selectedStage.status)}">${selectedStage.status}</span>
        </div>

        <table class="data-table">
          <tbody>
            <tr>
              <th>Owner</th>
              <td>${escapeHtml(selectedStage.ownerName)}</td>
            </tr>
            <tr>
              <th>Teamwork Graph Team</th>
              <td>${escapeHtml(selectedStage.teamName)}</td>
            </tr>
            <tr>
              <th>Graph Node ID</th>
              <td class="mono">${escapeHtml(selectedStage.graphNodeId)}</td>
            </tr>
            <tr>
              <th>SLA Budget</th>
              <td class="tabular">${selectedStage.durationSlaDays.toFixed(1)} business days</td>
            </tr>
            <tr>
              <th>Confluence Evidence</th>
              <td class="mono">${escapeHtml(selectedStage.confluenceRef ?? 'Jira Deal Gate')}</td>
            </tr>
            <tr>
              <th>Stage Detail</th>
              <td>${escapeHtml(selectedStage.detail)}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="card" aria-label="Teamwork Graph Quorum & Anti-Self-Approval Guard">
        <div class="card-header">
          <div>
            <h3 class="card-title">${lineIcon('shield')}<span>Teamwork Graph Signoff Quorum</span></h3>
            <p class="card-subtitle">Strict Separation-of-Duties against AE ${escapeHtml(
              activeDealSnapshot.accountExecutive.displayName
            )}</p>
          </div>
        </div>

        <table class="data-table">
          <thead>
            <tr>
              <th>Quorum Role</th>
              <th>Assigned Signatory</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Account Executive (Requester)</td>
              <td>${escapeHtml(activeDealSnapshot.accountExecutive.displayName)}</td>
              <td><span class="${
                activeEval.aeSelfApprovalBlocked
                  ? 'badge badge-escalate'
                  : 'badge badge-approved'
              }">${
    activeEval.aeSelfApprovalBlocked ? 'Self-Approval Blocked' : 'Requester Only'
  }</span></td>
            </tr>
            <tr>
              <td>Sales VP</td>
              <td>${escapeHtml(
                activeDealSnapshot.quorum.salesVpActor?.displayName ?? 'Pending Assignment'
              )}</td>
              <td><span class="${
                activeDealSnapshot.quorum.salesVpSigned
                  ? 'badge badge-approved'
                  : 'badge badge-review'
              }">${activeDealSnapshot.quorum.salesVpSigned ? 'Signed' : 'Pending'}</span></td>
            </tr>
            <tr>
              <td>Legal Counsel</td>
              <td>${escapeHtml(
                activeDealSnapshot.quorum.legalCounselActor?.displayName ?? 'Pending Assignment'
              )}</td>
              <td><span class="${
                activeDealSnapshot.quorum.legalCounselSigned
                  ? 'badge badge-approved'
                  : 'badge badge-review'
              }">${
    activeDealSnapshot.quorum.legalCounselSigned ? 'Signed' : 'Pending'
  }</span></td>
            </tr>
            <tr>
              <td>Finance Controller</td>
              <td>${escapeHtml(
                activeDealSnapshot.quorum.financeControllerActor?.displayName ??
                  'Pending Assignment'
              )}</td>
              <td><span class="${
                activeDealSnapshot.quorum.financeControllerSigned
                  ? 'badge badge-approved'
                  : 'badge badge-review'
              }">${
    activeDealSnapshot.quorum.financeControllerSigned ? 'Signed' : 'Pending'
  }</span></td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>`;
}

function renderRadarView(deal: DealRecord): string {
  const ws = state.workspace!;
  const allDeals = ws.deals.map((d) => ({
    deal: d,
    eval: ws.evaluations[d.dealId]
  }));
  const filteredDeals = allDeals.filter((item) =>
    state.pipelineFilter === 'ALL' ? true : item.eval.verdict === state.pipelineFilter
  );

  const ledger = getActiveLedger();
  const verification = verifyLedgerChain(ledger);

  return `
  <div class="stack-grid">
    <section class="card" aria-label="Quarter-End Revenue Pipeline Radar">
      <div class="card-header">
        <div>
          <h3 class="card-title">${lineIcon('radar')}<span>Quarter-End Revenue Pipeline &amp; Desk Radar</span></h3>
          <p class="card-subtitle">Active ${escapeHtml(
            deal.quarter
          )} deals ranked by commercial margin, SLA urgency, and approval holds</p>
        </div>
        <div class="toolbar-row">
          ${(['ALL', 'DEAL_APPROVED', 'DESK_REVIEW', 'EXEC_ESCALATE'] as const)
            .map(
              (f) =>
                `<button type="button" class="btn ${
                  state.pipelineFilter === f ? 'btn-primary' : ''
                }" data-pipeline-filter="${f}">${
                  f === 'ALL' ? 'All Deals' : verdictLabel(f)
                }</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Jira Key</th>
              <th>Account</th>
              <th class="num">Close SLA</th>
              <th class="num">Net ARR</th>
              <th class="num">Net TCV</th>
              <th class="num">Eff. Margin</th>
              <th>Terms</th>
              <th class="num">Score</th>
              <th>Verdict</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${filteredDeals
              .map(
                ({ deal: rowDeal, eval: rowEval }) => `
              <tr class="${rowDeal.dealId === deal.dealId ? 'selected-row' : ''}">
                <td class="mono">${escapeHtml(rowDeal.jiraIssueKey)}</td>
                <td><strong>${escapeHtml(rowDeal.accountName)}</strong></td>
                <td class="num">${rowDeal.daysToQuarterClose}d</td>
                <td class="num">${formatUsd(rowEval.economics.netArrUsd)}</td>
                <td class="num">${formatUsd(rowEval.economics.netTcvUsd)}</td>
                <td class="num">${rowEval.economics.effectiveGrossMarginPct.toFixed(2)}%</td>
                <td>${rowDeal.paymentTerms.replace('_', '-')} (${rowDeal.upfrontPrepaymentPct}%)</td>
                <td class="num"><strong>${rowEval.totalScore}/100</strong></td>
                <td><span class="${verdictBadgeClass(rowEval.verdict)}">${verdictLabel(
                  rowEval.verdict
                )}</span></td>
                <td><button type="button" class="btn" data-select-deal="${escapeHtml(
                  rowDeal.dealId
                )}">Inspect</button></td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>

    <div class="two-col-even">
      <section class="card" aria-label="Rovo and MCP Commercial Co-Pilot Workbench">
        <div class="card-header">
          <div>
            <h3 class="card-title">${lineIcon('network')}<span>Rovo &amp; MCP 4-Tool Console</span></h3>
            <p class="card-subtitle">Grounded 5-step commercial reasoning traces citing Jira, Confluence &amp; Teamwork Graph</p>
          </div>
        </div>

        <div class="control-group">
          <label class="control-label-row" for="mcp-tool-select">MCP Tool Endpoint</label>
          <select id="mcp-tool-select" class="deal-select input-field-full">
            <option value="evaluate-deal-approval" ${
              state.mcpTool === 'evaluate-deal-approval' ? 'selected' : ''
            }>evaluate-deal-approval</option>
            <option value="simulate-quote-margin" ${
              state.mcpTool === 'simulate-quote-margin' ? 'selected' : ''
            }>simulate-quote-margin</option>
            <option value="audit-quarter-pipeline" ${
              state.mcpTool === 'audit-quarter-pipeline' ? 'selected' : ''
            }>audit-quarter-pipeline</option>
            <option value="record-exec-signoff" ${
              state.mcpTool === 'record-exec-signoff' ? 'selected' : ''
            }>record-exec-signoff</option>
          </select>
        </div>

        ${
          state.mcpTool === 'simulate-quote-margin'
            ? `<div class="toolbar-row" style="margin-bottom: 12px;">
                <label>Discount % <input id="mcp-disc-input" class="input-field" type="number" min="0" max="50" value="${state.mcpDiscountArg}" style="width: 72px;" /></label>
                <label>Terms
                  <select id="mcp-terms-input" class="deal-select">
                    <option value="NET_30" ${state.mcpTermsArg === 'NET_30' ? 'selected' : ''}>NET_30</option>
                    <option value="NET_60" ${state.mcpTermsArg === 'NET_60' ? 'selected' : ''}>NET_60</option>
                    <option value="NET_90" ${state.mcpTermsArg === 'NET_90' ? 'selected' : ''}>NET_90</option>
                  </select>
                </label>
              </div>`
            : ''
        }

        <div class="toolbar-row">
          <button type="button" class="btn btn-primary" id="btn-run-mcp">Run MCP Tool on ${escapeHtml(
            deal.jiraIssueKey
          )}</button>
        </div>

        ${
          state.mcpResult
            ? `
          <div style="margin-top: 12px;">
            <div class="alert-banner ${
              state.mcpResult.ok ? 'alert-ok' : 'alert-err'
            }">${escapeHtml(state.mcpResult.summary)}</div>
            <ol class="trace-list">
              ${state.mcpResult.reasoningTrace
                .map((step) => `<li>${escapeHtml(step)}</li>`)
                .join('')}
            </ol>
            <div style="font-size: 12px; color: var(--ink-muted);">
              <strong>Jira:</strong> <span class="mono">${escapeHtml(
                state.mcpResult.citations.jiraKeys.join(', ')
              )}</span> ·
              <strong>Confluence:</strong> <span class="mono">${escapeHtml(
                state.mcpResult.citations.confluenceIds.join(', ')
              )}</span>
            </div>
          </div>`
            : `<p class="card-subtitle" style="margin-top: 12px;">Execute any of the 4 registered Forge/MCP actions to inspect live reasoning traces.</p>`
        }
      </section>

      <section class="card" aria-label="FIPS 180-4 SHA-256 Executive Signoff Ledger">
        <div class="card-header">
          <div>
            <h3 class="card-title">${lineIcon('shield')}<span>SHA-256 Executive Signoff Ledger</span></h3>
            <p class="card-subtitle">Hash-chained audit ledger with tamper verification &amp; memo export</p>
          </div>
          <span class="badge ${
            verification.valid ? 'badge-approved' : 'badge-escalate'
          }">${verification.valid ? 'Chain Valid' : 'Tamper Detected'}</span>
        </div>

        <div class="alert-banner ${verification.valid ? 'alert-ok' : 'alert-err'}">
          <strong>${verification.valid ? 'FIPS 180-4 Verified:' : 'Tamper Alert:'}</strong> ${escapeHtml(
    verification.reason
  )}
        </div>

        <div class="toolbar-row" style="margin-bottom: 12px;">
          <button type="button" class="btn" id="btn-export-md">${lineIcon(
            'doc'
          )}<span>Export Markdown Memo</span></button>
          <button type="button" class="btn" id="btn-export-adf">${lineIcon(
            'doc'
          )}<span>Export Jira ADF JSON</span></button>
          ${
            state.tamperDrillActive
              ? `<button type="button" class="btn btn-primary" id="btn-restore-ledger">Restore Clean Ledger</button>`
              : `<button type="button" class="btn btn-danger" id="btn-tamper-drill">Run Tamper Drill</button>`
          }
        </div>

        ${
          state.exportedMemoFormat
            ? `<pre class="code-block" id="memo-export-preview">${escapeHtml(
                state.exportedMemoText
              )}</pre>`
            : ''
        }

        <div class="table-wrap" style="margin-top: 12px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Signer</th>
                <th>Verdict</th>
                <th class="num">Net TCV</th>
                <th>SHA-256 Digest</th>
              </tr>
            </thead>
            <tbody>
              ${ledger
                .map(
                  (entry) => `
                <tr>
                  <td class="tabular">${entry.seq}</td>
                  <td>${escapeHtml(entry.signerName)}<br /><span style="font-size: 11px; color: var(--ink-muted);">${escapeHtml(
                    entry.signerRole
                  )}</span></td>
                  <td><span class="${verdictBadgeClass(entry.verdict)}">${verdictLabel(
                    entry.verdict
                  )}</span></td>
                  <td class="num">${formatUsd(entry.netTcvUsd)}</td>
                  <td class="mono">${escapeHtml(entry.entryHash.slice(0, 14))}…</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>

        <hr style="border: 0; border-top: 1px solid var(--border); margin: 16px 0;" />

        <div class="control-group">
          <label class="control-label-row" for="signoff-signer-select">Record Executive Signoff</label>
          <select id="signoff-signer-select" class="deal-select input-field-full">
            ${deal.candidateApprovers
              .map(
                (a) =>
                  `<option value="${escapeHtml(a.accountId)}" ${
                    state.signoffSignerId === a.accountId ? 'selected' : ''
                  }>${escapeHtml(a.displayName)} — ${escapeHtml(a.role)}</option>`
              )
              .join('')}
            <option value="${escapeHtml(deal.accountExecutive.accountId)}" ${
    state.signoffSignerId === deal.accountExecutive.accountId ? 'selected' : ''
  }>${escapeHtml(deal.accountExecutive.displayName)} — AE (Tests Self-Approval Block)</option>
          </select>
        </div>

        <div class="toolbar-row" style="margin-bottom: 10px;">
          <select id="signoff-verdict-select" class="deal-select" aria-label="Signoff Verdict">
            <option value="DEAL_APPROVED" ${
              state.signoffVerdict === 'DEAL_APPROVED' ? 'selected' : ''
            }>DEAL_APPROVED</option>
            <option value="DESK_REVIEW" ${
              state.signoffVerdict === 'DESK_REVIEW' ? 'selected' : ''
            }>DESK_REVIEW</option>
            <option value="EXEC_ESCALATE" ${
              state.signoffVerdict === 'EXEC_ESCALATE' ? 'selected' : ''
            }>EXEC_ESCALATE</option>
          </select>

          <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px;">
            <input type="checkbox" id="chk-post-jira" ${state.signoffPostJira ? 'checked' : ''} />
            <span>Post Jira ADF Comment</span>
          </label>
        </div>

        <div class="control-group">
          <textarea id="signoff-rationale" class="textarea-field" aria-label="Signoff Rationale">${escapeHtml(
            state.signoffRationale
          )}</textarea>
        </div>

        <button type="button" class="btn btn-primary" id="btn-submit-signoff">${lineIcon(
          'check'
        )}<span>Append SHA-256 Signoff</span></button>

        ${
          state.signoffFeedback
            ? `<div class="alert-banner ${
                state.signoffFeedback.ok ? 'alert-ok' : 'alert-err'
              }" style="margin-top: 12px; margin-bottom: 0;">${escapeHtml(
                state.signoffFeedback.text
              )}</div>`
            : ''
        }
      </section>
    </div>
  </div>`;
}

function render(): void {
  const root = document.getElementById('app');
  if (!root || !state.workspace) return;

  const deal = getActiveDeal();
  const { activeEval } = getEffectiveSimulatedEvaluation(deal);

  let bodyHtml = '';
  if (state.activeTab === 'gates') {
    bodyHtml = renderGatesView(deal);
  } else if (state.activeTab === 'quorum') {
    bodyHtml = renderQuorumView(deal);
  } else {
    bodyHtml = renderRadarView(deal);
  }

  root.innerHTML = `
    <main class="app-shell">
      ${renderTopbar(deal, activeEval)}
      ${renderTabs()}
      ${renderContextStrip(deal, activeEval)}
      ${bodyHtml}
    </main>
  `;

  bindEvents(deal);
}

function bindEvents(deal: DealRecord): void {
  document.getElementById('deal-selector')?.addEventListener('change', (e) => {
    const id = (e.target as HTMLSelectElement).value;
    const nextDeal = state.workspace!.deals.find((d) => d.dealId === id);
    if (nextDeal) {
      syncDealContext(nextDeal);
      render();
    }
  });

  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab as TabKey;
      render();
    });
  });

  document.getElementById('btn-reset-sim')?.addEventListener('click', () => {
    state.simInput = getDefaultSimInput(deal);
    render();
  });

  const syncDiscount = (val: number) => {
    state.simInput.discountPct = Math.min(50, Math.max(0, Number(val.toFixed(2))));
    render();
  };

  document.getElementById('sim-discount-range')?.addEventListener('input', (e) => {
    syncDiscount(Number((e.target as HTMLInputElement).value));
  });

  document.getElementById('sim-discount-num')?.addEventListener('change', (e) => {
    syncDiscount(Number((e.target as HTMLInputElement).value));
  });

  document.querySelectorAll<HTMLButtonElement>('[data-disc-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.discStep ?? '0');
      const cur = state.simInput.discountPct ?? deal.discountPct;
      syncDiscount(cur + delta);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-term]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.simInput.contractTermMonths = Number(btn.dataset.term) as ContractTermMonths;
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-payment]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.simInput.paymentTerms = btn.dataset.payment as PaymentTerms;
      render();
    });
  });

  document.getElementById('sim-upfront-range')?.addEventListener('input', (e) => {
    state.simInput.upfrontPrepaymentPct = Number((e.target as HTMLInputElement).value);
    render();
  });

  document.getElementById('chk-cap-liability')?.addEventListener('change', (e) => {
    state.simInput.capLiabilityAt2xArr = (e.target as HTMLInputElement).checked;
    render();
  });

  document.getElementById('chk-attach-dpa')?.addEventListener('change', (e) => {
    state.simInput.attachSignedDpa = (e.target as HTMLInputElement).checked;
    render();
  });

  document.getElementById('chk-finance-ctrl')?.addEventListener('change', (e) => {
    state.simInput.assignFinanceController = (e.target as HTMLInputElement).checked;
    render();
  });

  document.getElementById('chk-sales-vp')?.addEventListener('change', (e) => {
    state.simInput.assignIndependentSalesVp = (e.target as HTMLInputElement).checked;
    render();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-stage-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedStageId = btn.dataset.stageBtn as ApprovalStageId;
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-pipeline-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.pipelineFilter = btn.dataset.pipelineFilter as 'ALL' | DealVerdict;
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-select-deal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextDeal = state.workspace!.deals.find((d) => d.dealId === btn.dataset.selectDeal);
      if (nextDeal) {
        syncDealContext(nextDeal);
        state.activeTab = 'gates';
        render();
      }
    });
  });

  document.getElementById('mcp-tool-select')?.addEventListener('change', (e) => {
    state.mcpTool = (e.target as HTMLSelectElement).value as McpToolName;
    render();
  });

  document.getElementById('mcp-disc-input')?.addEventListener('change', (e) => {
    state.mcpDiscountArg = Number((e.target as HTMLInputElement).value);
  });

  document.getElementById('mcp-terms-input')?.addEventListener('change', (e) => {
    state.mcpTermsArg = (e.target as HTMLSelectElement).value as PaymentTerms;
  });

  document.getElementById('btn-run-mcp')?.addEventListener('click', async () => {
    const args: Record<string, unknown> = { dealOrIssueKey: deal.dealId };
    if (state.mcpTool === 'simulate-quote-margin') {
      args.discountPct = state.mcpDiscountArg;
      args.paymentTerms = state.mcpTermsArg;
      args.upfrontPrepaymentPct = 50;
      args.capLiabilityAt2xArr = true;
    } else if (state.mcpTool === 'audit-quarter-pipeline') {
      args.projectOrQuarterKey = deal.quarter;
    } else if (state.mcpTool === 'record-exec-signoff') {
      const signer =
        deal.candidateApprovers.find((a) => a.accountId === state.signoffSignerId) ??
        deal.candidateApprovers[0];
      args.verdict = state.signoffVerdict;
      args.signerId = signer.accountId;
      args.signerName = signer.displayName;
      args.signerRole = signer.role;
      args.rationale = state.signoffRationale;
    }

    const res = await executeMcpToolCall(state.mcpTool, args);
    state.mcpResult = res;
    if (state.mcpTool === 'record-exec-signoff' && res.ok) {
      state.workspace = await fetchWorkspaceState(deal.dealId);
    }
    render();
  });

  document.getElementById('btn-export-md')?.addEventListener('click', async () => {
    const memo = await generateDealMemo(deal.dealId);
    state.exportedMemoFormat = 'markdown';
    state.exportedMemoText = memo.markdown;
    render();
  });

  document.getElementById('btn-export-adf')?.addEventListener('click', async () => {
    const ledger = getActiveLedger();
    const { activeEval, activeDealSnapshot } = getEffectiveSimulatedEvaluation(deal);
    const topology = analyzeApprovalTopology(activeDealSnapshot, activeEval);
    const adf =
      state.tamperDrillActive || Object.values(state.simInput).some(Boolean)
        ? exportDealMemoAdf(activeDealSnapshot, activeEval, topology, ledger)
        : (await generateDealMemo(deal.dealId)).adf;
    state.exportedMemoFormat = 'adf';
    state.exportedMemoText = JSON.stringify(adf, null, 2);
    render();
  });

  document.getElementById('btn-tamper-drill')?.addEventListener('click', () => {
    const clean = state.workspace!.ledgers[deal.dealId] ?? [];
    state.tamperedLedger = tamperLedgerForDrill(clean);
    state.tamperDrillActive = true;
    render();
  });

  document.getElementById('btn-restore-ledger')?.addEventListener('click', () => {
    state.tamperDrillActive = false;
    state.tamperedLedger = null;
    render();
  });

  document.getElementById('signoff-signer-select')?.addEventListener('change', (e) => {
    state.signoffSignerId = (e.target as HTMLSelectElement).value;
  });

  document.getElementById('signoff-verdict-select')?.addEventListener('change', (e) => {
    state.signoffVerdict = (e.target as HTMLSelectElement).value as DealVerdict;
  });

  document.getElementById('chk-post-jira')?.addEventListener('change', (e) => {
    state.signoffPostJira = (e.target as HTMLInputElement).checked;
  });

  document.getElementById('signoff-rationale')?.addEventListener('input', (e) => {
    state.signoffRationale = (e.target as HTMLTextAreaElement).value;
  });

  document.getElementById('btn-submit-signoff')?.addEventListener('click', async () => {
    const allActors = [...deal.candidateApprovers, deal.accountExecutive];
    const signer =
      allActors.find((a) => a.accountId === state.signoffSignerId) ?? deal.candidateApprovers[0];
    const res = await submitExecSignoff({
      dealOrIssueKey: deal.dealId,
      verdict: state.signoffVerdict,
      signerId: signer.accountId,
      signerName: signer.displayName,
      signerRole: signer.role,
      rationale: state.signoffRationale,
      postJiraComment: state.signoffPostJira
    });

    if (res.ok) {
      state.workspace!.ledgers[deal.dealId] = res.ledger;
      state.workspace!.ledgerVerifications[deal.dealId] = res.verification;
      state.tamperDrillActive = false;
      state.tamperedLedger = null;
      state.signoffFeedback = {
        ok: true,
        text: `Recorded SHA-256 signoff #${res.ledger.length} by ${signer.displayName}.`
      };
    } else {
      state.signoffFeedback = {
        ok: false,
        text: res.error ?? 'Signoff rejected.'
      };
    }
    render();
  });
}

// Keep unused reference check happy for standalone exports
void runQuoteSimulation;
void exportDealMemoMarkdown;

async function bootstrap(): Promise<void> {
  const ws = await fetchWorkspaceState('DEAL-804');
  state.workspace = ws;
  const activeDeal = ws.deals.find((d) => d.dealId === ws.activeDealId) ?? ws.deals[0];
  syncDealContext(activeDeal);
  render();
}

void bootstrap();
