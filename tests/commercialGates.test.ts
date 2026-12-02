import assert from 'node:assert/strict';
import test from 'node:test';
import { buildInitialLedgers, cloneDeals, findDealByKeyOrId } from '../src/data/fixtures';
import { computeDealEconomics, evaluateDealApproval } from '../src/engine/commercialGates';

test('commercialGates: all 6 gates sum to max 100 points', () => {
  const deals = cloneDeals();
  const ev = evaluateDealApproval(deals[0], []);
  const maxSum = ev.gates.reduce((sum, g) => sum + g.maxPoints, 0);
  assert.equal(ev.gates.length, 6);
  assert.equal(maxSum, 100);
});

test('commercialGates: computeDealEconomics computes Net ARR, Net TCV, Day-1 Cash, and DSO carry', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  // 480,000 list ARR, 18% discount => 393,600 Net ARR, 24 mo => 787,200 Net TCV
  // 25% upfront => 196,800 Day-1 cash; NET_60 (1.4% * 0.75 = 1.05% carry drag)
  const econ = computeDealEconomics(deal804);
  assert.equal(econ.netArrUsd, 393600);
  assert.equal(econ.netTcvUsd, 787200);
  assert.equal(econ.day1CashUsd, 196800);
  assert.equal(econ.dsoDays, 60);
  assert.equal(econ.dsoCarryDragPct, 1.05);
  assert.equal(econ.dsoCarryCostUsd, Math.round(393600 * 0.0105));
});

test('commercialGates: NET_30 carries zero DSO financing drag', () => {
  const deals = cloneDeals();
  const deal855 = findDealByKeyOrId(deals, 'DEAL-855');
  const econ = computeDealEconomics(deal855);
  assert.equal(econ.dsoDays, 30);
  assert.equal(econ.dsoCarryDragPct, 0);
  assert.equal(econ.dsoCarryCostUsd, 0);
});

test('commercialGates: NET_90 with 10% upfront imposes 2.88% DSO carry drag', () => {
  const deals = cloneDeals();
  const deal819 = findDealByKeyOrId(deals, 'DEAL-819');
  const econ = computeDealEconomics(deal819);
  assert.equal(econ.dsoDays, 90);
  assert.equal(econ.dsoCarryDragPct, 2.88);
  assert.ok(econ.effectiveGrossMarginPct < econ.rawGrossMarginPct);
});

test('commercialGates: fixture baseline verdicts match expected portfolio states', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);

  const ev804 = evaluateDealApproval(findDealByKeyOrId(deals, 'DEAL-804'), ledgers['DEAL-804']);
  const ev819 = evaluateDealApproval(findDealByKeyOrId(deals, 'DEAL-819'), ledgers['DEAL-819']);
  const ev842 = evaluateDealApproval(findDealByKeyOrId(deals, 'DEAL-842'), ledgers['DEAL-842']);
  const ev855 = evaluateDealApproval(findDealByKeyOrId(deals, 'DEAL-855'), ledgers['DEAL-855']);

  assert.equal(ev804.verdict, 'DESK_REVIEW');
  assert.equal(ev819.verdict, 'EXEC_ESCALATE');
  assert.equal(ev842.verdict, 'DESK_REVIEW');
  assert.equal(ev855.verdict, 'DEAL_APPROVED');
});

test('commercialGates: strictly blocks AE self-approval on non-standard discount/terms', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  deal804.quorum.salesVpActor = { ...deal804.accountExecutive };
  const ev = evaluateDealApproval(deal804, []);
  assert.equal(ev.aeSelfApprovalBlocked, true);
  assert.equal(ev.verdict, 'EXEC_ESCALATE');
  const quorumGate = ev.gates.find((g) => g.gateKey === 'TEAMWORK_QUORUM')!;
  assert.equal(quorumGate.points, 0);
  assert.equal(quorumGate.status, 'BLOCKED');
});

test('commercialGates: blocks when Legal Counsel or Finance Controller matches AE accountId', () => {
  const deals = cloneDeals();
  const deal842 = findDealByKeyOrId(deals, 'DEAL-842');
  deal842.quorum.financeControllerActor = { ...deal842.accountExecutive };
  const ev = evaluateDealApproval(deal842, []);
  assert.equal(ev.aeSelfApprovalBlocked, true);
  assert.equal(ev.verdict, 'EXEC_ESCALATE');
});

test('commercialGates: deep discount breaches gross margin floor and blocks Gate 1', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  deal804.discountPct = 45;
  const ev = evaluateDealApproval(deal804, []);
  const g1 = ev.gates.find((g) => g.gateKey === 'MARGIN_AND_DISCOUNT')!;
  assert.equal(g1.status, 'BLOCKED');
  assert.equal(ev.verdict, 'EXEC_ESCALATE');
});

test('commercialGates: uncapped IP indemnity & unlimited liability force Legal gate BLOCKED', () => {
  const deals = cloneDeals();
  const deal855 = findDealByKeyOrId(deals, 'DEAL-855');
  deal855.legalPlaybook.uncappedIpIndemnity = true;
  deal855.legalPlaybook.liabilityCap = 'UNLIMITED';
  const ev = evaluateDealApproval(deal855, []);
  const g2 = ev.gates.find((g) => g.gateKey === 'LEGAL_MSA_REDLINES')!;
  assert.equal(g2.status, 'BLOCKED');
  assert.equal(ev.verdict, 'EXEC_ESCALATE');
});

test('commercialGates: missing countersigned DPA prevents DEAL_APPROVED', () => {
  const deals = cloneDeals();
  const deal855 = findDealByKeyOrId(deals, 'DEAL-855');
  deal855.infoSec.dpaSigned = false;
  const ev = evaluateDealApproval(deal855, []);
  const g4 = ev.gates.find((g) => g.gateKey === 'INFOSEC_PROCUREMENT')!;
  assert.equal(g4.points, 10);
  assert.equal(g4.status, 'REVIEW');
  assert.notEqual(ev.verdict, 'DEAL_APPROVED');
});

test('commercialGates: unapproved Finance credit deducts Gate 3 points and adds blocker', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  deal804.financeProfile.creditApproved = false;
  const ev = evaluateDealApproval(deal804, []);
  const g3 = ev.gates.find((g) => g.gateKey === 'FINANCE_CREDIT_BILLING')!;
  assert.ok(g3.points <= 6);
  assert.ok(ev.blockers.some((b) => b.includes('credit')));
});

test('commercialGates: empty audit ledger deducts Gate 6 points vs populated valid ledger', () => {
  const deals = cloneDeals();
  const deal855 = findDealByKeyOrId(deals, 'DEAL-855');
  const ledgers = buildInitialLedgers(deals);
  const withoutLedger = evaluateDealApproval(deal855, []);
  const withLedger = evaluateDealApproval(deal855, ledgers['DEAL-855']);
  const g6Without = withoutLedger.gates.find((g) => g.gateKey === 'QUARTER_SLA_AUDIT')!;
  const g6With = withLedger.gates.find((g) => g.gateKey === 'QUARTER_SLA_AUDIT')!;
  assert.ok(g6With.points > g6Without.points);
});

test('commercialGates: Confluence refs and Teamwork Graph nodes are populated in evaluation', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  const ev = evaluateDealApproval(deal804, []);
  assert.ok(ev.confluenceRefs.includes('CONF-LEG-104'));
  assert.ok(ev.confluenceRefs.includes('CONF-SEC-201'));
  assert.ok(ev.teamworkGraphNodes.includes(deal804.accountExecutive.graphNodeId));
});
