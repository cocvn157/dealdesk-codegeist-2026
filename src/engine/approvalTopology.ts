import type {
  ApprovalStageEdge,
  ApprovalStageId,
  ApprovalStageNode,
  ApprovalTopologyAnalysis,
  DealEvaluation,
  DealRecord,
  GateStatus
} from '../types';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function statusColors(status: GateStatus): {
  stroke: string;
  fill: string;
  badgeFill: string;
  badgeText: string;
  label: string;
} {
  if (status === 'PASS') {
    return {
      stroke: '#14532D',
      fill: '#FFFFFF',
      badgeFill: '#E6F4EA',
      badgeText: '#14532D',
      label: 'Cleared'
    };
  }
  if (status === 'REVIEW') {
    return {
      stroke: '#B45309',
      fill: '#FFFFFF',
      badgeFill: '#FEF3C7',
      badgeText: '#B45309',
      label: 'Review'
    };
  }
  return {
    stroke: '#9F1239',
    fill: '#FFF8F8',
    badgeFill: '#FCE8ED',
    badgeText: '#9F1239',
    label: 'Blocked'
  };
}

export function renderApprovalTopologySvg(analysis: {
  dealId: string;
  jiraIssueKey: string;
  nodes: ApprovalStageNode[];
  edges: ApprovalStageEdge[];
  criticalPathDays: number;
  aeSelfApprovalGuardStatus: 'ENFORCED_CLEAN' | 'BLOCKED_SELF_APPROVAL';
}): string {
  const width = 900;
  const height = 340;
  const cardWidth = 128;
  const cardHeight = 148;
  const gap = 18;
  const startX = 21;
  const cardY = 92;

  const nodePositions = new Map<ApprovalStageId, { x: number; y: number }>();
  analysis.nodes.forEach((node, idx) => {
    nodePositions.set(node.id, {
      x: startX + idx * (cardWidth + gap),
      y: cardY
    });
  });

  const guardFill =
    analysis.aeSelfApprovalGuardStatus === 'BLOCKED_SELF_APPROVAL' ? '#FCE8ED' : '#E6F4EA';
  const guardStroke =
    analysis.aeSelfApprovalGuardStatus === 'BLOCKED_SELF_APPROVAL' ? '#9F1239' : '#14532D';
  const guardLabel =
    analysis.aeSelfApprovalGuardStatus === 'BLOCKED_SELF_APPROVAL'
      ? 'AE Self-Approval Blocked'
      : 'AE Separation-of-Duties Verified';

  const edgeSvg = analysis.edges
    .map((edge) => {
      const fromPos = nodePositions.get(edge.from);
      const toPos = nodePositions.get(edge.to);
      if (!fromPos || !toPos) return '';
      const x1 = fromPos.x + cardWidth;
      const y1 = fromPos.y + cardHeight / 2;
      const x2 = toPos.x - 2;
      const y2 = toPos.y + cardHeight / 2;
      const stroke = edge.blocked ? '#9F1239' : '#57534E';
      const dash = edge.blocked ? ' stroke-dasharray="4 3"' : '';
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1.5"${dash} marker-end="url(#dealdesk-arrow)" />`;
    })
    .join('\n  ');

  const nodeSvg = analysis.nodes
    .map((node) => {
      const pos = nodePositions.get(node.id)!;
      const colors = statusColors(node.status);
      const shortOwner =
        node.ownerName.length > 16 ? `${node.ownerName.slice(0, 15)}…` : node.ownerName;
      const shortDetail =
        node.detail.length > 18 ? `${node.detail.slice(0, 17)}…` : node.detail;

      return `
  <g data-stage="${escapeXml(node.id)}">
    <rect x="${pos.x}" y="${pos.y}" width="${cardWidth}" height="${cardHeight}" rx="8" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="1.5" />
    <rect x="${pos.x + 10}" y="${pos.y + 10}" width="${cardWidth - 20}" height="22" rx="4" fill="${colors.badgeFill}" />
    <text x="${pos.x + cardWidth / 2}" y="${pos.y + 25}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="${colors.badgeText}">${escapeXml(colors.label)}</text>
    <text x="${pos.x + 10}" y="${pos.y + 52}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="#1C1917">${escapeXml(node.label)}</text>
    <text x="${pos.x + 10}" y="${pos.y + 72}" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#57534E">${escapeXml(shortOwner)}</text>
    <line x1="${pos.x + 10}" y1="${pos.y + 86}" x2="${pos.x + cardWidth - 10}" y2="${pos.y + 86}" stroke="#DDD6C8" stroke-width="1" />
    <text x="${pos.x + 10}" y="${pos.y + 105}" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#1C1917">${escapeXml(shortDetail)}</text>
    <text x="${pos.x + 10}" y="${pos.y + 128}" font-family="ui-monospace, SFMono-Regular, monospace" font-size="11" fill="#57534E">SLA ${node.durationSlaDays.toFixed(1)}d</text>
  </g>`;
    })
    .join('\n');

  const blockedNodes = analysis.nodes.filter((n) => n.status !== 'PASS');
  const footerText =
    blockedNodes.length === 0
      ? 'All 6 cross-functional stages cleared. Ready for executive signoff.'
      : `Active bottlenecks (${blockedNodes.length}): ${blockedNodes.map((b) => `${b.label} (${b.status})`).join(', ')}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Cross-functional stakeholder approval flow for ${escapeXml(analysis.dealId)}">
  <defs>
    <marker id="dealdesk-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="#57534E" />
    </marker>
  </defs>
  <rect x="0" y="0" width="${width}" height="${height}" rx="10" fill="#FBF9F5" stroke="#DDD6C8" stroke-width="1" />
  <text x="24" y="34" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="600" fill="#1C1917">Cross-Functional Approval Topology — ${escapeXml(analysis.jiraIssueKey)}</text>
  <text x="24" y="54" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="#57534E">Critical path SLA: ${analysis.criticalPathDays.toFixed(1)} business days</text>
  <rect x="636" y="20" width="240" height="28" rx="6" fill="${guardFill}" stroke="${guardStroke}" stroke-width="1" />
  <text x="756" y="38" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="${guardStroke}">${escapeXml(guardLabel)}</text>
  ${edgeSvg}
  ${nodeSvg}
  <rect x="24" y="274" width="852" height="42" rx="6" fill="#F4EFE6" stroke="#DDD6C8" stroke-width="1" />
  <text x="38" y="300" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="#1C1917">${escapeXml(footerText)}</text>
</svg>`;
}

export function analyzeApprovalTopology(
  deal: DealRecord,
  evaluation: DealEvaluation
): ApprovalTopologyAnalysis {
  const gateMap = new Map(evaluation.gates.map((g) => [g.gateKey, g]));
  const marginGate = gateMap.get('MARGIN_AND_DISCOUNT')!;
  const legalGate = gateMap.get('LEGAL_MSA_REDLINES')!;
  const financeGate = gateMap.get('FINANCE_CREDIT_BILLING')!;
  const secGate = gateMap.get('INFOSEC_PROCUREMENT')!;
  const quorumGate = gateMap.get('TEAMWORK_QUORUM')!;

  const aeStatus: GateStatus = evaluation.aeSelfApprovalBlocked ? 'BLOCKED' : 'PASS';
  const deskStatus: GateStatus =
    marginGate.status === 'BLOCKED'
      ? 'BLOCKED'
      : marginGate.status === 'REVIEW'
        ? 'REVIEW'
        : 'PASS';

  const vpStatus: GateStatus = evaluation.aeSelfApprovalBlocked
    ? 'BLOCKED'
    : quorumGate.status === 'PASS' && evaluation.verdict === 'DEAL_APPROVED'
      ? 'PASS'
      : deal.quorum.salesVpSigned
        ? 'PASS'
        : evaluation.isNonStandardDeal
          ? 'REVIEW'
          : 'PASS';

  const nodes: ApprovalStageNode[] = [
    {
      id: 'AE',
      label: 'AE Quote',
      ownerName: deal.accountExecutive.displayName,
      teamName: deal.accountExecutive.teamName,
      graphNodeId: deal.accountExecutive.graphNodeId,
      status: aeStatus,
      detail: evaluation.aeSelfApprovalBlocked
        ? 'Self-approval blocked'
        : `${evaluation.economics.discountPct.toFixed(1)}% disc`,
      durationSlaDays: 0.5,
      confluenceRef: null
    },
    {
      id: 'DEAL_DESK',
      label: 'Deal Desk',
      ownerName: 'Deal Desk Lead',
      teamName: 'Revenue Operations',
      graphNodeId: 'tg:team:deal-desk',
      status: deskStatus,
      detail: `${evaluation.economics.effectiveGrossMarginPct.toFixed(1)}% GM`,
      durationSlaDays: deskStatus === 'PASS' ? 0.5 : 1.5,
      confluenceRef: null
    },
    {
      id: 'LEGAL',
      label: 'Legal',
      ownerName: deal.quorum.legalCounselActor?.displayName ?? 'Legal Review Queue',
      teamName: deal.quorum.legalCounselActor?.teamName ?? 'Commercial Legal',
      graphNodeId: deal.quorum.legalCounselActor?.graphNodeId ?? 'tg:team:commercial-legal',
      status: legalGate.status,
      detail:
        deal.legalPlaybook.openRedlineCount > 0
          ? `${deal.legalPlaybook.openRedlineCount} redline(s)`
          : deal.legalPlaybook.liabilityCap.replace('_', ' '),
      durationSlaDays: legalGate.status === 'PASS' ? 1.0 : legalGate.status === 'REVIEW' ? 2.5 : 4.0,
      confluenceRef: deal.legalPlaybook.playbookId
    },
    {
      id: 'FINANCE',
      label: 'Finance',
      ownerName: deal.quorum.financeControllerActor?.displayName ?? 'Controller Queue',
      teamName: deal.quorum.financeControllerActor?.teamName ?? 'Revenue Finance',
      graphNodeId: deal.quorum.financeControllerActor?.graphNodeId ?? 'tg:team:revenue-finance',
      status: financeGate.status,
      detail: `${deal.paymentTerms.replace('_', '-')} / ${deal.upfrontPrepaymentPct}%`,
      durationSlaDays: financeGate.status === 'PASS' ? 0.5 : financeGate.status === 'REVIEW' ? 1.5 : 3.0,
      confluenceRef: null
    },
    {
      id: 'INFOSEC',
      label: 'InfoSec',
      ownerName: 'Security Governance',
      teamName: 'Trust & Procurement',
      graphNodeId: 'tg:team:infosec-trust',
      status: secGate.status,
      detail: deal.infoSec.dpaSigned ? 'DPA & SOC2 ready' : 'DPA hold active',
      durationSlaDays: secGate.status === 'PASS' ? 0.5 : 2.0,
      confluenceRef: deal.infoSec.dpaDocId
    },
    {
      id: 'VP_SIGNOFF',
      label: 'VP Signoff',
      ownerName: deal.quorum.salesVpActor?.displayName ?? 'Exec Approver Queue',
      teamName: deal.quorum.salesVpActor?.teamName ?? 'Executive Revenue',
      graphNodeId: deal.quorum.salesVpActor?.graphNodeId ?? 'tg:team:exec-sales',
      status: vpStatus,
      detail: evaluation.verdict.replace('_', ' '),
      durationSlaDays: vpStatus === 'PASS' ? 0.5 : 1.0,
      confluenceRef: null
    }
  ];

  const edges: ApprovalStageEdge[] = [
    {
      from: 'AE',
      to: 'DEAL_DESK',
      label: 'Submit quote',
      blocked: aeStatus === 'BLOCKED'
    },
    {
      from: 'DEAL_DESK',
      to: 'LEGAL',
      label: 'MSA review',
      blocked: deskStatus === 'BLOCKED' || legalGate.status === 'BLOCKED'
    },
    {
      from: 'LEGAL',
      to: 'FINANCE',
      label: 'Terms & credit',
      blocked: legalGate.status === 'BLOCKED' || financeGate.status === 'BLOCKED'
    },
    {
      from: 'FINANCE',
      to: 'INFOSEC',
      label: 'DPA & SOC2',
      blocked: financeGate.status === 'BLOCKED' || secGate.status === 'BLOCKED'
    },
    {
      from: 'INFOSEC',
      to: 'VP_SIGNOFF',
      label: 'Final quorum',
      blocked: vpStatus === 'BLOCKED' || secGate.status === 'BLOCKED'
    }
  ];

  const bottlenecks = nodes
    .filter((n) => n.status !== 'PASS')
    .map((n) => ({
      stageId: n.id,
      stageLabel: n.label,
      status: n.status,
      reason: `${n.label}: ${n.detail} (${n.ownerName})`
    }));

  const criticalPathDays = Number(
    nodes.reduce((sum, n) => sum + n.durationSlaDays, 0).toFixed(1)
  );
  const aeSelfApprovalGuardStatus = evaluation.aeSelfApprovalBlocked
    ? 'BLOCKED_SELF_APPROVAL'
    : 'ENFORCED_CLEAN';

  const svgMarkup = renderApprovalTopologySvg({
    dealId: deal.dealId,
    jiraIssueKey: deal.jiraIssueKey,
    nodes,
    edges,
    criticalPathDays,
    aeSelfApprovalGuardStatus
  });

  return {
    dealId: deal.dealId,
    jiraIssueKey: deal.jiraIssueKey,
    nodes,
    edges,
    bottlenecks,
    criticalPathDays,
    canAutoApprove: bottlenecks.length === 0 && !evaluation.isNonStandardDeal,
    aeSelfApprovalGuardStatus,
    svgMarkup
  };
}
