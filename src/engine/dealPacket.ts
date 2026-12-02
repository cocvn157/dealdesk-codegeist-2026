import type {
  ApprovalTopologyAnalysis,
  DealEvaluation,
  DealRecord,
  DealVerdict,
  ExecLedgerEntry,
  LedgerVerificationResult
} from '../types';

export const GENESIS_HASH = '0'.repeat(64);

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

/**
 * Pure-TypeScript FIPS 180-4 SHA-256 implementation for deterministic hashing
 * across Node.js Forge runtime and browser Custom UI without external deps.
 */
export function sha256Hex(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

export function computeEntryHash(entry: Omit<ExecLedgerEntry, 'entryHash'>): string {
  const canonical = JSON.stringify({
    seq: entry.seq,
    timestampIso: entry.timestampIso,
    dealId: entry.dealId,
    jiraIssueKey: entry.jiraIssueKey,
    verdict: entry.verdict,
    signerId: entry.signerId,
    signerName: entry.signerName,
    signerRole: entry.signerRole,
    rationale: entry.rationale,
    netArrUsd: entry.netArrUsd,
    netTcvUsd: entry.netTcvUsd,
    effectiveGrossMarginPct: entry.effectiveGrossMarginPct,
    prevHash: entry.prevHash
  });
  return sha256Hex(canonical);
}

export function buildLedgerFromSeeds(
  deal: DealRecord,
  evaluation: DealEvaluation
): ExecLedgerEntry[] {
  const entries: ExecLedgerEntry[] = [];
  let prevHash = GENESIS_HASH;
  for (const seed of deal.initialLedgerSeed) {
    const base: Omit<ExecLedgerEntry, 'entryHash'> = {
      seq: seed.seq,
      timestampIso: seed.timestampIso,
      dealId: deal.dealId,
      jiraIssueKey: deal.jiraIssueKey,
      verdict: seed.verdict,
      signerId: seed.signerId,
      signerName: seed.signerName,
      signerRole: seed.signerRole,
      rationale: seed.rationale,
      netArrUsd: evaluation.economics.netArrUsd,
      netTcvUsd: evaluation.economics.netTcvUsd,
      effectiveGrossMarginPct: evaluation.economics.effectiveGrossMarginPct,
      prevHash
    };
    const entryHash = computeEntryHash(base);
    entries.push({ ...base, entryHash });
    prevHash = entryHash;
  }
  return entries;
}

export function verifyLedgerChain(ledger: ExecLedgerEntry[]): LedgerVerificationResult {
  if (ledger.length === 0) {
    return {
      valid: true,
      entryCount: 0,
      latestHash: GENESIS_HASH,
      tamperedSeq: null,
      reason: 'Empty ledger at genesis state.'
    };
  }

  let expectedPrev = GENESIS_HASH;
  for (let i = 0; i < ledger.length; i++) {
    const entry = ledger[i];
    if (entry.seq !== i + 1) {
      return {
        valid: false,
        entryCount: ledger.length,
        latestHash: ledger[ledger.length - 1].entryHash,
        tamperedSeq: entry.seq,
        reason: `Sequence discontinuity at index ${i}: expected ${i + 1}, got ${entry.seq}.`
      };
    }
    if (entry.prevHash !== expectedPrev) {
      return {
        valid: false,
        entryCount: ledger.length,
        latestHash: ledger[ledger.length - 1].entryHash,
        tamperedSeq: entry.seq,
        reason: `Previous hash mismatch at sequence #${entry.seq}.`
      };
    }
    const recomputed = computeEntryHash({
      seq: entry.seq,
      timestampIso: entry.timestampIso,
      dealId: entry.dealId,
      jiraIssueKey: entry.jiraIssueKey,
      verdict: entry.verdict,
      signerId: entry.signerId,
      signerName: entry.signerName,
      signerRole: entry.signerRole,
      rationale: entry.rationale,
      netArrUsd: entry.netArrUsd,
      netTcvUsd: entry.netTcvUsd,
      effectiveGrossMarginPct: entry.effectiveGrossMarginPct,
      prevHash: entry.prevHash
    });
    if (recomputed !== entry.entryHash) {
      return {
        valid: false,
        entryCount: ledger.length,
        latestHash: ledger[ledger.length - 1].entryHash,
        tamperedSeq: entry.seq,
        reason: `SHA-256 digest mismatch detected at sequence #${entry.seq} (tampered payload).`
      };
    }
    expectedPrev = entry.entryHash;
  }

  return {
    valid: true,
    entryCount: ledger.length,
    latestHash: expectedPrev,
    tamperedSeq: null,
    reason: `Verified ${ledger.length} FIPS 180-4 SHA-256 chained signoff entries.`
  };
}

export function appendExecSignoffEntry(
  deal: DealRecord,
  evaluation: DealEvaluation,
  existingLedger: ExecLedgerEntry[],
  input: {
    verdict: DealVerdict;
    signerId: string;
    signerName: string;
    signerRole?: string;
    rationale: string;
    timestampIso?: string;
  }
): {
  ok: boolean;
  error?: string;
  entry?: ExecLedgerEntry;
  ledger: ExecLedgerEntry[];
  verification: LedgerVerificationResult;
} {
  const currentVerification = verifyLedgerChain(existingLedger);
  if (!currentVerification.valid) {
    return {
      ok: false,
      error: `Cannot append signoff to corrupted ledger: ${currentVerification.reason}`,
      ledger: existingLedger,
      verification: currentVerification
    };
  }

  if (
    evaluation.isNonStandardDeal &&
    input.signerId.trim() === deal.accountExecutive.accountId &&
    input.verdict === 'DEAL_APPROVED'
  ) {
    return {
      ok: false,
      error: `Anti-self-approval block: Account Executive ${deal.accountExecutive.displayName} (${deal.accountExecutive.accountId}) cannot approve non-standard deal ${deal.dealId}.`,
      ledger: existingLedger,
      verification: currentVerification
    };
  }

  if (!input.signerId.trim() || !input.signerName.trim() || !input.rationale.trim()) {
    return {
      ok: false,
      error: 'Signer ID, Signer Name, and Rationale are required for SHA-256 executive signoff.',
      ledger: existingLedger,
      verification: currentVerification
    };
  }

  const prevHash =
    existingLedger.length > 0
      ? existingLedger[existingLedger.length - 1].entryHash
      : GENESIS_HASH;
  const seq = existingLedger.length + 1;

  const base: Omit<ExecLedgerEntry, 'entryHash'> = {
    seq,
    timestampIso: input.timestampIso ?? new Date().toISOString(),
    dealId: deal.dealId,
    jiraIssueKey: deal.jiraIssueKey,
    verdict: input.verdict,
    signerId: input.signerId.trim(),
    signerName: input.signerName.trim(),
    signerRole: (input.signerRole ?? 'Executive Approver').trim(),
    rationale: input.rationale.trim(),
    netArrUsd: evaluation.economics.netArrUsd,
    netTcvUsd: evaluation.economics.netTcvUsd,
    effectiveGrossMarginPct: evaluation.economics.effectiveGrossMarginPct,
    prevHash
  };
  const entry: ExecLedgerEntry = {
    ...base,
    entryHash: computeEntryHash(base)
  };
  const nextLedger = [...existingLedger, entry];
  return {
    ok: true,
    entry,
    ledger: nextLedger,
    verification: verifyLedgerChain(nextLedger)
  };
}

export function tamperLedgerForDrill(
  ledger: ExecLedgerEntry[],
  targetSeq?: number
): ExecLedgerEntry[] {
  if (ledger.length === 0) return [];
  const seqToTamper = targetSeq ?? ledger[ledger.length - 1].seq;
  return ledger.map((entry) => {
    if (entry.seq !== seqToTamper) return { ...entry };
    return {
      ...entry,
      netTcvUsd: entry.netTcvUsd + 150_000,
      rationale: `${entry.rationale} [UNAUTHORIZED TERM OVERRIDE]`
    };
  });
}

export function exportDealMemoMarkdown(
  deal: DealRecord,
  evaluation: DealEvaluation,
  topology: ApprovalTopologyAnalysis,
  ledger: ExecLedgerEntry[]
): string {
  const verification = verifyLedgerChain(ledger);
  const econ = evaluation.economics;
  const gateRows = evaluation.gates
    .map(
      (g) =>
        `| ${g.gateName} | ${g.points}/${g.maxPoints} | ${g.status} | ${g.findings[0] ?? ''} |`
    )
    .join('\n');

  const ledgerRows = ledger
    .map(
      (e) =>
        `- **#${e.seq} ${e.verdict}** by ${e.signerName} (${e.signerRole}) on ${e.timestampIso} — \`${e.entryHash.slice(0, 16)}…\` — ${e.rationale}`
    )
    .join('\n');

  return `# Executive Deal Memo — ${deal.accountName} (${deal.jiraIssueKey})

- **Deal ID:** ${deal.dealId}
- **Quarter:** ${deal.quarter} (${deal.daysToQuarterClose}d to close)
- **Verdict:** **${evaluation.verdict}** (${evaluation.totalScore}/100)
- **AE Owner:** ${deal.accountExecutive.displayName} (\`${deal.accountExecutive.graphNodeId}\`)
- **AE Self-Approval Guard:** ${topology.aeSelfApprovalGuardStatus}

## Commercial Economics

- **List ARR:** $${econ.listArrUsd.toLocaleString('en-US')}
- **Blended Discount:** ${econ.discountPct.toFixed(1)}% (Band Cap: ${deal.standardDiscountCapPct.toFixed(1)}%)
- **Net ARR:** $${econ.netArrUsd.toLocaleString('en-US')}
- **Contract Term:** ${deal.contractTermMonths} months
- **Net TCV:** $${econ.netTcvUsd.toLocaleString('en-US')}
- **Payment Terms & Prepayment:** ${deal.paymentTerms} (${deal.upfrontPrepaymentPct}% upfront -> $${econ.day1CashUsd.toLocaleString('en-US')} Day-1 cash)
- **Effective Gross Margin:** ${econ.effectiveGrossMarginPct.toFixed(2)}% (Floor: ${deal.marginFloorPct.toFixed(1)}%, DSO Carry Drag: ${econ.dsoCarryDragPct.toFixed(2)}% / $${econ.dsoCarryCostUsd.toLocaleString('en-US')})

## Six Commercial Approval Gates

| Gate | Score | Status | Primary Finding |
| --- | --- | --- | --- |
${gateRows}

## Bottlenecks & Confluence Evidence

- **Confluence Playbook & InfoSec Refs:** ${evaluation.confluenceRefs.join(', ')}
- **Teamwork Graph Nodes:** ${evaluation.teamworkGraphNodes.join(', ')}
- **Critical Path SLA:** ${topology.criticalPathDays} business days
${
  topology.bottlenecks.length === 0
    ? '- No active approval bottlenecks.'
    : topology.bottlenecks.map((b) => `- **${b.stageLabel} (${b.status}):** ${b.reason}`).join('\n')
}

## FIPS 180-4 SHA-256 Signoff Ledger

- **Chain Integrity:** ${verification.valid ? 'VALID' : 'TAMPERED'} (${verification.reason})
- **Latest Digest:** \`${verification.latestHash}\`
${ledgerRows || '- No signoff entries recorded yet.'}
`;
}

export function exportDealMemoAdf(
  deal: DealRecord,
  evaluation: DealEvaluation,
  topology: ApprovalTopologyAnalysis,
  ledger: ExecLedgerEntry[]
): {
  version: 1;
  type: 'doc';
  content: Array<Record<string, unknown>>;
} {
  const econ = evaluation.economics;
  const verification = verifyLedgerChain(ledger);

  return {
    version: 1,
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [
          {
            type: 'text',
            text: `DealDesk Executive Memo — ${deal.accountName} (${deal.jiraIssueKey})`
          }
        ]
      },
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: `Verdict: ${evaluation.verdict} (${evaluation.totalScore}/100) | Net ARR: $${econ.netArrUsd.toLocaleString('en-US')} | Net TCV: $${econ.netTcvUsd.toLocaleString('en-US')} | Effective Gross Margin: ${econ.effectiveGrossMarginPct.toFixed(2)}% | Payment: ${deal.paymentTerms} (${deal.upfrontPrepaymentPct}% upfront)`
          }
        ]
      },
      {
        type: 'bulletList',
        content: [
          ...evaluation.gates.map((g) => ({
            type: 'listItem',
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: `[${g.status}] ${g.gateName}: ${g.points}/${g.maxPoints} — ${g.findings[0] ?? ''}`
                  }
                ]
              }
            ]
          })),
          {
            type: 'listItem',
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: `Approval Topology SLA: ${topology.criticalPathDays}d | Guard: ${topology.aeSelfApprovalGuardStatus} | Ledger Digest: ${verification.latestHash.slice(0, 16)}... (${verification.valid ? 'VALID' : 'TAMPERED'})`
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  };
}
