# DealDesk Context — Executive Deal Room for Atlassian Forge

**DealDesk Context** is an Atlassian Forge (`nodejs22.x`) commercial governance workbench built for **Atlassian Codegeist 2026 — Track 2 (`Apps for Business Teams`)** plus the **Rovo, MCP & Teamwork Graph** bonus categories.

It embeds directly inside **Jira Issue Panels** (`DealDesk Approval & Margin Gate`), **Jira Project Pages** (`Quarter-End Revenue Pipeline & Desk Radar`), and **Rovo Agents & MCP Servers** (`DealDesk Commercial Co-Pilot`), giving Revenue Operations, Deal Desk, Legal, Finance, InfoSec, and Sales Leadership a single deterministic deal room.

## Core Capabilities

1. **Six Commercial Approval Gates (`src/engine/commercialGates.ts`, 100 pts)**
   - **Discount Band & Gross Margin Floor (25 pts):** Computes Net ARR, Net TCV, COGS ratio, DSO working-capital carry drag (`NET_30` vs `NET_60` vs `NET_90`), and Effective Gross Margin `%`.
   - **Legal Redlines & MSA Clause Risk (20 pts):** Evaluates linked Confluence Legal Playbook exceptions (`liabilityCap`, `uncappedIpIndemnity`, `autoRenewalOptOut`, GDPR residency).
   - **Finance Credit & Multi-Year Billing (15 pts):** Audits payment terms, upfront prepayment `%`, and credit clearance.
   - **InfoSec & Procurement Artifacts (15 pts):** Verifies linked Confluence SOC 2 Type II, countersigned DPA, and SIG-Lite artifacts.
   - **Teamwork Graph Cross-Functional Signoff Quorum (15 pts):** Verifies Sales VP, Legal Counsel, and Finance Controller signoffs (`read:graph:user:atlassian`, `read:graph:team:atlassian`) while **strictly blocking Account Executive self-approval** on non-standard deals.
   - **Quarter-End Close SLA & Executive Audit Trail (10 pts):** Tracks days remaining to quarter close against `@forge/kvs` signoff records.

2. **Interactive Quote Structuring & Margin What-If Simulator (`src/engine/quoteSimulator.ts`)**
   - Non-destructive simulation of discount `%`, contract term (`12 / 24 / 36` mo), payment terms (`NET_30 / NET_60 / NET_90`), upfront prepayment `%`, and legal/quorum fallback actions with live delta cards for Net TCV, Effective Gross Margin `%`, Day-1 Cash Collected, and DSO Carry Cost.

3. **Cross-Functional Stakeholder Approval Topology (`src/engine/approvalTopology.ts`)**
   - Live `900×340` SVG topology (`AE -> Deal Desk -> Legal -> Finance -> InfoSec -> VP Signoff`) synchronized with the simulator, surfacing critical-path SLA days, stage bottlenecks, and AE Separation-of-Duties status.

4. **FIPS 180-4 SHA-256 Executive Signoff Ledger & Deal Memo Export (`src/engine/dealPacket.ts`)**
   - Pure-TypeScript SHA-256 hash-chained approval ledger with live tamper verification drill and 1-click export to **Markdown** and **Atlassian Jira ADF v1 JSON**.

5. **4-Tool Rovo Agent, Skill & MCP Server (`src/engine/mcpWorkbench.ts`, `manifest.yml`)**
   - `evaluate-deal-approval`, `simulate-quote-margin`, `audit-quarter-pipeline`, and `record-exec-signoff` returning grounded 5-step reasoning traces citing Jira keys, Confluence Playbook IDs, and Teamwork Graph nodes.

## Enterprise Deal Fixtures

- `DEAL-804` — **Northstar Retail Group** (`$480k` List ARR, 24 mo, Net-60, 3x ARR cap fallback -> `DESK_REVIEW`)
- `DEAL-819` — **Helios Logistics** (`$920k` List ARR, 36 mo, Net-90, uncapped IP indemnity + AE self-approval attempt -> `EXEC_ESCALATE`)
- `DEAL-842` — **Kestrel FinServ** (`$310k` List ARR, 24 mo, Net-30, DPA & GDPR hold -> `DESK_REVIEW`)
- `DEAL-855` — **Summit Media** (`$165k` List ARR, 12 mo, Net-30, 100% upfront -> `DEAL_APPROVED`)

## Local Development & Verification

```bash
npm.cmd install
npm.cmd run typecheck
npm.cmd run build
npm.cmd test
npm.cmd run validate:manifest
```

## Deploying to Your Atlassian Developer Site

`DealDesk Context` can be deployed onto the **same 90-day Atlassian developer site** used by `ShipGuard AI` and `BatchShield QA`:

```bash
forge register --name "DealDesk Context"
forge deploy -e development
forge install --upgrade --site <your-site>.atlassian.net --product jira --environment development
```

## Live Links
- **GitHub Repository:** https://github.com/cocvn157/dealdesk-codegeist-2026
- **Live Standalone App (GitHub Pages):** https://cocvn157.github.io/dealdesk-codegeist-2026/
- **HD Demo Video (Direct CDN):** https://cdn.jsdelivr.net/gh/cocvn157/dealdesk-codegeist-2026@b44311f5377a05d73b64eb52a3092e9b96aadb00/dealdesk-context-demo.mp4
