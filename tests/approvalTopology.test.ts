import assert from 'node:assert/strict';
import test from 'node:test';
import { buildInitialLedgers, cloneDeals, findDealByKeyOrId } from '../src/data/fixtures';
import { analyzeApprovalTopology } from '../src/engine/approvalTopology';
import { evaluateDealApproval } from '../src/engine/commercialGates';

test('approvalTopology: builds exact 6-stage pipeline AE -> Deal Desk -> Legal -> Finance -> InfoSec -> VP Signoff', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  const ev = evaluateDealApproval(deal804, []);
  const topo = analyzeApprovalTopology(deal804, ev);

  assert.deepEqual(
    topo.nodes.map((n) => n.id),
    ['AE', 'DEAL_DESK', 'LEGAL', 'FINANCE', 'INFOSEC', 'VP_SIGNOFF']
  );
  assert.equal(topo.edges.length, 5);
});

test('approvalTopology: detects zero bottlenecks on DEAL-855 approved deal', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const deal855 = findDealByKeyOrId(deals, 'DEAL-855');
  const ev = evaluateDealApproval(deal855, ledgers['DEAL-855']);
  const topo = analyzeApprovalTopology(deal855, ev);

  assert.equal(topo.bottlenecks.length, 0);
  assert.equal(topo.aeSelfApprovalGuardStatus, 'ENFORCED_CLEAN');
  assert.equal(topo.canAutoApprove, true);
});

test('approvalTopology: flags BLOCKED_SELF_APPROVAL and multiple bottlenecks on DEAL-819', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const deal819 = findDealByKeyOrId(deals, 'DEAL-819');
  const ev = evaluateDealApproval(deal819, ledgers['DEAL-819']);
  const topo = analyzeApprovalTopology(deal819, ev);

  assert.equal(topo.aeSelfApprovalGuardStatus, 'BLOCKED_SELF_APPROVAL');
  assert.ok(topo.bottlenecks.length >= 4);
  assert.ok(topo.svgMarkup.includes('AE Self-Approval Blocked'));
});

test('approvalTopology: flags InfoSec DPA bottleneck on DEAL-842', () => {
  const deals = cloneDeals();
  const deal842 = findDealByKeyOrId(deals, 'DEAL-842');
  const ev = evaluateDealApproval(deal842, []);
  const topo = analyzeApprovalTopology(deal842, ev);

  const infosec = topo.nodes.find((n) => n.id === 'INFOSEC')!;
  assert.equal(infosec.status, 'REVIEW');
  assert.ok(topo.bottlenecks.some((b) => b.stageId === 'INFOSEC'));
});

test('approvalTopology: SVG uses explicit width="900" height="340" viewBox="0 0 900 340" and zero height="auto"', () => {
  const deals = cloneDeals();
  for (const deal of deals) {
    const ev = evaluateDealApproval(deal, []);
    const topo = analyzeApprovalTopology(deal, ev);
    assert.ok(topo.svgMarkup.includes('width="900"'));
    assert.ok(topo.svgMarkup.includes('height="340"'));
    assert.ok(topo.svgMarkup.includes('viewBox="0 0 900 340"'));
    assert.equal(topo.svgMarkup.includes('height="auto"'), false);
  }
});

test('approvalTopology: criticalPathDays equals sum of stage SLA budgets', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  const ev = evaluateDealApproval(deal804, []);
  const topo = analyzeApprovalTopology(deal804, ev);

  const sum = Number(topo.nodes.reduce((s, n) => s + n.durationSlaDays, 0).toFixed(1));
  assert.equal(topo.criticalPathDays, sum);
  assert.ok(topo.criticalPathDays > 0);
});
