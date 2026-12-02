import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { buildInitialLedgers, cloneDeals } from '../src/data/fixtures';
import { dispatchMcpTool } from '../src/engine/mcpWorkbench';

const rootDir = path.resolve(__dirname, '..', '..');

test('mcpWorkbench: evaluate-deal-approval returns grounded 5-step trace and citations', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const res = dispatchMcpTool(
    'evaluate-deal-approval',
    { dealOrIssueKey: 'DEAL-804' },
    { deals, ledgers }
  );

  assert.equal(res.ok, true);
  assert.equal(res.reasoningTrace.length, 5);
  assert.ok(res.citations.jiraKeys.includes('DEAL-804'));
  assert.ok(res.citations.confluenceIds.includes('CONF-LEG-104'));
  assert.ok(res.citations.teamworkGraphNodes.length >= 2);
});

test('mcpWorkbench: simulate-quote-margin evaluates What-If via MCP without mutating deal', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const originalDiscount = deals[0].discountPct;
  const res = dispatchMcpTool(
    'simulate-quote-margin',
    {
      dealOrIssueKey: 'DEAL-804',
      discountPct: 12,
      paymentTerms: 'NET_30',
      upfrontPrepaymentPct: 100,
      capLiabilityAt2xArr: true,
      assignFinanceController: true
    },
    { deals, ledgers }
  );

  assert.equal(res.ok, true);
  assert.equal(res.reasoningTrace.length, 5);
  assert.equal(deals[0].discountPct, originalDiscount);
  assert.ok(res.summary.includes('DEAL_APPROVED'));
});

test('mcpWorkbench: audit-quarter-pipeline filters and ranks quarter deals', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const res = dispatchMcpTool(
    'audit-quarter-pipeline',
    { projectOrQuarterKey: 'FY26-Q4', verdictFilter: 'EXEC_ESCALATE' },
    { deals, ledgers }
  );

  assert.equal(res.ok, true);
  assert.equal(res.reasoningTrace.length, 5);
  const data = res.data as { escalatedCount: number; deals: Array<{ jiraIssueKey: string }> };
  assert.equal(data.escalatedCount, 1);
  assert.equal(data.deals[0].jiraIssueKey, 'DEAL-819');
});

test('mcpWorkbench: record-exec-signoff appends valid signoff and rejects AE self-approval', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);

  const blocked = dispatchMcpTool(
    'record-exec-signoff',
    {
      dealOrIssueKey: 'DEAL-804',
      verdict: 'DEAL_APPROVED',
      signerId: deals[0].accountExecutive.accountId,
      signerName: deals[0].accountExecutive.displayName,
      rationale: 'Trying to self-approve'
    },
    { deals, ledgers }
  );
  assert.equal(blocked.ok, false);

  const allowed = dispatchMcpTool(
    'record-exec-signoff',
    {
      dealOrIssueKey: 'DEAL-804',
      verdict: 'DESK_REVIEW',
      signerId: 'acc-fin-marcus',
      signerName: 'Marcus Sterling',
      signerRole: 'Finance Controller',
      rationale: 'Verified Net-60 credit terms.'
    },
    { deals, ledgers }
  );
  assert.equal(allowed.ok, true);
  assert.equal(ledgers['DEAL-804'].length, 2);
});

test('mcpWorkbench: rejects unknown MCP tool gracefully', () => {
  const deals = cloneDeals();
  const ledgers = buildInitialLedgers(deals);
  const res = dispatchMcpTool(
    'nonexistent-tool' as never,
    {},
    { deals, ledgers }
  );
  assert.equal(res.ok, false);
});

test('manifest invariants: declares nodejs22.x, Forge modules, 4 MCP actions, and Teamwork Graph scopes', () => {
  const manifest = fs.readFileSync(path.join(rootDir, 'manifest.yml'), 'utf8');
  const requiredTokens = [
    'name: nodejs22.x',
    'jira:issuePanel:',
    'jira:projectPage:',
    'rovo:agent:',
    'rovo:skill:',
    'rovo:mcp:',
    'evaluate-deal-approval',
    'simulate-quote-margin',
    'audit-quarter-pipeline',
    'record-exec-signoff',
    'read:graph:user:atlassian',
    'read:graph:team:atlassian',
    'read:graph:page:confluence',
    'storage:app'
  ];
  for (const token of requiredTokens) {
    assert.ok(manifest.includes(token), `manifest.yml missing required token: ${token}`);
  }
});

test('unslop invariants: inline SVG data-URI favicon present and zero external favicon.ico', () => {
  const html = fs.readFileSync(path.join(rootDir, 'static', 'src', 'index.html'), 'utf8');
  assert.ok(html.includes('rel="icon"'));
  assert.ok(html.includes('data:image/svg+xml,'));
  assert.equal(html.includes('favicon.ico'), false);
});

test('unslop invariants: zero <svg height="auto"> and explicit width/height/viewBox on SVG icons', () => {
  const filesToCheck = [
    path.join(rootDir, 'static', 'src', 'icon.svg'),
    path.join(rootDir, 'static', 'src', 'app.ts'),
    path.join(rootDir, 'static', 'src', 'styles.css'),
    path.join(rootDir, 'src', 'engine', 'approvalTopology.ts')
  ];
  for (const filePath of filesToCheck) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.equal(content.includes('height="auto"'), false, `Found height="auto" in ${filePath}`);
    assert.equal(content.includes('height: auto'), false, `Found height: auto in ${filePath}`);
  }
  const iconSvg = fs.readFileSync(path.join(rootDir, 'static', 'src', 'icon.svg'), 'utf8');
  assert.ok(iconSvg.includes('width="64"'));
  assert.ok(iconSvg.includes('height="64"'));
  assert.ok(iconSvg.includes('viewBox="0 0 64 64"'));
});

test('unslop invariants: warm editorial palette, tabular-nums, and zero AI-slop gradients/emojis', () => {
  const css = fs.readFileSync(path.join(rootDir, 'static', 'src', 'styles.css'), 'utf8');
  const appTs = fs.readFileSync(path.join(rootDir, 'static', 'src', 'app.ts'), 'utf8');

  assert.ok(css.includes('#FBF9F5'));
  assert.ok(css.includes('#1E3A5F'));
  assert.ok(css.includes('#14532D'));
  assert.ok(css.includes('tabular-nums'));
  assert.equal(css.includes('linear-gradient'), false);
  assert.equal(css.includes('radial-gradient'), false);
  assert.equal(css.includes('animate-pulse'), false);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(appTs), false, 'Found emoji characters in UI app.ts');
});

test('bridgeClient invariants: uses lazy import(@forge/bridge) guarded by hasForgeBridge()', () => {
  const bridgeClient = fs.readFileSync(
    path.join(rootDir, 'static', 'src', 'bridgeClient.ts'),
    'utf8'
  );
  assert.ok(bridgeClient.includes('function hasForgeBridge()'));
  assert.ok(bridgeClient.includes("import('@forge/bridge')"));
  assert.equal(bridgeClient.includes("from '@forge/bridge'"), false);
});
