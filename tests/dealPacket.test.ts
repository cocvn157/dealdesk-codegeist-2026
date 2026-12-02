import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { buildInitialLedgers, cloneDeals, findDealByKeyOrId } from '../src/data/fixtures';
import { analyzeApprovalTopology } from '../src/engine/approvalTopology';
import { evaluateDealApproval } from '../src/engine/commercialGates';
import {
  GENESIS_HASH,
  appendExecSignoffEntry,
  exportDealMemoAdf,
  exportDealMemoMarkdown,
  sha256Hex,
  tamperLedgerForDrill,
  verifyLedgerChain
} from '../src/engine/dealPacket';

test('dealPacket: pure-TS FIPS 180-4 SHA-256 matches Node crypto across ASCII and UTF-8', () => {
  const vectors = [
    '',
    'abc',
    'DealDesk Context — Executive Deal Room ($480,000 ARR)',
    'Tiếng Việt UTF-8 check: Lưu Quốc Trung @cocvn157 ✓',
    'a'.repeat(200)
  ];
  for (const v of vectors) {
    const expected = createHash('sha256').update(v, 'utf8').digest('hex');
    assert.equal(sha256Hex(v), expected);
  }
});

test('dealPacket: all initial fixture ledgers pass SHA-256 chain verification', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  for (const deal of deals) {
    const verification = verifyLedgerChain(ledgers[deal.dealId]);
    assert.equal(verification.valid, true);
    assert.equal(verification.tamperedSeq, null);
    assert.equal(verification.entryCount, 1);
  }
});

test('dealPacket: empty ledger verifies cleanly at GENESIS_HASH', () => {
  const verification = verifyLedgerChain([]);
  assert.equal(verification.valid, true);
  assert.equal(verification.latestHash, GENESIS_HASH);
});

test('dealPacket: appending executive signoff increments seq and chains prevHash', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  const existing = ledgers['DEAL-804'];
  const ev = evaluateDealApproval(deal804, existing);

  const appended = appendExecSignoffEntry(deal804, ev, existing, {
    verdict: 'DESK_REVIEW',
    signerId: 'acc-fin-marcus',
    signerName: 'Marcus Sterling',
    signerRole: 'Finance Controller',
    rationale: 'Cleared D&B Prime credit line; Net-60 carry documented.',
    timestampIso: '2026-12-02T10:00:00.000Z'
  });

  assert.equal(appended.ok, true);
  assert.equal(appended.entry?.seq, 2);
  assert.equal(appended.entry?.prevHash, existing[0].entryHash);
  assert.equal(appended.verification.valid, true);
  assert.equal(appended.verification.entryCount, 2);
});

test('dealPacket: strictly blocks AE self-approval when appending DEAL_APPROVED on non-standard deal', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  const existing = ledgers['DEAL-804'];
  const ev = evaluateDealApproval(deal804, existing);

  const res = appendExecSignoffEntry(deal804, ev, existing, {
    verdict: 'DEAL_APPROVED',
    signerId: deal804.accountExecutive.accountId,
    signerName: deal804.accountExecutive.displayName,
    signerRole: deal804.accountExecutive.role,
    rationale: 'Self-approving my own 18% discount.'
  });

  assert.equal(res.ok, false);
  assert.ok(res.error?.includes('Anti-self-approval block'));
  assert.equal(res.ledger.length, existing.length);
});

test('dealPacket: tamperLedgerForDrill triggers SHA-256 verification failure on exact seq', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const clean = ledgers['DEAL-804'];
  const tampered = tamperLedgerForDrill(clean, 1);

  const verification = verifyLedgerChain(tampered);
  assert.equal(verification.valid, false);
  assert.equal(verification.tamperedSeq, 1);
  assert.ok(verification.reason.includes('SHA-256 digest mismatch'));
});

test('dealPacket: detects prevHash chain corruption', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const corrupted = ledgers['DEAL-855'].map((e) => ({ ...e, prevHash: 'f'.repeat(64) }));
  const verification = verifyLedgerChain(corrupted);
  assert.equal(verification.valid, false);
  assert.equal(verification.tamperedSeq, 1);
});

test('dealPacket: rejects missing signer or rationale', () => {
  const deals = cloneDeals();
  const deal855 = findDealByKeyOrId(deals, 'DEAL-855');
  const ev = evaluateDealApproval(deal855, []);
  const res = appendExecSignoffEntry(deal855, ev, [], {
    verdict: 'DEAL_APPROVED',
    signerId: '',
    signerName: 'Test',
    rationale: ''
  });
  assert.equal(res.ok, false);
});

test('dealPacket: exportDealMemoMarkdown includes economics, gates, and SHA-256 digest', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  const ledger = ledgers['DEAL-804'];
  const ev = evaluateDealApproval(deal804, ledger);
  const topo = analyzeApprovalTopology(deal804, ev);

  const md = exportDealMemoMarkdown(deal804, ev, topo, ledger);
  assert.ok(md.includes('Northstar Retail Group'));
  assert.ok(md.includes('DEAL-804'));
  assert.ok(md.includes('$393,600'));
  assert.ok(md.includes(ledger[0].entryHash));
});

test('dealPacket: exportDealMemoAdf returns valid Atlassian Jira ADF v1 document', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const deal855 = findDealByKeyOrId(deals, 'DEAL-855');
  const ledger = ledgers['DEAL-855'];
  const ev = evaluateDealApproval(deal855, ledger);
  const topo = analyzeApprovalTopology(deal855, ev);

  const adf = exportDealMemoAdf(deal855, ev, topo, ledger);
  assert.equal(adf.version, 1);
  assert.equal(adf.type, 'doc');
  assert.ok(Array.isArray(adf.content));
  assert.ok(adf.content.length >= 3);
});
