# Atlassian Codegeist 2026 Submission — DealDesk Context

- **App Name:** DealDesk Context
- **Primary Track:** Track 2 — Apps for Business Teams (`$15,000` 1st / `$8,000` 2nd / `$5,000` 3rd)
- **Bonus Categories Targeted (`$1,500` each):**
  - Best Rovo Agent & Skill (`rovo:agent` + `rovo:skill`)
  - Best Rovo MCP Server Integration (`rovo:mcp` + 4 Forge `action` modules)
  - Best Teamwork Graph Integration (`read:graph:user:atlassian`, `read:graph:team:atlassian`, `read:graph:issue:jira`, `read:graph:page:confluence`)
- **Target Submission Deadline:** December 23, 2026 (03:00 VN)

## Problem Statement

Quarter-end enterprise deals stall across disconnected spreadsheets, email threads, Slack pings, and PDF redlines. Sales AEs push aggressive discounts and Net-90 payment terms without seeing working-capital DSO carry drag on gross margin; Legal and InfoSec hunt for DPA and liability fallbacks; and Deal Desk teams lack a cryptographic audit trail proving an AE did not self-approve non-standard commercial exceptions.

## What DealDesk Context Delivers

1. **Jira Issue Panel (`DealDesk Approval & Margin Gate`) & Project Page (`Quarter-End Revenue Pipeline & Desk Radar`):**
   - Scores every deal across 6 deterministic commercial gates (`0–100`) and assigns `DEAL_APPROVED`, `DESK_REVIEW`, or `EXEC_ESCALATE`.
   - Models DSO financing carry drag (`NET_30` vs `NET_60` vs `NET_90`) offset by Day-1 upfront prepayment `%`.
2. **Interactive Quote Structuring & Margin What-If Simulator:**
   - Lets Deal Desk and Sales Leadership adjust discount `%`, contract term (`12 / 24 / 36` mo), payment terms, upfront prepayment `%`, and Legal/InfoSec/Finance fallback toggles in real time without mutating stored deal data.
3. **Teamwork Graph Cross-Functional Quorum & AE Anti-Self-Approval Guard:**
   - Maps `AE -> Deal Desk -> Legal -> Finance -> InfoSec -> VP Signoff` in a live `900×340` SVG topology and strictly blocks Account Executives from self-approving non-standard terms.
4. **Rovo Agent (`DealDesk Commercial Co-Pilot`), Rovo Skill & MCP Server:**
   - Exposes 4 Forge actions (`evaluate-deal-approval`, `simulate-quote-margin`, `audit-quarter-pipeline`, `record-exec-signoff`) with grounded 5-step commercial reasoning traces.
5. **FIPS 180-4 SHA-256 Executive Signoff Ledger & ADF Export:**
   - Persists hash-chained executive signoffs in `@forge/kvs`, supports live tamper detection drills, and exports executive deal memos to Markdown or Atlassian Jira ADF v1 JSON.

## Deployment Guide (Shared 90-Day Atlassian Developer Site)

This app deploys cleanly alongside `ShipGuard AI` and `BatchShield QA` on the **same 90-day Atlassian developer site**:

1. Authenticate Forge CLI:
   ```bash
   forge login
   ```
2. Verify manifest & client-side AST lint (`0` errors, `0` warnings, `0` approvals):
   ```bash
   npm.cmd run build
   npm.cmd run validate:manifest
   ```
3. Register a fresh Forge app ID in `manifest.yml` and deploy:
   ```bash
   forge register --name "DealDesk Context"
   forge deploy -e development
   ```
4. Install into Jira on your shared 90-day Atlassian developer site:
   ```bash
   forge install --site <your-90day-site>.atlassian.net --product jira --environment development
   ```
5. Open any Jira issue in your project to launch **DealDesk Approval & Margin Gate**, open Project Pages for **Quarter-End Revenue Pipeline & Desk Radar**, or chat with **DealDesk Commercial Co-Pilot** in Rovo.

## Links
- **GitHub Repository:** https://github.com/cocvn157/dealdesk-codegeist-2026
- **Live Standalone App (GitHub Pages):** https://cocvn157.github.io/dealdesk-codegeist-2026/
- **HD Demo Video (Direct CDN):** https://cdn.jsdelivr.net/gh/cocvn157/dealdesk-codegeist-2026@b44311f5377a05d73b64eb52a3092e9b96aadb00/dealdesk-context-demo.mp4
