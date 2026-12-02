import assert from 'node:assert/strict';
import test from 'node:test';
import { buildInitialLedgers, cloneDeals, findDealByKeyOrId } from '../src/data/fixtures';
import { simulateQuoteMargin } from '../src/engine/quoteSimulator';

test('quoteSimulator: never mutates baseline DealRecord', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');
  const snapshotBefore = JSON.stringify(deal804);

  simulateQuoteMargin(deal804, {
    discountPct: 12,
    contractTermMonths: 36,
    paymentTerms: 'NET_30',
    upfrontPrepaymentPct: 100,
    capLiabilityAt2xArr: true,
    attachSignedDpa: true,
    assignFinanceController: true
  });

  assert.equal(JSON.stringify(deal804), snapshotBefore);
});

test('quoteSimulator: promotes DEAL-804 from DESK_REVIEW to DEAL_APPROVED with fallback structure', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');

  const res = simulateQuoteMargin(
    deal804,
    {
      discountPct: 15,
      paymentTerms: 'NET_30',
      upfrontPrepaymentPct: 50,
      capLiabilityAt2xArr: true,
      assignFinanceController: true
    },
    ledgers['DEAL-804']
  );

  assert.equal(res.baseline.verdict, 'DESK_REVIEW');
  assert.equal(res.simulated.verdict, 'DEAL_APPROVED');
  assert.ok(res.deltas.scoreDelta > 15);
  assert.ok(res.deltas.effectiveMarginDeltaPct > 0);
  assert.ok(res.deltas.day1CashDeltaUsd > 0);
});

test('quoteSimulator: attaching countersigned DPA resolves DEAL-842 DPA Hold to DEAL_APPROVED', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const deal842 = findDealByKeyOrId(deals, 'DEAL-842');

  const res = simulateQuoteMargin(
    deal842,
    {
      attachSignedDpa: true,
      capLiabilityAt2xArr: true
    },
    ledgers['DEAL-842']
  );

  assert.equal(res.baseline.verdict, 'DESK_REVIEW');
  assert.equal(res.simulated.verdict, 'DEAL_APPROVED');
});

test('quoteSimulator: rescues DEAL-819 from EXEC_ESCALATE when commercial, legal, and quorum fixes apply', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const deal819 = findDealByKeyOrId(deals, 'DEAL-819');

  const res = simulateQuoteMargin(
    deal819,
    {
      discountPct: 15,
      paymentTerms: 'NET_30',
      upfrontPrepaymentPct: 50,
      capLiabilityAt2xArr: true,
      attachSignedDpa: true,
      assignFinanceController: true,
      assignIndependentSalesVp: true
    },
    ledgers['DEAL-819']
  );

  assert.equal(res.baseline.verdict, 'EXEC_ESCALATE');
  assert.equal(res.simulated.verdict, 'DEAL_APPROVED');
  assert.equal(res.simulated.aeSelfApprovalBlocked, false);
});

test('quoteSimulator: changing contract term from 12 to 36 months triples Net TCV while keeping Net ARR fixed', () => {
  const deals = cloneDeals();
  const deal855 = findDealByKeyOrId(deals, 'DEAL-855');

  const res = simulateQuoteMargin(deal855, { contractTermMonths: 36 });
  assert.equal(res.simulated.economics.netArrUsd, res.baseline.economics.netArrUsd);
  assert.equal(res.simulated.economics.netTcvUsd, res.baseline.economics.netTcvUsd * 3);
});

test('quoteSimulator: switching NET_90 to NET_30 eliminates DSO carry cost', () => {
  const deals = cloneDeals();
  const deal819 = findDealByKeyOrId(deals, 'DEAL-819');

  const res = simulateQuoteMargin(deal819, { paymentTerms: 'NET_30' });
  assert.equal(res.simulated.economics.dsoCarryCostUsd, 0);
  assert.ok(res.deltas.dsoCarryDeltaUsd < 0);
});

test('quoteSimulator: clamps extreme discount and prepayment inputs safely', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');

  const res = simulateQuoteMargin(deal804, {
    discountPct: 120,
    upfrontPrepaymentPct: 250
  });
  assert.equal(res.simulated.economics.discountPct, 50);
  assert.equal(res.simulated.economics.day1CashUsd, res.simulated.economics.netTcvUsd);
});

test('quoteSimulator: tracks appliedAdjustments descriptions accurately', () => {
  const deals = cloneDeals();
  const deal804 = findDealByKeyOrId(deals, 'DEAL-804');

  const res = simulateQuoteMargin(deal804, {
    paymentTerms: 'NET_30',
    capLiabilityAt2xArr: true
  });
  assert.equal(res.appliedAdjustments.length, 2);
  assert.ok(res.appliedAdjustments.some((a) => a.includes('NET_30')));
  assert.ok(res.appliedAdjustments.some((a) => a.includes('2x ARR')));
});
