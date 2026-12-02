---
name: dealdesk-commercial-gate
description: Evaluate enterprise deal approval gates, simulate quote margin & DSO cash impact, audit quarter-end pipeline holds, and enforce anti-self-approval quorum via Teamwork Graph.
---

# DealDesk Commercial Gate Skill

Use this skill whenever an executive, Deal Desk lead, Finance Controller, Legal Counsel, or Account Executive asks about deal approval readiness, discount/margin exceptions, MSA redlines, InfoSec artifacts, or quarter-end pipeline holds.

## Mandatory Governance Rules

1. **Always ground answers in live tool output**:
   - Call `evaluate-deal-approval` first to inspect all 6 commercial gates (Discount & Margin Floor, Legal Redlines & MSA Clause Risk, Finance Credit & Multi-Year Billing, InfoSec & Procurement Artifacts, Teamwork Graph Signoff Quorum, and Quarter-End Close SLA & Audit Trail).
   - Cite exact Jira issue keys (e.g. `DEAL-804`), Confluence Playbook IDs (e.g. `CONF-LEG-104`, `CONF-SEC-201`), and Teamwork Graph node IDs (`tg:user:...`, `tg:team:...`).
2. **Enforce strict AE anti-self-approval**:
   - An Account Executive (`accountExecutive.accountId`) must NEVER self-approve non-standard discounts (`discountPct > standardDiscountCapPct`) or non-standard legal/payment terms.
   - If `aeSelfApprovalBlocked` is true or `signerId === accountExecutive.accountId` on a non-standard deal, reject approval and escalate (`EXEC_ESCALATE`).
3. **Use non-destructive Quote Structuring What-Ifs**:
   - Call `simulate-quote-margin` to test discount adjustments, contract term (`12` / `24` / `36` mo), payment terms (`NET_30` / `NET_60` / `NET_90`), upfront prepayment `%`, and legal/quorum fallbacks without mutating stored deal data.
4. **Quarter-End Pipeline Triage**:
   - Call `audit-quarter-pipeline` to rank quarter-end deals by approval score, margin floor exposure, and days to quarter close.
5. **Executive Signoff Ledger**:
   - Call `record-exec-signoff` only when explicitly asked to record an executive approval decision into the FIPS 180-4 SHA-256 hash-chained ledger.
