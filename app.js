import{e as se}from"./chunk-65QTY233.js";function F(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}function Fe(e){return e==="PASS"?{stroke:"#14532D",fill:"#FFFFFF",badgeFill:"#E6F4EA",badgeText:"#14532D",label:"Cleared"}:e==="REVIEW"?{stroke:"#B45309",fill:"#FFFFFF",badgeFill:"#FEF3C7",badgeText:"#B45309",label:"Review"}:{stroke:"#9F1239",fill:"#FFF8F8",badgeFill:"#FCE8ED",badgeText:"#9F1239",label:"Blocked"}}function Ve(e){let d=new Map;e.nodes.forEach((f,l)=>{d.set(f.id,{x:21+l*146,y:92})});let c=e.aeSelfApprovalGuardStatus==="BLOCKED_SELF_APPROVAL"?"#FCE8ED":"#E6F4EA",m=e.aeSelfApprovalGuardStatus==="BLOCKED_SELF_APPROVAL"?"#9F1239":"#14532D",y=e.aeSelfApprovalGuardStatus==="BLOCKED_SELF_APPROVAL"?"AE Self-Approval Blocked":"AE Separation-of-Duties Verified",h=e.edges.map(f=>{let l=d.get(f.from),S=d.get(f.to);if(!l||!S)return"";let $=l.x+128,T=l.y+148/2,v=S.x-2,D=S.y+148/2,M=f.blocked?"#9F1239":"#57534E",w=f.blocked?' stroke-dasharray="4 3"':"";return`<line x1="${$}" y1="${T}" x2="${v}" y2="${D}" stroke="${M}" stroke-width="1.5"${w} marker-end="url(#dealdesk-arrow)" />`}).join(`
  `),A=e.nodes.map(f=>{let l=d.get(f.id),S=Fe(f.status),$=f.ownerName.length>16?`${f.ownerName.slice(0,15)}\u2026`:f.ownerName,T=f.detail.length>18?`${f.detail.slice(0,17)}\u2026`:f.detail;return`
  <g data-stage="${F(f.id)}">
    <rect x="${l.x}" y="${l.y}" width="128" height="148" rx="8" fill="${S.fill}" stroke="${S.stroke}" stroke-width="1.5" />
    <rect x="${l.x+10}" y="${l.y+10}" width="108" height="22" rx="4" fill="${S.badgeFill}" />
    <text x="${l.x+128/2}" y="${l.y+25}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="${S.badgeText}">${F(S.label)}</text>
    <text x="${l.x+10}" y="${l.y+52}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="#1C1917">${F(f.label)}</text>
    <text x="${l.x+10}" y="${l.y+72}" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#57534E">${F($)}</text>
    <line x1="${l.x+10}" y1="${l.y+86}" x2="${l.x+128-10}" y2="${l.y+86}" stroke="#DDD6C8" stroke-width="1" />
    <text x="${l.x+10}" y="${l.y+105}" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#1C1917">${F(T)}</text>
    <text x="${l.x+10}" y="${l.y+128}" font-family="ui-monospace, SFMono-Regular, monospace" font-size="11" fill="#57534E">SLA ${f.durationSlaDays.toFixed(1)}d</text>
  </g>`}).join(`
`),E=e.nodes.filter(f=>f.status!=="PASS"),p=E.length===0?"All 6 cross-functional stages cleared. Ready for executive signoff.":`Active bottlenecks (${E.length}): ${E.map(f=>`${f.label} (${f.status})`).join(", ")}`;return`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="340" viewBox="0 0 900 340" role="img" aria-label="Cross-functional stakeholder approval flow for ${F(e.dealId)}">
  <defs>
    <marker id="dealdesk-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="#57534E" />
    </marker>
  </defs>
  <rect x="0" y="0" width="900" height="340" rx="10" fill="#FBF9F5" stroke="#DDD6C8" stroke-width="1" />
  <text x="24" y="34" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="600" fill="#1C1917">Cross-Functional Approval Topology \u2014 ${F(e.jiraIssueKey)}</text>
  <text x="24" y="54" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="#57534E">Critical path SLA: ${e.criticalPathDays.toFixed(1)} business days</text>
  <rect x="636" y="20" width="240" height="28" rx="6" fill="${c}" stroke="${m}" stroke-width="1" />
  <text x="756" y="38" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="${m}">${F(y)}</text>
  ${h}
  ${A}
  <rect x="24" y="274" width="852" height="42" rx="6" fill="#F4EFE6" stroke="#DDD6C8" stroke-width="1" />
  <text x="38" y="300" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="#1C1917">${F(p)}</text>
</svg>`}function G(e,n){let t=new Map(n.gates.map(l=>[l.gateKey,l])),r=t.get("MARGIN_AND_DISCOUNT"),a=t.get("LEGAL_MSA_REDLINES"),i=t.get("FINANCE_CREDIT_BILLING"),s=t.get("INFOSEC_PROCUREMENT"),u=t.get("TEAMWORK_QUORUM"),d=n.aeSelfApprovalBlocked?"BLOCKED":"PASS",c=r.status==="BLOCKED"?"BLOCKED":r.status==="REVIEW"?"REVIEW":"PASS",m=n.aeSelfApprovalBlocked?"BLOCKED":u.status==="PASS"&&n.verdict==="DEAL_APPROVED"||e.quorum.salesVpSigned?"PASS":n.isNonStandardDeal?"REVIEW":"PASS",y=[{id:"AE",label:"AE Quote",ownerName:e.accountExecutive.displayName,teamName:e.accountExecutive.teamName,graphNodeId:e.accountExecutive.graphNodeId,status:d,detail:n.aeSelfApprovalBlocked?"Self-approval blocked":`${n.economics.discountPct.toFixed(1)}% disc`,durationSlaDays:.5,confluenceRef:null},{id:"DEAL_DESK",label:"Deal Desk",ownerName:"Deal Desk Lead",teamName:"Revenue Operations",graphNodeId:"tg:team:deal-desk",status:c,detail:`${n.economics.effectiveGrossMarginPct.toFixed(1)}% GM`,durationSlaDays:c==="PASS"?.5:1.5,confluenceRef:null},{id:"LEGAL",label:"Legal",ownerName:e.quorum.legalCounselActor?.displayName??"Legal Review Queue",teamName:e.quorum.legalCounselActor?.teamName??"Commercial Legal",graphNodeId:e.quorum.legalCounselActor?.graphNodeId??"tg:team:commercial-legal",status:a.status,detail:e.legalPlaybook.openRedlineCount>0?`${e.legalPlaybook.openRedlineCount} redline(s)`:e.legalPlaybook.liabilityCap.replace("_"," "),durationSlaDays:a.status==="PASS"?1:a.status==="REVIEW"?2.5:4,confluenceRef:e.legalPlaybook.playbookId},{id:"FINANCE",label:"Finance",ownerName:e.quorum.financeControllerActor?.displayName??"Controller Queue",teamName:e.quorum.financeControllerActor?.teamName??"Revenue Finance",graphNodeId:e.quorum.financeControllerActor?.graphNodeId??"tg:team:revenue-finance",status:i.status,detail:`${e.paymentTerms.replace("_","-")} / ${e.upfrontPrepaymentPct}%`,durationSlaDays:i.status==="PASS"?.5:i.status==="REVIEW"?1.5:3,confluenceRef:null},{id:"INFOSEC",label:"InfoSec",ownerName:"Security Governance",teamName:"Trust & Procurement",graphNodeId:"tg:team:infosec-trust",status:s.status,detail:e.infoSec.dpaSigned?"DPA & SOC2 ready":"DPA hold active",durationSlaDays:s.status==="PASS"?.5:2,confluenceRef:e.infoSec.dpaDocId},{id:"VP_SIGNOFF",label:"VP Signoff",ownerName:e.quorum.salesVpActor?.displayName??"Exec Approver Queue",teamName:e.quorum.salesVpActor?.teamName??"Executive Revenue",graphNodeId:e.quorum.salesVpActor?.graphNodeId??"tg:team:exec-sales",status:m,detail:n.verdict.replace("_"," "),durationSlaDays:m==="PASS"?.5:1,confluenceRef:null}],h=[{from:"AE",to:"DEAL_DESK",label:"Submit quote",blocked:d==="BLOCKED"},{from:"DEAL_DESK",to:"LEGAL",label:"MSA review",blocked:c==="BLOCKED"||a.status==="BLOCKED"},{from:"LEGAL",to:"FINANCE",label:"Terms & credit",blocked:a.status==="BLOCKED"||i.status==="BLOCKED"},{from:"FINANCE",to:"INFOSEC",label:"DPA & SOC2",blocked:i.status==="BLOCKED"||s.status==="BLOCKED"},{from:"INFOSEC",to:"VP_SIGNOFF",label:"Final quorum",blocked:m==="BLOCKED"||s.status==="BLOCKED"}],A=y.filter(l=>l.status!=="PASS").map(l=>({stageId:l.id,stageLabel:l.label,status:l.status,reason:`${l.label}: ${l.detail} (${l.ownerName})`})),E=Number(y.reduce((l,S)=>l+S.durationSlaDays,0).toFixed(1)),p=n.aeSelfApprovalBlocked?"BLOCKED_SELF_APPROVAL":"ENFORCED_CLEAN",f=Ve({dealId:e.dealId,jiraIssueKey:e.jiraIssueKey,nodes:y,edges:h,criticalPathDays:E,aeSelfApprovalGuardStatus:p});return{dealId:e.dealId,jiraIssueKey:e.jiraIssueKey,nodes:y,edges:h,bottlenecks:A,criticalPathDays:E,canAutoApprove:A.length===0&&!n.isNonStandardDeal,aeSelfApprovalGuardStatus:p,svgMarkup:f}}var X="0".repeat(64),qe=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]);function R(e,n){return e>>>n|e<<32-n}function Ue(e){let n=new TextEncoder().encode(e),t=n.length*8,r=Math.ceil((n.length+9)/64)*64,a=new Uint8Array(r);a.set(n),a[n.length]=128;let i=new DataView(a.buffer),s=Math.floor(t/4294967296),u=t>>>0;i.setUint32(r-8,s,!1),i.setUint32(r-4,u,!1);let d=1779033703,c=3144134277,m=1013904242,y=2773480762,h=1359893119,A=2600822924,E=528734635,p=1541459225,f=new Uint32Array(64);for(let l=0;l<r;l+=64){for(let b=0;b<16;b++)f[b]=i.getUint32(l+b*4,!1);for(let b=16;b<64;b++){let W=R(f[b-15],7)^R(f[b-15],18)^f[b-15]>>>3,U=R(f[b-2],17)^R(f[b-2],19)^f[b-2]>>>10;f[b]=f[b-16]+W+f[b-7]+U>>>0}let S=d,$=c,T=m,v=y,D=h,M=A,w=E,Q=p;for(let b=0;b<64;b++){let W=R(D,6)^R(D,11)^R(D,25),U=D&M^~D&w,x=Q+W+U+qe[b]+f[b]>>>0,L=R(S,2)^R(S,13)^R(S,22),re=S&$^S&T^$&T,_=L+re>>>0;Q=w,w=M,M=D,D=v+x>>>0,v=T,T=$,$=S,S=x+_>>>0}d=d+S>>>0,c=c+$>>>0,m=m+T>>>0,y=y+v>>>0,h=h+D>>>0,A=A+M>>>0,E=E+w>>>0,p=p+Q>>>0}return[d,c,m,y,h,A,E,p].map(l=>l.toString(16).padStart(8,"0")).join("")}function ie(e){let n=JSON.stringify({seq:e.seq,timestampIso:e.timestampIso,dealId:e.dealId,jiraIssueKey:e.jiraIssueKey,verdict:e.verdict,signerId:e.signerId,signerName:e.signerName,signerRole:e.signerRole,rationale:e.rationale,netArrUsd:e.netArrUsd,netTcvUsd:e.netTcvUsd,effectiveGrossMarginPct:e.effectiveGrossMarginPct,prevHash:e.prevHash});return Ue(n)}function Se(e,n){let t=[],r=X;for(let a of e.initialLedgerSeed){let i={seq:a.seq,timestampIso:a.timestampIso,dealId:e.dealId,jiraIssueKey:e.jiraIssueKey,verdict:a.verdict,signerId:a.signerId,signerName:a.signerName,signerRole:a.signerRole,rationale:a.rationale,netArrUsd:n.economics.netArrUsd,netTcvUsd:n.economics.netTcvUsd,effectiveGrossMarginPct:n.economics.effectiveGrossMarginPct,prevHash:r},s=ie(i);t.push({...i,entryHash:s}),r=s}return t}function V(e){if(e.length===0)return{valid:!0,entryCount:0,latestHash:X,tamperedSeq:null,reason:"Empty ledger at genesis state."};let n=X;for(let t=0;t<e.length;t++){let r=e[t];if(r.seq!==t+1)return{valid:!1,entryCount:e.length,latestHash:e[e.length-1].entryHash,tamperedSeq:r.seq,reason:`Sequence discontinuity at index ${t}: expected ${t+1}, got ${r.seq}.`};if(r.prevHash!==n)return{valid:!1,entryCount:e.length,latestHash:e[e.length-1].entryHash,tamperedSeq:r.seq,reason:`Previous hash mismatch at sequence #${r.seq}.`};if(ie({seq:r.seq,timestampIso:r.timestampIso,dealId:r.dealId,jiraIssueKey:r.jiraIssueKey,verdict:r.verdict,signerId:r.signerId,signerName:r.signerName,signerRole:r.signerRole,rationale:r.rationale,netArrUsd:r.netArrUsd,netTcvUsd:r.netTcvUsd,effectiveGrossMarginPct:r.effectiveGrossMarginPct,prevHash:r.prevHash})!==r.entryHash)return{valid:!1,entryCount:e.length,latestHash:e[e.length-1].entryHash,tamperedSeq:r.seq,reason:`SHA-256 digest mismatch detected at sequence #${r.seq} (tampered payload).`};n=r.entryHash}return{valid:!0,entryCount:e.length,latestHash:n,tamperedSeq:null,reason:`Verified ${e.length} FIPS 180-4 SHA-256 chained signoff entries.`}}function Ae(e,n,t,r){let a=V(t);if(!a.valid)return{ok:!1,error:`Cannot append signoff to corrupted ledger: ${a.reason}`,ledger:t,verification:a};if(n.isNonStandardDeal&&r.signerId.trim()===e.accountExecutive.accountId&&r.verdict==="DEAL_APPROVED")return{ok:!1,error:`Anti-self-approval block: Account Executive ${e.accountExecutive.displayName} (${e.accountExecutive.accountId}) cannot approve non-standard deal ${e.dealId}.`,ledger:t,verification:a};if(!r.signerId.trim()||!r.signerName.trim()||!r.rationale.trim())return{ok:!1,error:"Signer ID, Signer Name, and Rationale are required for SHA-256 executive signoff.",ledger:t,verification:a};let i=t.length>0?t[t.length-1].entryHash:X,u={seq:t.length+1,timestampIso:r.timestampIso??new Date().toISOString(),dealId:e.dealId,jiraIssueKey:e.jiraIssueKey,verdict:r.verdict,signerId:r.signerId.trim(),signerName:r.signerName.trim(),signerRole:(r.signerRole??"Executive Approver").trim(),rationale:r.rationale.trim(),netArrUsd:n.economics.netArrUsd,netTcvUsd:n.economics.netTcvUsd,effectiveGrossMarginPct:n.economics.effectiveGrossMarginPct,prevHash:i},d={...u,entryHash:ie(u)},c=[...t,d];return{ok:!0,entry:d,ledger:c,verification:V(c)}}function Ee(e,n){if(e.length===0)return[];let t=n??e[e.length-1].seq;return e.map(r=>r.seq!==t?{...r}:{...r,netTcvUsd:r.netTcvUsd+15e4,rationale:`${r.rationale} [UNAUTHORIZED TERM OVERRIDE]`})}function ce(e,n,t,r){let a=V(r),i=n.economics,s=n.gates.map(d=>`| ${d.gateName} | ${d.points}/${d.maxPoints} | ${d.status} | ${d.findings[0]??""} |`).join(`
`),u=r.map(d=>`- **#${d.seq} ${d.verdict}** by ${d.signerName} (${d.signerRole}) on ${d.timestampIso} \u2014 \`${d.entryHash.slice(0,16)}\u2026\` \u2014 ${d.rationale}`).join(`
`);return`# Executive Deal Memo \u2014 ${e.accountName} (${e.jiraIssueKey})

- **Deal ID:** ${e.dealId}
- **Quarter:** ${e.quarter} (${e.daysToQuarterClose}d to close)
- **Verdict:** **${n.verdict}** (${n.totalScore}/100)
- **AE Owner:** ${e.accountExecutive.displayName} (\`${e.accountExecutive.graphNodeId}\`)
- **AE Self-Approval Guard:** ${t.aeSelfApprovalGuardStatus}

## Commercial Economics

- **List ARR:** $${i.listArrUsd.toLocaleString("en-US")}
- **Blended Discount:** ${i.discountPct.toFixed(1)}% (Band Cap: ${e.standardDiscountCapPct.toFixed(1)}%)
- **Net ARR:** $${i.netArrUsd.toLocaleString("en-US")}
- **Contract Term:** ${e.contractTermMonths} months
- **Net TCV:** $${i.netTcvUsd.toLocaleString("en-US")}
- **Payment Terms & Prepayment:** ${e.paymentTerms} (${e.upfrontPrepaymentPct}% upfront -> $${i.day1CashUsd.toLocaleString("en-US")} Day-1 cash)
- **Effective Gross Margin:** ${i.effectiveGrossMarginPct.toFixed(2)}% (Floor: ${e.marginFloorPct.toFixed(1)}%, DSO Carry Drag: ${i.dsoCarryDragPct.toFixed(2)}% / $${i.dsoCarryCostUsd.toLocaleString("en-US")})

## Six Commercial Approval Gates

| Gate | Score | Status | Primary Finding |
| --- | --- | --- | --- |
${s}

## Bottlenecks & Confluence Evidence

- **Confluence Playbook & InfoSec Refs:** ${n.confluenceRefs.join(", ")}
- **Teamwork Graph Nodes:** ${n.teamworkGraphNodes.join(", ")}
- **Critical Path SLA:** ${t.criticalPathDays} business days
${t.bottlenecks.length===0?"- No active approval bottlenecks.":t.bottlenecks.map(d=>`- **${d.stageLabel} (${d.status}):** ${d.reason}`).join(`
`)}

## FIPS 180-4 SHA-256 Signoff Ledger

- **Chain Integrity:** ${a.valid?"VALID":"TAMPERED"} (${a.reason})
- **Latest Digest:** \`${a.latestHash}\`
${u||"- No signoff entries recorded yet."}
`}function Y(e,n,t,r){let a=n.economics,i=V(r);return{version:1,type:"doc",content:[{type:"heading",attrs:{level:2},content:[{type:"text",text:`DealDesk Executive Memo \u2014 ${e.accountName} (${e.jiraIssueKey})`}]},{type:"paragraph",content:[{type:"text",text:`Verdict: ${n.verdict} (${n.totalScore}/100) | Net ARR: $${a.netArrUsd.toLocaleString("en-US")} | Net TCV: $${a.netTcvUsd.toLocaleString("en-US")} | Effective Gross Margin: ${a.effectiveGrossMarginPct.toFixed(2)}% | Payment: ${e.paymentTerms} (${e.upfrontPrepaymentPct}% upfront)`}]},{type:"bulletList",content:[...n.gates.map(s=>({type:"listItem",content:[{type:"paragraph",content:[{type:"text",text:`[${s.status}] ${s.gateName}: ${s.points}/${s.maxPoints} \u2014 ${s.findings[0]??""}`}]}]})),{type:"listItem",content:[{type:"paragraph",content:[{type:"text",text:`Approval Topology SLA: ${t.criticalPathDays}d | Guard: ${t.aeSelfApprovalGuardStatus} | Ledger Digest: ${i.latestHash.slice(0,16)}... (${i.valid?"VALID":"TAMPERED"})`}]}]}]}]}}function Ge(e){let n=Math.max(0,Math.round(e.listArrUsd)),t=Math.round(n*(e.contractTermMonths/12)),r=Math.min(50,Math.max(0,Number(e.discountPct.toFixed(2)))),a=Math.round(n*(1-r/100)),i=Math.round(a*(e.contractTermMonths/12)),s=Math.round(n*(e.cogsRatioPct/100)),u=e.paymentTerms==="NET_30"?30:e.paymentTerms==="NET_60"?60:90,d=Math.min(1,Math.max(0,e.upfrontPrepaymentPct/100)),c=1-d,m=e.paymentTerms==="NET_30"?0:e.paymentTerms==="NET_60"?1.4:3.2,y=Number((m*c).toFixed(2)),h=Math.round(a*(y/100)),A=a>0?Number(((a-s)/a*100).toFixed(2)):0,E=Number((A-y).toFixed(2)),p=Math.round(i*d);return{listArrUsd:n,listTcvUsd:t,discountPct:r,netArrUsd:a,netTcvUsd:i,cogsAnnualUsd:s,dsoDays:u,dsoCarryDragPct:y,dsoCarryCostUsd:h,rawGrossMarginPct:A,effectiveGrossMarginPct:E,day1CashUsd:p}}function be(e){let n=e.legalPlaybook;return n.liabilityCap==="GT_12M_OR_3X"||n.liabilityCap==="UNLIMITED"||n.uncappedIpIndemnity||n.autoRenewalOptOut||n.gdprResidencyRequired&&!n.gdprResidencyApproved||n.openRedlineCount>0}function Oe(e,n){return n.discountPct>e.standardDiscountCapPct||e.paymentTerms!=="NET_30"||be(e)||!e.financeProfile.creditApproved}function C(e,n=[]){let t=Ge(e),r=Oe(e,t),a=[],i=[],s=[],u=25;if(t.discountPct>e.standardDiscountCapPct){let k=t.discountPct-e.standardDiscountCapPct,B=Math.min(12,Math.ceil(k*.9));u-=B,s.push(`Blended discount ${t.discountPct.toFixed(1)}% exceeds ${e.standardDiscountCapPct.toFixed(1)}% AE band (-${B} pts).`)}else s.push(`Discount ${t.discountPct.toFixed(1)}% is within standard ${e.standardDiscountCapPct.toFixed(1)}% AE authority.`);if(t.effectiveGrossMarginPct<e.marginFloorPct){let k=e.marginFloorPct-t.effectiveGrossMarginPct,B=k>=4?13:Math.min(10,Math.ceil(k*2));u-=B,s.push(`Effective gross margin ${t.effectiveGrossMarginPct.toFixed(2)}% falls below ${e.marginFloorPct.toFixed(1)}% floor after ${t.dsoCarryDragPct.toFixed(2)}% DSO carry (-${B} pts).`),a.push(`Gross margin ${t.effectiveGrossMarginPct.toFixed(2)}% below ${e.marginFloorPct.toFixed(1)}% floor.`),i.push(`Reduce discount toward ${e.standardDiscountCapPct}% or increase upfront prepayment to lift effective margin.`)}else s.push(`Effective gross margin ${t.effectiveGrossMarginPct.toFixed(2)}% clears ${e.marginFloorPct.toFixed(1)}% floor (DSO carry ${t.dsoCarryDragPct.toFixed(2)}%).`);t.dsoCarryDragPct>1.5&&(u=Math.max(0,u-3),s.push(`${e.paymentTerms} with ${e.upfrontPrepaymentPct}% upfront adds $${t.dsoCarryCostUsd.toLocaleString("en-US")} annual DSO carry cost (-3 pts).`)),u=Math.max(0,u);let d=t.effectiveGrossMarginPct<e.marginFloorPct-4?"BLOCKED":u>=20?"PASS":"REVIEW",c=e.legalPlaybook,m=[],y=20;if(c.liabilityCap==="UNLIMITED"?(y-=10,m.push("Unlimited liability clause violates Confluence Legal Playbook cap (-10 pts)."),a.push(`Unlimited liability exception on ${c.playbookId}.`),i.push(`Cap aggregate liability at 2x ARR per ${c.playbookId}.`)):c.liabilityCap==="GT_12M_OR_3X"?(y-=6,m.push("Liability cap >12 months / 3x ARR requires Legal Counsel fallback (-6 pts)."),i.push(`Step liability cap down to 2x ARR under ${c.playbookId}.`)):m.push(`Liability cap (${c.liabilityCap.replace("_"," ")}) complies with ${c.playbookId}.`),c.uncappedIpIndemnity&&(y-=7,m.push("Uncapped IP indemnity redline remains open (-7 pts)."),a.push("Uncapped IP indemnity redline requires GC/VP escalation.")),c.autoRenewalOptOut&&(y-=3,m.push("Customer requested non-standard auto-renewal opt-out (-3 pts).")),c.gdprResidencyRequired&&!c.gdprResidencyApproved&&(y-=5,m.push("EU GDPR data residency addendum awaiting Legal signoff (-5 pts)."),a.push("GDPR residency addendum not yet approved.")),c.openRedlineCount>0){let k=Math.min(4,c.openRedlineCount*2);y-=k,m.push(`${c.openRedlineCount} open MSA redline(s) tracked against ${c.playbookId} (-${k} pts).`)}y=Math.max(0,y);let h=c.uncappedIpIndemnity||c.liabilityCap==="UNLIMITED"?"BLOCKED":y>=16?"PASS":"REVIEW",A=e.financeProfile,E=[],p=15;A.creditApproved?E.push(`Credit approved (${A.creditTier} tier, limit $${A.creditLimitUsd.toLocaleString("en-US")}).`):(p-=6,E.push(`Credit check pending (${A.creditTier} tier, limit $${A.creditLimitUsd.toLocaleString("en-US")}) (-6 pts).`),a.push("Finance credit approval is pending."),i.push("Complete Finance Controller credit clearance or collect >=50% upfront prepayment.")),e.paymentTerms==="NET_90"?(p-=6,E.push("Net-90 extended payment terms trigger working-capital exception (-6 pts)."),i.push("Negotiate Net-30 or Net-60 payment terms to eliminate DSO working-capital drag.")):e.paymentTerms==="NET_60"?(p-=3,E.push("Net-60 payment terms require Deal Desk / Finance review (-3 pts).")):E.push("Standard Net-30 payment terms satisfied."),e.upfrontPrepaymentPct<25?(p-=3,E.push(`Upfront prepayment ${e.upfrontPrepaymentPct}% is below 25% multi-year floor (-3 pts).`)):E.push(`Day-1 upfront prepayment set to ${e.upfrontPrepaymentPct}% ($${t.day1CashUsd.toLocaleString("en-US")}).`),p=Math.max(0,p);let f=e.paymentTerms==="NET_90"&&!A.creditApproved?"BLOCKED":p>=12?"PASS":"REVIEW",l=e.infoSec,S=[],$=0;l.soc2Type2Verified?($+=5,S.push(`SOC 2 Type II report verified (${l.soc2Type2DocId}).`)):(S.push(`SOC 2 Type II packet missing (${l.soc2Type2DocId}).`),a.push(`Missing SOC 2 Type II verification (${l.soc2Type2DocId}).`)),l.dpaSigned?($+=5,S.push(`Signed DPA on file (${l.dpaDocId}).`)):(S.push(`Countersigned DPA hold active (${l.dpaDocId}).`),a.push(`Countersigned DPA missing (${l.dpaDocId}).`),i.push(`Attach countersigned DPA (${l.dpaDocId}) prior to execution.`)),l.sigLiteCompleted?($+=5,S.push(`SIG-Lite security questionnaire completed (${l.sigLiteDocId}).`)):(S.push(`SIG-Lite questionnaire incomplete (${l.sigLiteDocId}).`),a.push(`SIG-Lite security questionnaire incomplete (${l.sigLiteDocId}).`));let T=$===15?"PASS":$>=10?"REVIEW":"BLOCKED",v=e.quorum,D=t.discountPct>e.standardDiscountCapPct||t.netTcvUsd>=5e5,M=be(e),w=e.paymentTerms!=="NET_30"||e.upfrontPrepaymentPct<50||!A.creditApproved,Q=v.salesVpActor!==null&&v.salesVpActor.accountId===e.accountExecutive.accountId,b=v.legalCounselActor!==null&&v.legalCounselActor.accountId===e.accountExecutive.accountId,W=v.financeControllerActor!==null&&v.financeControllerActor.accountId===e.accountExecutive.accountId,U=r&&(v.aeSelfApprovalAttempted||Q||b||W),x=[],L=15;U?(L=0,x.push(`AE self-approval strictly blocked: ${e.accountExecutive.displayName} (${e.accountExecutive.graphNodeId}) cannot approve non-standard discount or terms.`),a.push(`Anti-self-approval violation: AE ${e.accountExecutive.displayName} attempted self-approval on non-standard deal.`),i.push("Route approval through independent Sales VP, Legal Counsel, and Finance Controller in Teamwork Graph.")):(D&&!v.salesVpSigned?(L-=5,x.push("Sales VP Teamwork Graph signoff required for discount/TCV tier (-5 pts)."),i.push("Obtain Sales VP signoff in Teamwork Graph.")):v.salesVpSigned&&v.salesVpActor&&x.push(`Sales VP signed: ${v.salesVpActor.displayName} (${v.salesVpActor.graphNodeId}).`),M&&!v.legalCounselSigned?(L-=5,x.push("Legal Counsel Teamwork Graph signoff required for MSA redlines (-5 pts)."),i.push("Assign Legal Counsel review for open playbook exceptions.")):v.legalCounselSigned&&v.legalCounselActor&&x.push(`Legal Counsel signed: ${v.legalCounselActor.displayName} (${v.legalCounselActor.graphNodeId}).`),w&&!v.financeControllerSigned?(L-=5,x.push("Finance Controller Teamwork Graph signoff required for payment/credit terms (-5 pts)."),i.push("Assign Finance Controller signoff for Net-60/90 or credit variance.")):v.financeControllerSigned&&v.financeControllerActor&&x.push(`Finance Controller signed: ${v.financeControllerActor.displayName} (${v.financeControllerActor.graphNodeId}).`),x.length===0&&x.push("Standard commercial terms require no cross-functional exception quorum.")),L=Math.max(0,L);let re=U?"BLOCKED":L===15?"PASS":"REVIEW",_=[],K=10;e.daysToQuarterClose<=3&&a.length>0?(K-=4,_.push(`Quarter close in ${e.daysToQuarterClose} day(s) with unresolved blockers compresses SLA (-4 pts).`)):_.push(`${e.daysToQuarterClose} day(s) remaining in ${e.quarter} (SLA target ${e.slaTargetDays}d).`),n.some(k=>!(r&&k.signerId===e.accountExecutive.accountId))?_.push(`${n.length} hash-chained ledger attestation(s) recorded in @forge/kvs.`):(K-=4,_.push("No independent executive attestation recorded in SHA-256 ledger yet (-4 pts).")),K=Math.max(0,K);let Le=K>=8?"PASS":K>=5?"REVIEW":"BLOCKED",he=[{gateKey:"MARGIN_AND_DISCOUNT",gateName:"Discount Band & Gross Margin Floor",maxPoints:25,points:u,status:d,findings:s,evidenceRefs:[e.jiraIssueKey]},{gateKey:"LEGAL_MSA_REDLINES",gateName:"Legal Redlines & MSA Clause Risk",maxPoints:20,points:y,status:h,findings:m,evidenceRefs:[c.playbookId]},{gateKey:"FINANCE_CREDIT_BILLING",gateName:"Finance Credit & Multi-Year Billing",maxPoints:15,points:p,status:f,findings:E,evidenceRefs:[e.jiraIssueKey,`CREDIT-${A.creditTier}`]},{gateKey:"INFOSEC_PROCUREMENT",gateName:"InfoSec & Procurement Artifacts",maxPoints:15,points:$,status:T,findings:S,evidenceRefs:[l.soc2Type2DocId,l.dpaDocId,l.sigLiteDocId]},{gateKey:"TEAMWORK_QUORUM",gateName:"Teamwork Graph Signoff Quorum",maxPoints:15,points:L,status:re,findings:x,evidenceRefs:[e.accountExecutive.graphNodeId,...v.salesVpActor?[v.salesVpActor.graphNodeId]:[],...v.legalCounselActor?[v.legalCounselActor.graphNodeId]:[],...v.financeControllerActor?[v.financeControllerActor.graphNodeId]:[]]},{gateKey:"QUARTER_SLA_AUDIT",gateName:"Quarter-End Close SLA & Audit Trail",maxPoints:10,points:K,status:Le,findings:_,evidenceRefs:[`LEDGER-${e.dealId}`]}],oe=he.reduce((k,B)=>k+B.points,0),J,Re=U||c.uncappedIpIndemnity||c.liabilityCap==="UNLIMITED"||t.effectiveGrossMarginPct<e.marginFloorPct-4||e.paymentTerms==="NET_90"&&!v.financeControllerSigned||oe<55,Ne=D&&!v.salesVpSigned||M&&!v.legalCounselSigned||w&&!v.financeControllerSigned;Re?J="EXEC_ESCALATE":oe>=85&&!Ne&&l.soc2Type2Verified&&l.dpaSigned&&l.sigLiteCompleted&&t.effectiveGrossMarginPct>=e.marginFloorPct&&!(c.gdprResidencyRequired&&!c.gdprResidencyApproved)?J="DEAL_APPROVED":J="DESK_REVIEW";let Me=Array.from(new Set([c.playbookId,l.soc2Type2DocId,l.dpaDocId,l.sigLiteDocId])),we=Array.from(new Set([e.accountExecutive.graphNodeId,e.accountExecutive.teamId,...v.salesVpActor?[v.salesVpActor.graphNodeId,v.salesVpActor.teamId]:[],...v.legalCounselActor?[v.legalCounselActor.graphNodeId,v.legalCounselActor.teamId]:[],...v.financeControllerActor?[v.financeControllerActor.graphNodeId,v.financeControllerActor.teamId]:[]]));return{dealId:e.dealId,jiraIssueKey:e.jiraIssueKey,accountName:e.accountName,quarter:e.quarter,totalScore:oe,verdict:J,economics:t,aeSelfApprovalBlocked:U,isNonStandardDeal:r,gates:he,blockers:a,recommendations:i,confluenceRefs:Me,teamworkGraphNodes:we}}function _e(e){return{...e,accountExecutive:{...e.accountExecutive},candidateApprovers:e.candidateApprovers.map(n=>({...n})),legalPlaybook:{...e.legalPlaybook},financeProfile:{...e.financeProfile},infoSec:{...e.infoSec},quorum:{...e.quorum,salesVpActor:e.quorum.salesVpActor?{...e.quorum.salesVpActor}:null,legalCounselActor:e.quorum.legalCounselActor?{...e.quorum.legalCounselActor}:null,financeControllerActor:e.quorum.financeControllerActor?{...e.quorum.financeControllerActor}:null},initialLedgerSeed:e.initialLedgerSeed.map(n=>({...n}))}}function le(e,n,t,r,a){let i=e.candidateApprovers.find(s=>s.accountId!==e.accountExecutive.accountId&&s.role.toLowerCase().includes(n.toLowerCase()));return i?{...i}:{accountId:t,displayName:r,role:a,teamId:`tg:team:dealdesk-${n.toLowerCase()}`,teamName:`DealDesk ${a}`,graphNodeId:`tg:user:${t}`}}function z(e,n,t=[]){let r=C(e,t),a=_e(e),i=[];if(typeof n.discountPct=="number"&&!Number.isNaN(n.discountPct)){let u=Math.min(50,Math.max(0,Number(n.discountPct.toFixed(2))));u!==e.discountPct&&i.push(`Discount adjusted from ${e.discountPct}% to ${u}%`),a.discountPct=u}if((n.contractTermMonths===12||n.contractTermMonths===24||n.contractTermMonths===36)&&(n.contractTermMonths!==e.contractTermMonths&&i.push(`Contract term adjusted from ${e.contractTermMonths} mo to ${n.contractTermMonths} mo`),a.contractTermMonths=n.contractTermMonths),(n.paymentTerms==="NET_30"||n.paymentTerms==="NET_60"||n.paymentTerms==="NET_90")&&(n.paymentTerms!==e.paymentTerms&&i.push(`Payment terms set from ${e.paymentTerms} to ${n.paymentTerms}`),a.paymentTerms=n.paymentTerms),typeof n.upfrontPrepaymentPct=="number"&&!Number.isNaN(n.upfrontPrepaymentPct)){let u=Math.min(100,Math.max(0,Math.round(n.upfrontPrepaymentPct)));u!==e.upfrontPrepaymentPct&&i.push(`Upfront prepayment changed from ${e.upfrontPrepaymentPct}% to ${u}%`),a.upfrontPrepaymentPct=u}n.capLiabilityAt2xArr&&(a.legalPlaybook.liabilityCap="2x_ARR",a.legalPlaybook.uncappedIpIndemnity=!1,a.legalPlaybook.openRedlineCount=0,a.legalPlaybook.gdprResidencyApproved=!0,a.quorum.legalCounselSigned=!0,(!a.quorum.legalCounselActor||a.quorum.legalCounselActor.accountId===a.accountExecutive.accountId)&&(a.quorum.legalCounselActor=le(a,"Legal","acc-legal-claire","Claire Vance","VP Legal Counsel")),i.push("Applied 2x ARR liability cap & Legal Counsel playbook signoff")),n.attachSignedDpa&&(a.infoSec.dpaSigned=!0,a.infoSec.soc2Type2Verified=!0,a.infoSec.sigLiteCompleted=!0,a.legalPlaybook.gdprResidencyApproved=!0,i.push("Attached countersigned DPA & verified InfoSec procurement artifacts")),n.assignFinanceController&&(a.financeProfile.creditApproved=!0,a.quorum.financeControllerSigned=!0,(!a.quorum.financeControllerActor||a.quorum.financeControllerActor.accountId===a.accountExecutive.accountId)&&(a.quorum.financeControllerActor=le(a,"Finance","acc-fin-marcus","Marcus Sterling","Finance Controller")),i.push("Assigned independent Finance Controller & credit clearance")),n.assignIndependentSalesVp&&(a.quorum.aeSelfApprovalAttempted=!1,a.quorum.salesVpSigned=!0,a.quorum.salesVpActor=le(a,"VP","acc-vp-elena","Elena Rostova","SVP Commercial Sales"),i.push("Cleared AE self-approval flag & assigned independent Sales VP signoff"));let s=C(a,t);return{dealId:e.dealId,jiraIssueKey:e.jiraIssueKey,accountName:e.accountName,baseline:r,simulated:s,deltas:{scoreDelta:s.totalScore-r.totalScore,netArrDeltaUsd:s.economics.netArrUsd-r.economics.netArrUsd,netTcvDeltaUsd:s.economics.netTcvUsd-r.economics.netTcvUsd,effectiveMarginDeltaPct:Number((s.economics.effectiveGrossMarginPct-r.economics.effectiveGrossMarginPct).toFixed(2)),day1CashDeltaUsd:s.economics.day1CashUsd-r.economics.day1CashUsd,dsoCarryDeltaUsd:s.economics.dsoCarryCostUsd-r.economics.dsoCarryCostUsd},appliedAdjustments:i}}var N=[{accountId:"acc-vp-elena",displayName:"Elena Rostova",role:"SVP Commercial Sales",teamId:"tg:team:exec-sales",teamName:"Executive Revenue Leadership",graphNodeId:"tg:user:acc-vp-elena"},{accountId:"acc-legal-claire",displayName:"Claire Vance",role:"VP Legal Counsel",teamId:"tg:team:commercial-legal",teamName:"Commercial Legal & Contracts",graphNodeId:"tg:user:acc-legal-claire"},{accountId:"acc-fin-marcus",displayName:"Marcus Sterling",role:"Finance Controller",teamId:"tg:team:revenue-finance",teamName:"Revenue Finance & Treasury",graphNodeId:"tg:user:acc-fin-marcus"},{accountId:"acc-desk-nina",displayName:"Nina Patel",role:"Deal Desk Director",teamId:"tg:team:deal-desk",teamName:"Global Deal Desk",graphNodeId:"tg:user:acc-desk-nina"}],Ke=[{dealId:"DEAL-804",jiraIssueKey:"DEAL-804",projectKey:"DEAL",quarter:"FY26-Q4",accountName:"Northstar Retail Group",industry:"Enterprise Omnichannel Retail",dealSummary:"Multi-year global inventory & pricing intelligence rollout across 420 retail hubs with custom Net-60 billing.",listArrUsd:48e4,discountPct:18,standardDiscountCapPct:15,cogsRatioPct:15,marginFloorPct:76,contractTermMonths:24,paymentTerms:"NET_60",upfrontPrepaymentPct:25,daysToQuarterClose:6,slaTargetDays:5,accountExecutive:{accountId:"acc-ae-jordan",displayName:"Jordan Mercer",role:"Enterprise Account Executive",teamId:"tg:team:na-ent-sales",teamName:"North America Enterprise Sales",graphNodeId:"tg:user:acc-ae-jordan"},candidateApprovers:N,legalPlaybook:{playbookId:"CONF-LEG-104",playbookTitle:"Enterprise SaaS MSA Fallback Playbook v4.2",liabilityCap:"GT_12M_OR_3X",uncappedIpIndemnity:!1,autoRenewalOptOut:!1,gdprResidencyRequired:!1,gdprResidencyApproved:!0,openRedlineCount:1,summaryNote:"Customer counsel requested 3x ARR super-cap; standard fallback is 2x ARR."},financeProfile:{creditApproved:!0,creditLimitUsd:12e5,creditTier:"PRIME",billingSchedule:"ANNUAL_UPFRONT",financeNote:"Dun & Bradstreet Prime rating cleared; awaiting Finance Controller Net-60 signoff."},infoSec:{soc2Type2DocId:"CONF-SEC-201",soc2Type2Verified:!0,dpaDocId:"CONF-SEC-204",dpaSigned:!0,sigLiteDocId:"CONF-SEC-209",sigLiteCompleted:!0},quorum:{salesVpSigned:!0,salesVpActor:N[0],legalCounselSigned:!1,legalCounselActor:null,financeControllerSigned:!1,financeControllerActor:null,aeSelfApprovalAttempted:!1},initialLedgerSeed:[{seq:1,timestampIso:"2026-12-01T14:20:00.000Z",verdict:"DESK_REVIEW",signerId:"acc-desk-nina",signerName:"Nina Patel",signerRole:"Deal Desk Director",rationale:"Initial commercial intake cleared Sales VP discount band; routed to Legal for 2x ARR cap fallback and Finance for Net-60 carry review."}]},{dealId:"DEAL-819",jiraIssueKey:"DEAL-819",projectKey:"DEAL",quarter:"FY26-Q4",accountName:"Helios Logistics",industry:"Global Freight & Cold-Chain",dealSummary:"Strategic 36-month fleet telemetry expansion with Net-90 terms, deep 28% discount, and uncapped IP indemnity redline.",listArrUsd:92e4,discountPct:28,standardDiscountCapPct:15,cogsRatioPct:16,marginFloorPct:76,contractTermMonths:36,paymentTerms:"NET_90",upfrontPrepaymentPct:10,daysToQuarterClose:3,slaTargetDays:5,accountExecutive:{accountId:"acc-ae-devon",displayName:"Devon Brooks",role:"Strategic Account Executive",teamId:"tg:team:strat-sales",teamName:"Strategic Accounts East",graphNodeId:"tg:user:acc-ae-devon"},candidateApprovers:N,legalPlaybook:{playbookId:"CONF-LEG-108",playbookTitle:"Strategic Indemnity & Liability Escalation Standard",liabilityCap:"UNLIMITED",uncappedIpIndemnity:!0,autoRenewalOptOut:!0,gdprResidencyRequired:!0,gdprResidencyApproved:!1,openRedlineCount:3,summaryNote:"Procurement demands unlimited liability and uncapped IP indemnity; direct violation of CONF-LEG-108."},financeProfile:{creditApproved:!1,creditLimitUsd:15e5,creditTier:"WATCHLIST",billingSchedule:"QUARTERLY",financeNote:"Net-90 terms with 10% upfront creates 2.88% DSO working-capital drag; credit review open."},infoSec:{soc2Type2DocId:"CONF-SEC-201",soc2Type2Verified:!0,dpaDocId:"CONF-SEC-204",dpaSigned:!1,sigLiteDocId:"CONF-SEC-209",sigLiteCompleted:!0},quorum:{salesVpSigned:!1,salesVpActor:null,legalCounselSigned:!1,legalCounselActor:null,financeControllerSigned:!1,financeControllerActor:null,aeSelfApprovalAttempted:!0},initialLedgerSeed:[{seq:1,timestampIso:"2026-12-01T18:05:00.000Z",verdict:"EXEC_ESCALATE",signerId:"acc-desk-nina",signerName:"Nina Patel",signerRole:"Deal Desk Director",rationale:"Automated gate blocked AE self-approval attempt by Devon Brooks on 28% discount / Net-90 terms; escalated to CFO & GC."}]},{dealId:"DEAL-842",jiraIssueKey:"DEAL-842",projectKey:"DEAL",quarter:"FY26-Q4",accountName:"Kestrel FinServ",industry:"Regional Banking & Capital Markets",dealSummary:"24-month compliance workflow deployment held pending EU GDPR residency addendum and countersigned DPA.",listArrUsd:31e4,discountPct:14,standardDiscountCapPct:15,cogsRatioPct:14,marginFloorPct:76,contractTermMonths:24,paymentTerms:"NET_30",upfrontPrepaymentPct:50,daysToQuarterClose:5,slaTargetDays:5,accountExecutive:{accountId:"acc-ae-priya",displayName:"Priya Nair",role:"Enterprise Account Executive",teamId:"tg:team:emea-finserv",teamName:"EMEA Financial Services Sales",graphNodeId:"tg:user:acc-ae-priya"},candidateApprovers:N,legalPlaybook:{playbookId:"CONF-LEG-112",playbookTitle:"Financial Services GDPR & EU Residency Addendum",liabilityCap:"2x_ARR",uncappedIpIndemnity:!1,autoRenewalOptOut:!1,gdprResidencyRequired:!0,gdprResidencyApproved:!1,openRedlineCount:1,summaryNote:"Commercial economics are clean, but Frankfurt region DPA & GDPR residency addendum await countersignature."},financeProfile:{creditApproved:!0,creditLimitUsd:9e5,creditTier:"PRIME",billingSchedule:"ANNUAL_UPFRONT",financeNote:"Standard Net-30 with 50% Day-1 prepayment cleared."},infoSec:{soc2Type2DocId:"CONF-SEC-201",soc2Type2Verified:!0,dpaDocId:"CONF-SEC-215",dpaSigned:!1,sigLiteDocId:"CONF-SEC-209",sigLiteCompleted:!0},quorum:{salesVpSigned:!0,salesVpActor:N[0],legalCounselSigned:!1,legalCounselActor:null,financeControllerSigned:!0,financeControllerActor:N[2],aeSelfApprovalAttempted:!1},initialLedgerSeed:[{seq:1,timestampIso:"2026-12-01T11:45:00.000Z",verdict:"DESK_REVIEW",signerId:"acc-fin-marcus",signerName:"Marcus Sterling",signerRole:"Finance Controller",rationale:"Finance and Sales VP cleared Net-30 50% upfront economics; held in Desk Review until countersigned DPA (CONF-SEC-215) is attached."}]},{dealId:"DEAL-855",jiraIssueKey:"DEAL-855",projectKey:"DEAL",quarter:"FY26-Q4",accountName:"Summit Media",industry:"Digital Publishing & Streaming",dealSummary:"Clean 12-month standard enterprise renewal with 10% loyalty discount, Net-30 terms, and 100% upfront annual billing.",listArrUsd:165e3,discountPct:10,standardDiscountCapPct:15,cogsRatioPct:13,marginFloorPct:76,contractTermMonths:12,paymentTerms:"NET_30",upfrontPrepaymentPct:100,daysToQuarterClose:8,slaTargetDays:5,accountExecutive:{accountId:"acc-ae-jordan",displayName:"Jordan Mercer",role:"Enterprise Account Executive",teamId:"tg:team:na-ent-sales",teamName:"North America Enterprise Sales",graphNodeId:"tg:user:acc-ae-jordan"},candidateApprovers:N,legalPlaybook:{playbookId:"CONF-LEG-104",playbookTitle:"Enterprise SaaS MSA Fallback Playbook v4.2",liabilityCap:"1x_ARR",uncappedIpIndemnity:!1,autoRenewalOptOut:!1,gdprResidencyRequired:!1,gdprResidencyApproved:!0,openRedlineCount:0,summaryNote:"Executed on standard DealDesk paper with zero MSA redlines."},financeProfile:{creditApproved:!0,creditLimitUsd:6e5,creditTier:"PRIME",billingSchedule:"ANNUAL_UPFRONT",financeNote:"100% upfront Net-30 invoice verified."},infoSec:{soc2Type2DocId:"CONF-SEC-201",soc2Type2Verified:!0,dpaDocId:"CONF-SEC-204",dpaSigned:!0,sigLiteDocId:"CONF-SEC-209",sigLiteCompleted:!0},quorum:{salesVpSigned:!0,salesVpActor:N[0],legalCounselSigned:!0,legalCounselActor:N[1],financeControllerSigned:!0,financeControllerActor:N[2],aeSelfApprovalAttempted:!1},initialLedgerSeed:[{seq:1,timestampIso:"2026-11-30T16:10:00.000Z",verdict:"DEAL_APPROVED",signerId:"acc-desk-nina",signerName:"Nina Patel",signerRole:"Deal Desk Director",rationale:"All 6 commercial, legal, finance, and InfoSec gates passed cleanly at 85.56% gross margin."}]}];function Ie(){return Ke.map(e=>({...e,accountExecutive:{...e.accountExecutive},candidateApprovers:e.candidateApprovers.map(n=>({...n})),legalPlaybook:{...e.legalPlaybook},financeProfile:{...e.financeProfile},infoSec:{...e.infoSec},quorum:{...e.quorum,salesVpActor:e.quorum.salesVpActor?{...e.quorum.salesVpActor}:null,legalCounselActor:e.quorum.legalCounselActor?{...e.quorum.legalCounselActor}:null,financeControllerActor:e.quorum.financeControllerActor?{...e.quorum.financeControllerActor}:null},initialLedgerSeed:e.initialLedgerSeed.map(n=>({...n}))}))}function $e(e){let n={};for(let t of e){let r=C(t,[]);n[t.dealId]=Se(t,r)}return n}function Z(e,n){let t=(n??"").trim().toUpperCase();return t?e.find(r=>r.dealId.toUpperCase()===t||r.jiraIssueKey.toUpperCase()===t||r.accountName.toUpperCase().includes(t))??e[0]:e[0]}function de(e,n){let t=(n??"").trim().toUpperCase();return t?e.find(r=>r.dealId.toUpperCase()===t||r.jiraIssueKey.toUpperCase()===t||r.accountName.toUpperCase().includes(t))??e[0]:e[0]}function pe(e,n,t){let r=t.nowIso??new Date().toISOString();if(e==="evaluate-deal-approval"){let a=de(t.deals,String(n.dealOrIssueKey??"")),i=t.ledgers[a.dealId]??[],s=C(a,i),u=G(a,s),d=[`1. Loaded commercial record ${a.dealId} (${a.jiraIssueKey}) for ${a.accountName} (${a.quarter}, ${a.daysToQuarterClose}d to close).`,`2. Computed SaaS economics: Net ARR $${s.economics.netArrUsd.toLocaleString("en-US")}, Net TCV $${s.economics.netTcvUsd.toLocaleString("en-US")}, Effective Gross Margin ${s.economics.effectiveGrossMarginPct.toFixed(2)}% (DSO carry drag ${s.economics.dsoCarryDragPct.toFixed(2)}%).`,`3. Cross-referenced Confluence Legal Playbook ${a.legalPlaybook.playbookId} and InfoSec docs (${a.infoSec.soc2Type2DocId}, ${a.infoSec.dpaDocId}, ${a.infoSec.sigLiteDocId}).`,`4. Verified Teamwork Graph quorum (${s.teamworkGraphNodes.join(", ")}) and AE anti-self-approval guard (${u.aeSelfApprovalGuardStatus}).`,`5. Finalized score ${s.totalScore}/100 with verdict ${s.verdict} across ${u.bottlenecks.length} open bottleneck(s).`];return{ok:!0,tool:e,summary:`${a.jiraIssueKey} (${a.accountName}): ${s.verdict} (${s.totalScore}/100, Net ARR $${s.economics.netArrUsd.toLocaleString("en-US")}, Margin ${s.economics.effectiveGrossMarginPct.toFixed(2)}%).`,reasoningTrace:d,citations:{jiraKeys:[a.jiraIssueKey],confluenceIds:s.confluenceRefs,teamworkGraphNodes:s.teamworkGraphNodes},data:{evaluation:s,topology:{criticalPathDays:u.criticalPathDays,aeSelfApprovalGuardStatus:u.aeSelfApprovalGuardStatus,bottlenecks:u.bottlenecks}}}}if(e==="simulate-quote-margin"){let a=de(t.deals,String(n.dealOrIssueKey??"")),i=t.ledgers[a.dealId]??[],s=Number(n.contractTermMonths),u=s===12||s===24||s===36?s:void 0,d=typeof n.paymentTerms=="string"?n.paymentTerms.toUpperCase():"",c=d==="NET_30"||d==="NET_60"||d==="NET_90"?d:void 0,m=z(a,{discountPct:typeof n.discountPct=="number"?n.discountPct:void 0,contractTermMonths:u,paymentTerms:c,upfrontPrepaymentPct:typeof n.upfrontPrepaymentPct=="number"?n.upfrontPrepaymentPct:void 0,capLiabilityAt2xArr:!!n.capLiabilityAt2xArr,attachSignedDpa:!!n.attachSignedDpa,assignFinanceController:!!n.assignFinanceController,assignIndependentSalesVp:!!n.assignIndependentSalesVp},i),y=[`1. Cloned ${a.dealId} (${a.jiraIssueKey}) immutably; baseline score ${m.baseline.totalScore}/100 (${m.baseline.verdict}).`,`2. Applied non-destructive quote adjustments: ${m.appliedAdjustments.length?m.appliedAdjustments.join("; "):"baseline comparison"}.`,`3. Recomputed Net TCV $${m.simulated.economics.netTcvUsd.toLocaleString("en-US")} (delta ${m.deltas.netTcvDeltaUsd>=0?"+":""}$${m.deltas.netTcvDeltaUsd.toLocaleString("en-US")}) and Day-1 Cash $${m.simulated.economics.day1CashUsd.toLocaleString("en-US")}.`,`4. Re-evaluated Confluence Legal (${a.legalPlaybook.playbookId}), InfoSec (${a.infoSec.dpaDocId}), and Teamwork Graph quorum (${m.simulated.teamworkGraphNodes.join(", ")}).`,`5. Simulated outcome: ${m.simulated.verdict} (${m.simulated.totalScore}/100, margin ${m.simulated.economics.effectiveGrossMarginPct.toFixed(2)}%, delta ${m.deltas.scoreDelta>=0?"+":""}${m.deltas.scoreDelta} pts).`];return{ok:!0,tool:e,summary:`What-If on ${a.jiraIssueKey}: ${m.baseline.verdict} (${m.baseline.totalScore}) -> ${m.simulated.verdict} (${m.simulated.totalScore}), Margin ${m.simulated.economics.effectiveGrossMarginPct.toFixed(2)}%, Day-1 Cash $${m.simulated.economics.day1CashUsd.toLocaleString("en-US")}.`,reasoningTrace:y,citations:{jiraKeys:[a.jiraIssueKey],confluenceIds:m.simulated.confluenceRefs,teamworkGraphNodes:m.simulated.teamworkGraphNodes},data:{simulation:m}}}if(e==="audit-quarter-pipeline"){let a=String(n.projectOrQuarterKey??"DEAL").trim().toUpperCase(),i=typeof n.verdictFilter=="string"&&n.verdictFilter.trim()?n.verdictFilter.trim().toUpperCase():null,s=Math.min(25,Math.max(1,Number(n.maxRecords??10)||10)),u=t.deals.filter(p=>a==="ALL"||a==="DEAL"||p.projectKey.toUpperCase()===a||p.quarter.toUpperCase()===a),d=u.length>0?u:t.deals,c=d.map(p=>{let f=C(p,t.ledgers[p.dealId]??[]);return{deal:p,ev:f}}).filter(p=>i?p.ev.verdict===i:!0).sort((p,f)=>p.ev.totalScore-f.ev.totalScore).slice(0,s),m=c.reduce((p,f)=>p+f.ev.economics.netArrUsd,0),y=c.reduce((p,f)=>p+f.ev.economics.netTcvUsd,0),h=c.filter(p=>p.ev.verdict==="EXEC_ESCALATE").length,A=c.filter(p=>p.ev.verdict==="DESK_REVIEW").length,E=[`1. Scanned ${d.length} deal(s) matching scope "${a}"${i?` with verdict filter ${i}`:""}.`,`2. Aggregated active Net ARR $${m.toLocaleString("en-US")} and Net TCV $${y.toLocaleString("en-US")} across quarter pipeline.`,`3. Ranked pipeline holds by approval risk: ${h} EXEC_ESCALATE, ${A} DESK_REVIEW.`,"4. Collected Confluence Legal/InfoSec evidence IDs and Teamwork Graph stakeholder blockers per deal.",`5. Returned top ${c.length} deal(s) ordered from highest escalation risk to approved.`];return{ok:!0,tool:e,summary:`Audited ${c.length} quarter pipeline deal(s): $${m.toLocaleString("en-US")} Net ARR (${h} escalated, ${A} desk review).`,reasoningTrace:E,citations:{jiraKeys:c.map(p=>p.deal.jiraIssueKey),confluenceIds:Array.from(new Set(c.flatMap(p=>p.ev.confluenceRefs))),teamworkGraphNodes:Array.from(new Set(c.flatMap(p=>p.ev.teamworkGraphNodes)))},data:{scope:a,totalNetArrUsd:m,totalNetTcvUsd:y,escalatedCount:h,reviewCount:A,deals:c.map(p=>({dealId:p.deal.dealId,jiraIssueKey:p.deal.jiraIssueKey,accountName:p.deal.accountName,quarter:p.deal.quarter,daysToQuarterClose:p.deal.daysToQuarterClose,netArrUsd:p.ev.economics.netArrUsd,netTcvUsd:p.ev.economics.netTcvUsd,effectiveGrossMarginPct:p.ev.economics.effectiveGrossMarginPct,totalScore:p.ev.totalScore,verdict:p.ev.verdict,blockers:p.ev.blockers}))}}}if(e==="record-exec-signoff"){let a=de(t.deals,String(n.dealOrIssueKey??"")),i=t.ledgers[a.dealId]??[],s=C(a,i),u=String(n.verdict??s.verdict).toUpperCase(),d=String(n.signerId??"").trim(),c=String(n.signerName??"").trim(),m=String(n.signerRole??"Executive Approver").trim(),y=String(n.rationale??"").trim(),h=Ae(a,s,i,{verdict:u,signerId:d,signerName:c,signerRole:m,rationale:y,timestampIso:r});h.ok&&(t.ledgers[a.dealId]=h.ledger);let A=[`1. Retrieved deal ${a.dealId} (${a.jiraIssueKey}) and verified existing ledger (${i.length} entry/entries).`,`2. Checked Teamwork Graph anti-self-approval rule against AE ${a.accountExecutive.displayName} (${a.accountExecutive.graphNodeId}).`,h.ok?`3. Validated independent signatory ${c} (${d}, ${m}) for verdict ${u}.`:`3. Rejected signoff request: ${h.error??"validation error"}.`,`4. Linked Confluence evidence (${s.confluenceRefs.join(", ")}) to commercial snapshot ($${s.economics.netArrUsd.toLocaleString("en-US")} Net ARR, ${s.economics.effectiveGrossMarginPct.toFixed(2)}% GM).`,h.ok?`5. Appended FIPS 180-4 SHA-256 chain entry #${h.entry.seq} (${h.entry.entryHash.slice(0,16)}\u2026).`:`5. Ledger unchanged; integrity status remains ${h.verification.valid?"VALID":"TAMPERED"}.`];return{ok:h.ok,tool:e,summary:h.ok?`Recorded SHA-256 signoff #${h.entry.seq} (${u}) on ${a.jiraIssueKey} by ${c}.`:`Signoff rejected on ${a.jiraIssueKey}: ${h.error}`,reasoningTrace:A,citations:{jiraKeys:[a.jiraIssueKey],confluenceIds:s.confluenceRefs,teamworkGraphNodes:[a.accountExecutive.graphNodeId,`tg:user:${d||"unknown"}`]},data:{entry:h.entry??null,verification:h.verification},error:h.error}}return{ok:!1,tool:e,summary:`Unknown MCP tool: ${String(e)}`,reasoningTrace:["1. Unsupported tool key requested."],citations:{jiraKeys:[],confluenceIds:[],teamworkGraphNodes:[]},data:{},error:`Unsupported MCP tool: ${String(e)}`}}var me=class{constructor(){se(this,"deals",Ie());se(this,"ledgers",$e(this.deals))}getWorkspaceState(n){let t=Z(this.deals,n??"DEAL-804"),r={},a={},i={};for(let s of this.deals){let u=this.ledgers[s.dealId]??[],d=C(s,u);r[s.dealId]=d,a[s.dealId]=G(s,d),i[s.dealId]=V(u)}return{mode:"standalone-demo",activeDealId:t.dealId,activeIssueKey:null,activeProjectKey:null,deals:this.deals,evaluations:r,topologies:a,ledgers:this.ledgers,ledgerVerifications:i}}},ue=null;function Be(){let e=globalThis;return!!(e.__bridge&&e.__bridge.callBridge)}async function De(){return ue||(ue=import("./out-FIMHHOLS.js")),ue}var q=new me,j=null;async function ee(){if(j!==null)return j;try{if(!Be())return j=!1,!1;let e=await De(),n=await Promise.race([e.view.getContext(),new Promise(t=>setTimeout(()=>t(null),650))]);j=!!(n&&typeof n=="object")}catch{j=!1}return j}async function te(e,n){let r=await(await De()).invoke(e,n);return r&&typeof r=="object"&&"body"in r?r.body:r}async function ge(e){if(await ee())try{return await te("getWorkspaceState",{dealOrIssueKey:e})}catch{}return q.getWorkspaceState(e)}async function xe(e,n){if(await ee())try{return await te("runMcpTool",{tool:e,args:n})}catch{}return pe(e,n,{deals:q.deals,ledgers:q.ledgers,nowIso:new Date().toISOString()})}async function Ce(e){if(await ee())try{return await te("recordSignoff",e)}catch{}let t=Z(q.deals,e.dealOrIssueKey),r=pe("record-exec-signoff",{dealOrIssueKey:t.dealId,verdict:e.verdict,signerId:e.signerId,signerName:e.signerName,signerRole:e.signerRole??"Executive Approver",rationale:e.rationale},{deals:q.deals,ledgers:q.ledgers,nowIso:new Date().toISOString()}),a=q.ledgers[t.dealId]??[];return{ok:r.ok,error:r.error,ledger:a,verification:V(a)}}async function fe(e){if(await ee())try{return await te("exportDealMemo",{dealOrIssueKey:e})}catch{}let t=Z(q.deals,e),r=q.ledgers[t.dealId]??[],a=C(t,r),i=G(t,a);return{dealId:t.dealId,markdown:ce(t,a,i,r),adf:Y(t,a,i,r)}}var o={workspace:null,activeTab:"gates",selectedDealId:"DEAL-804",simInput:{},selectedStageId:"LEGAL",pipelineFilter:"ALL",mcpTool:"evaluate-deal-approval",mcpResult:null,mcpDiscountArg:15,mcpTermsArg:"NET_30",signoffSignerId:"acc-fin-marcus",signoffVerdict:"DESK_REVIEW",signoffRationale:"Reviewed commercial margin floor, Confluence Legal Playbook, and Teamwork Graph quorum.",signoffPostJira:!1,signoffFeedback:null,tamperDrillActive:!1,tamperedLedger:null,exportedMemoFormat:null,exportedMemoText:"",statusBanner:null};function g(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function O(e){return`${e<0?"-":""}$${Math.abs(Math.round(e)).toLocaleString("en-US")}`}function Pe(e){return e===0?"$0 vs baseline":`${e>0?"+":"-"}$${Math.abs(Math.round(e)).toLocaleString("en-US")} vs baseline`}function ae(e){return e==="DEAL_APPROVED"?"badge badge-approved":e==="DESK_REVIEW"?"badge badge-review":"badge badge-escalate"}function H(e){return e==="DEAL_APPROVED"?"Deal Approved":e==="DESK_REVIEW"?"Desk Review":"Exec Escalate"}function ve(e){return e==="PASS"?"badge badge-approved":e==="REVIEW"?"badge badge-review":"badge badge-escalate"}function P(e){return`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${{sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',network:'<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 11l9-4M7.5 13l9 4"/>',radar:'<path d="M3 3v18h18"/><path d="M7 14l4-4 4 3 5-6"/>',shield:'<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/>',check:'<path d="M5 13l4 4L19 7"/>',doc:'<path d="M7 3h7l5 5v13H7V3z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h4"/>'}[e]}</svg>`}function je(){let e=o.workspace;return e.deals.find(n=>n.dealId===o.selectedDealId)??e.deals[0]}function Te(){let e=o.workspace;return o.tamperDrillActive&&o.tamperedLedger?o.tamperedLedger:e.ledgers[o.selectedDealId]??[]}function ke(e){return{discountPct:e.discountPct,contractTermMonths:e.contractTermMonths,paymentTerms:e.paymentTerms,upfrontPrepaymentPct:e.upfrontPrepaymentPct,capLiabilityAt2xArr:!1,attachSignedDpa:!1,assignFinanceController:!1,assignIndependentSalesVp:!1}}function ye(e){o.selectedDealId=e.dealId,o.simInput=ke(e),o.tamperDrillActive=!1,o.tamperedLedger=null,o.exportedMemoFormat=null,o.exportedMemoText="",o.signoffFeedback=null,o.mcpDiscountArg=Math.min(e.discountPct,e.standardDiscountCapPct),o.mcpTermsArg="NET_30";let n=e.candidateApprovers[0];n&&(o.signoffSignerId=n.accountId)}function ne(e){let n=o.workspace.ledgers[e.dealId]??[],t=z(e,o.simInput,n),r={...e,discountPct:o.simInput.discountPct??e.discountPct,contractTermMonths:o.simInput.contractTermMonths??e.contractTermMonths,paymentTerms:o.simInput.paymentTerms??e.paymentTerms,upfrontPrepaymentPct:o.simInput.upfrontPrepaymentPct??e.upfrontPrepaymentPct,legalPlaybook:{...e.legalPlaybook,liabilityCap:o.simInput.capLiabilityAt2xArr?"2x_ARR":e.legalPlaybook.liabilityCap,uncappedIpIndemnity:o.simInput.capLiabilityAt2xArr?!1:e.legalPlaybook.uncappedIpIndemnity,openRedlineCount:o.simInput.capLiabilityAt2xArr?0:e.legalPlaybook.openRedlineCount,gdprResidencyApproved:o.simInput.capLiabilityAt2xArr||o.simInput.attachSignedDpa?!0:e.legalPlaybook.gdprResidencyApproved},infoSec:{...e.infoSec,dpaSigned:o.simInput.attachSignedDpa?!0:e.infoSec.dpaSigned,soc2Type2Verified:o.simInput.attachSignedDpa?!0:e.infoSec.soc2Type2Verified,sigLiteCompleted:o.simInput.attachSignedDpa?!0:e.infoSec.sigLiteCompleted},financeProfile:{...e.financeProfile,creditApproved:o.simInput.assignFinanceController?!0:e.financeProfile.creditApproved},quorum:{...e.quorum,legalCounselSigned:o.simInput.capLiabilityAt2xArr?!0:e.quorum.legalCounselSigned,legalCounselActor:o.simInput.capLiabilityAt2xArr?e.candidateApprovers.find(a=>a.role.includes("Legal"))??e.quorum.legalCounselActor:e.quorum.legalCounselActor,financeControllerSigned:o.simInput.assignFinanceController?!0:e.quorum.financeControllerSigned,financeControllerActor:o.simInput.assignFinanceController?e.candidateApprovers.find(a=>a.role.includes("Finance"))??e.quorum.financeControllerActor:e.quorum.financeControllerActor,salesVpSigned:o.simInput.assignIndependentSalesVp?!0:e.quorum.salesVpSigned,salesVpActor:o.simInput.assignIndependentSalesVp?e.candidateApprovers.find(a=>a.role.includes("SVP"))??e.quorum.salesVpActor:e.quorum.salesVpActor,aeSelfApprovalAttempted:o.simInput.assignIndependentSalesVp?!1:e.quorum.aeSelfApprovalAttempted}};return{simResult:t,activeEval:t.simulated,activeDealSnapshot:r}}function He(e,n){let t=o.workspace,r=t.mode==="forge-live"?"Atlassian Forge Live":"Standalone Demo";return`
  <header class="topbar">
    <div class="brand-group">
      <div class="brand-mark">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="7" fill="#1E3A5F" />
          <path d="M8 9h9a7 7 0 0 1 0 14H8V9zm4 3.5v7h5a3.5 3.5 0 0 0 0-7h-5z" fill="#FBF9F5" />
          <circle cx="24" cy="23" r="3" fill="#14532D" stroke="#FBF9F5" stroke-width="1.5" />
        </svg>
      </div>
      <div>
        <h1 class="brand-title">DealDesk Context</h1>
        <p class="brand-subtitle">Executive Deal Room &amp; Commercial Margin Gate</p>
      </div>
    </div>

    <div class="header-controls">
      <label class="sr-only" for="deal-selector">Active Deal</label>
      <select id="deal-selector" class="deal-select" aria-label="Select enterprise deal">
        ${t.deals.map(a=>`<option value="${g(a.dealId)}" ${a.dealId===e.dealId?"selected":""}>${g(a.jiraIssueKey)} \u2014 ${g(a.accountName)} (${O(a.listArrUsd)} List)</option>`).join("")}
      </select>

      <div class="metric-chip">
        <span class="metric-chip-label">Net ARR</span>
        <span class="metric-chip-value">${O(n.economics.netArrUsd)}</span>
      </div>

      <div class="metric-chip">
        <span class="metric-chip-label">Score</span>
        <span class="metric-chip-value">${n.totalScore}/100</span>
      </div>

      <span class="${ae(n.verdict)}">${H(n.verdict)}</span>
      <span class="badge badge-mode">${r}</span>
    </div>
  </header>`}function Qe(){return`
  <nav class="tab-bar" aria-label="DealDesk views">
    ${[{key:"gates",label:"Deal Gate & Quote Margin Simulator",icon:"sliders"},{key:"quorum",label:"Approval Quorum & Stakeholder Flow",icon:"network"},{key:"radar",label:"Quarter Pipeline Radar, Rovo/MCP & Exec Ledger",icon:"radar"}].map(n=>`
      <button type="button" class="tab-btn ${o.activeTab===n.key?"active":""}" data-tab="${n.key}">
        ${P(n.icon)}
        <span>${g(n.label)}</span>
      </button>`).join("")}
  </nav>`}function We(e,n){return`
  <section class="context-strip">
    <div>
      <h2 class="context-title">${g(e.jiraIssueKey)} \xB7 ${g(e.accountName)} (${g(e.industry)})</h2>
      <p class="context-desc">${g(e.dealSummary)}</p>
    </div>
    <div class="context-meta tabular">
      <div><strong>Quarter:</strong> ${g(e.quarter)} \xB7 ${e.daysToQuarterClose}d to close (SLA ${e.slaTargetDays}d)</div>
      <div><strong>AE Owner:</strong> ${g(e.accountExecutive.displayName)} <span class="mono">${g(e.accountExecutive.graphNodeId)}</span></div>
      <div><strong>Confluence Refs:</strong> <span class="mono">${g(n.confluenceRefs.join(", "))}</span></div>
    </div>
  </section>`}function ze(e){let{simResult:n,activeEval:t}=ne(e),{baseline:r,deltas:a}=n,i=o.simInput.discountPct??e.discountPct,s=o.simInput.contractTermMonths??e.contractTermMonths,u=o.simInput.paymentTerms??e.paymentTerms,d=o.simInput.upfrontPrepaymentPct??e.upfrontPrepaymentPct;return`
  <div class="workspace-grid">
    <section class="card" aria-label="Interactive Quote Structuring and Margin What-If Simulator">
      <div class="card-header">
        <div>
          <h3 class="card-title">${P("sliders")}<span>Quote Structuring Simulator</span></h3>
          <p class="card-subtitle">Immutable What-If modeling without altering stored deal state</p>
        </div>
        <button type="button" class="btn" id="btn-reset-sim">Reset</button>
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <label for="sim-discount-range">Blended Discount</label>
          <span class="tabular"><strong>${i.toFixed(1)}%</strong> (Cap ${e.standardDiscountCapPct.toFixed(1)}%)</span>
        </div>
        <input id="sim-discount-range" class="range-input" type="range" min="0" max="45" step="0.5" value="${i}" />
        <div class="stepper-row">
          <button type="button" class="btn" data-disc-step="-1">-1%</button>
          <input id="sim-discount-num" class="input-field" type="number" min="0" max="50" step="0.5" value="${i}" aria-label="Discount percent value" />
          <button type="button" class="btn" data-disc-step="1">+1%</button>
        </div>
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <span>Contract Term</span>
          <span class="tabular">${s} months</span>
        </div>
        <div class="seg-group">
          ${[12,24,36].map(c=>`<button type="button" class="seg-btn ${s===c?"active":""}" data-term="${c}">${c} mo</button>`).join("")}
        </div>
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <span>Payment Terms &amp; DSO</span>
          <span class="tabular">${u.replace("_","-")}</span>
        </div>
        <div class="seg-group">
          ${["NET_30","NET_60","NET_90"].map(c=>`<button type="button" class="seg-btn ${u===c?"active":""}" data-payment="${c}">${c.replace("_","-")}</button>`).join("")}
        </div>
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <label for="sim-upfront-range">Day-1 Upfront Prepayment</label>
          <span class="tabular"><strong>${d}%</strong> of Net TCV</span>
        </div>
        <input id="sim-upfront-range" class="range-input" type="range" min="0" max="100" step="5" value="${d}" />
      </div>

      <div class="control-group">
        <div class="control-label-row">
          <span>Legal &amp; Quorum Fallbacks</span>
        </div>
        <div class="check-list">
          <label class="check-row">
            <input type="checkbox" id="chk-cap-liability" ${o.simInput.capLiabilityAt2xArr?"checked":""} />
            <span>Cap liability at 2x ARR &amp; clear Legal Counsel signoff (${g(e.legalPlaybook.playbookId)})</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="chk-attach-dpa" ${o.simInput.attachSignedDpa?"checked":""} />
            <span>Attach countersigned DPA &amp; InfoSec packet (${g(e.infoSec.dpaDocId)})</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="chk-finance-ctrl" ${o.simInput.assignFinanceController?"checked":""} />
            <span>Assign independent Finance Controller &amp; clear credit</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="chk-sales-vp" ${o.simInput.assignIndependentSalesVp?"checked":""} />
            <span>Assign independent Sales VP &amp; clear AE self-approval</span>
          </label>
        </div>
      </div>
    </section>

    <section class="card" aria-label="Commercial Gate Evaluation and Economics">
      <div class="card-header">
        <div>
          <h3 class="card-title">${P("shield")}<span>Six Commercial Approval Gates</span></h3>
          <p class="card-subtitle">Baseline ${r.totalScore}/100 (${H(r.verdict)}) compared with live quote structure</p>
        </div>
        <span class="${ae(t.verdict)}">${H(t.verdict)} \xB7 ${t.totalScore}/100</span>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Net TCV</div>
          <div class="kpi-value">${O(t.economics.netTcvUsd)}</div>
          <div class="kpi-delta ${a.netTcvDeltaUsd>0?"delta-pos":a.netTcvDeltaUsd<0?"delta-neg":"delta-neutral"}">${Pe(a.netTcvDeltaUsd)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Effective Gross Margin</div>
          <div class="kpi-value">${t.economics.effectiveGrossMarginPct.toFixed(2)}%</div>
          <div class="kpi-delta ${a.effectiveMarginDeltaPct>0?"delta-pos":a.effectiveMarginDeltaPct<0?"delta-neg":"delta-neutral"}">${a.effectiveMarginDeltaPct>=0?"+":""}${a.effectiveMarginDeltaPct.toFixed(2)}% (Floor ${e.marginFloorPct.toFixed(1)}%)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Day-1 Cash Collected</div>
          <div class="kpi-value">${O(t.economics.day1CashUsd)}</div>
          <div class="kpi-delta ${a.day1CashDeltaUsd>0?"delta-pos":a.day1CashDeltaUsd<0?"delta-neg":"delta-neutral"}">${Pe(a.day1CashDeltaUsd)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">DSO Financing Carry</div>
          <div class="kpi-value">${O(t.economics.dsoCarryCostUsd)}</div>
          <div class="kpi-delta delta-neutral">${t.economics.dsoDays}d DSO \xB7 ${t.economics.dsoCarryDragPct.toFixed(2)}% drag</div>
        </div>
      </div>

      ${t.aeSelfApprovalBlocked?`<div class="alert-banner alert-err"><strong>AE Self-Approval Guard Triggered:</strong> ${g(e.accountExecutive.displayName)} cannot approve non-standard discount or terms. Assign an independent Sales VP or revert to standard terms.</div>`:""}

      <div class="gates-list">
        ${t.gates.map(c=>`
          <div class="gate-item">
            <div class="gate-top">
              <span class="gate-name">${g(c.gateName)}</span>
              <div class="gate-meta">
                <span class="gate-score">${c.points}/${c.maxPoints}</span>
                <span class="${ve(c.status)}">${c.status}</span>
              </div>
            </div>
            <ul class="gate-findings">
              ${c.findings.map(m=>`<li>${g(m)}</li>`).join("")}
            </ul>
          </div>`).join("")}
      </div>
    </section>
  </div>`}function Je(e){let{activeEval:n,activeDealSnapshot:t}=ne(e),r=G(t,n),a=r.nodes.find(i=>i.id===o.selectedStageId)??r.nodes[0];return`
  <div class="stack-grid">
    <section class="card" aria-label="Cross-Functional Approval Flow Graph">
      <div class="card-header">
        <div>
          <h3 class="card-title">${P("network")}<span>Cross-Functional Stakeholder Approval Flow</span></h3>
          <p class="card-subtitle">Synced live with Quote Structuring Simulator \xB7 Critical Path SLA ${r.criticalPathDays.toFixed(1)} business days</p>
        </div>
        <span class="${r.aeSelfApprovalGuardStatus==="BLOCKED_SELF_APPROVAL"?"badge badge-escalate":"badge badge-approved"}">${r.aeSelfApprovalGuardStatus==="BLOCKED_SELF_APPROVAL"?"AE Self-Approval Blocked":"AE Separation-of-Duties Verified"}</span>
      </div>

      <div class="topology-svg-wrap">
        ${r.svgMarkup}
      </div>

      <div class="stage-cards-grid" style="margin-top: 16px;">
        ${r.nodes.map(i=>`
          <button type="button" class="stage-card ${i.id===a.id?"selected":""}" data-stage-btn="${i.id}">
            <div class="gate-top">
              <strong style="font-size: 13px; color: var(--ink);">${g(i.label)}</strong>
              <span class="${ve(i.status)}">${i.status}</span>
            </div>
            <div style="font-size: 12px; color: var(--ink-muted);">${g(i.ownerName)}</div>
            <div class="tabular" style="font-size: 12px; margin-top: 4px; color: var(--ink);">${g(i.detail)} \xB7 ${i.durationSlaDays.toFixed(1)}d SLA</div>
          </button>`).join("")}
      </div>
    </section>

    <div class="quorum-grid">
      <section class="card" aria-label="Selected Stage Inspector">
        <div class="card-header">
          <div>
            <h3 class="card-title">${P("doc")}<span>Stage Inspector \u2014 ${g(a.label)}</span></h3>
            <p class="card-subtitle">Teamwork Graph node &amp; Confluence playbook binding</p>
          </div>
          <span class="${ve(a.status)}">${a.status}</span>
        </div>

        <table class="data-table">
          <tbody>
            <tr>
              <th>Owner</th>
              <td>${g(a.ownerName)}</td>
            </tr>
            <tr>
              <th>Teamwork Graph Team</th>
              <td>${g(a.teamName)}</td>
            </tr>
            <tr>
              <th>Graph Node ID</th>
              <td class="mono">${g(a.graphNodeId)}</td>
            </tr>
            <tr>
              <th>SLA Budget</th>
              <td class="tabular">${a.durationSlaDays.toFixed(1)} business days</td>
            </tr>
            <tr>
              <th>Confluence Evidence</th>
              <td class="mono">${g(a.confluenceRef??"Jira Deal Gate")}</td>
            </tr>
            <tr>
              <th>Stage Detail</th>
              <td>${g(a.detail)}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="card" aria-label="Teamwork Graph Quorum & Anti-Self-Approval Guard">
        <div class="card-header">
          <div>
            <h3 class="card-title">${P("shield")}<span>Teamwork Graph Signoff Quorum</span></h3>
            <p class="card-subtitle">Strict Separation-of-Duties against AE ${g(t.accountExecutive.displayName)}</p>
          </div>
        </div>

        <table class="data-table">
          <thead>
            <tr>
              <th>Quorum Role</th>
              <th>Assigned Signatory</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Account Executive (Requester)</td>
              <td>${g(t.accountExecutive.displayName)}</td>
              <td><span class="${n.aeSelfApprovalBlocked?"badge badge-escalate":"badge badge-approved"}">${n.aeSelfApprovalBlocked?"Self-Approval Blocked":"Requester Only"}</span></td>
            </tr>
            <tr>
              <td>Sales VP</td>
              <td>${g(t.quorum.salesVpActor?.displayName??"Pending Assignment")}</td>
              <td><span class="${t.quorum.salesVpSigned?"badge badge-approved":"badge badge-review"}">${t.quorum.salesVpSigned?"Signed":"Pending"}</span></td>
            </tr>
            <tr>
              <td>Legal Counsel</td>
              <td>${g(t.quorum.legalCounselActor?.displayName??"Pending Assignment")}</td>
              <td><span class="${t.quorum.legalCounselSigned?"badge badge-approved":"badge badge-review"}">${t.quorum.legalCounselSigned?"Signed":"Pending"}</span></td>
            </tr>
            <tr>
              <td>Finance Controller</td>
              <td>${g(t.quorum.financeControllerActor?.displayName??"Pending Assignment")}</td>
              <td><span class="${t.quorum.financeControllerSigned?"badge badge-approved":"badge badge-review"}">${t.quorum.financeControllerSigned?"Signed":"Pending"}</span></td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>`}function Xe(e){let n=o.workspace,r=n.deals.map(s=>({deal:s,eval:n.evaluations[s.dealId]})).filter(s=>o.pipelineFilter==="ALL"?!0:s.eval.verdict===o.pipelineFilter),a=Te(),i=V(a);return`
  <div class="stack-grid">
    <section class="card" aria-label="Quarter-End Revenue Pipeline Radar">
      <div class="card-header">
        <div>
          <h3 class="card-title">${P("radar")}<span>Quarter-End Revenue Pipeline &amp; Desk Radar</span></h3>
          <p class="card-subtitle">Active ${g(e.quarter)} deals ranked by commercial margin, SLA urgency, and approval holds</p>
        </div>
        <div class="toolbar-row">
          ${["ALL","DEAL_APPROVED","DESK_REVIEW","EXEC_ESCALATE"].map(s=>`<button type="button" class="btn ${o.pipelineFilter===s?"btn-primary":""}" data-pipeline-filter="${s}">${s==="ALL"?"All Deals":H(s)}</button>`).join("")}
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Jira Key</th>
              <th>Account</th>
              <th class="num">Close SLA</th>
              <th class="num">Net ARR</th>
              <th class="num">Net TCV</th>
              <th class="num">Eff. Margin</th>
              <th>Terms</th>
              <th class="num">Score</th>
              <th>Verdict</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${r.map(({deal:s,eval:u})=>`
              <tr class="${s.dealId===e.dealId?"selected-row":""}">
                <td class="mono">${g(s.jiraIssueKey)}</td>
                <td><strong>${g(s.accountName)}</strong></td>
                <td class="num">${s.daysToQuarterClose}d</td>
                <td class="num">${O(u.economics.netArrUsd)}</td>
                <td class="num">${O(u.economics.netTcvUsd)}</td>
                <td class="num">${u.economics.effectiveGrossMarginPct.toFixed(2)}%</td>
                <td>${s.paymentTerms.replace("_","-")} (${s.upfrontPrepaymentPct}%)</td>
                <td class="num"><strong>${u.totalScore}/100</strong></td>
                <td><span class="${ae(u.verdict)}">${H(u.verdict)}</span></td>
                <td><button type="button" class="btn" data-select-deal="${g(s.dealId)}">Inspect</button></td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </section>

    <div class="two-col-even">
      <section class="card" aria-label="Rovo and MCP Commercial Co-Pilot Workbench">
        <div class="card-header">
          <div>
            <h3 class="card-title">${P("network")}<span>Rovo &amp; MCP 4-Tool Console</span></h3>
            <p class="card-subtitle">Grounded 5-step commercial reasoning traces citing Jira, Confluence &amp; Teamwork Graph</p>
          </div>
        </div>

        <div class="control-group">
          <label class="control-label-row" for="mcp-tool-select">MCP Tool Endpoint</label>
          <select id="mcp-tool-select" class="deal-select input-field-full">
            <option value="evaluate-deal-approval" ${o.mcpTool==="evaluate-deal-approval"?"selected":""}>evaluate-deal-approval</option>
            <option value="simulate-quote-margin" ${o.mcpTool==="simulate-quote-margin"?"selected":""}>simulate-quote-margin</option>
            <option value="audit-quarter-pipeline" ${o.mcpTool==="audit-quarter-pipeline"?"selected":""}>audit-quarter-pipeline</option>
            <option value="record-exec-signoff" ${o.mcpTool==="record-exec-signoff"?"selected":""}>record-exec-signoff</option>
          </select>
        </div>

        ${o.mcpTool==="simulate-quote-margin"?`<div class="toolbar-row" style="margin-bottom: 12px;">
                <label>Discount % <input id="mcp-disc-input" class="input-field" type="number" min="0" max="50" value="${o.mcpDiscountArg}" style="width: 72px;" /></label>
                <label>Terms
                  <select id="mcp-terms-input" class="deal-select">
                    <option value="NET_30" ${o.mcpTermsArg==="NET_30"?"selected":""}>NET_30</option>
                    <option value="NET_60" ${o.mcpTermsArg==="NET_60"?"selected":""}>NET_60</option>
                    <option value="NET_90" ${o.mcpTermsArg==="NET_90"?"selected":""}>NET_90</option>
                  </select>
                </label>
              </div>`:""}

        <div class="toolbar-row">
          <button type="button" class="btn btn-primary" id="btn-run-mcp">Run MCP Tool on ${g(e.jiraIssueKey)}</button>
        </div>

        ${o.mcpResult?`
          <div style="margin-top: 12px;">
            <div class="alert-banner ${o.mcpResult.ok?"alert-ok":"alert-err"}">${g(o.mcpResult.summary)}</div>
            <ol class="trace-list">
              ${o.mcpResult.reasoningTrace.map(s=>`<li>${g(s)}</li>`).join("")}
            </ol>
            <div style="font-size: 12px; color: var(--ink-muted);">
              <strong>Jira:</strong> <span class="mono">${g(o.mcpResult.citations.jiraKeys.join(", "))}</span> \xB7
              <strong>Confluence:</strong> <span class="mono">${g(o.mcpResult.citations.confluenceIds.join(", "))}</span>
            </div>
          </div>`:'<p class="card-subtitle" style="margin-top: 12px;">Execute any of the 4 registered Forge/MCP actions to inspect live reasoning traces.</p>'}
      </section>

      <section class="card" aria-label="FIPS 180-4 SHA-256 Executive Signoff Ledger">
        <div class="card-header">
          <div>
            <h3 class="card-title">${P("shield")}<span>SHA-256 Executive Signoff Ledger</span></h3>
            <p class="card-subtitle">Hash-chained audit ledger with tamper verification &amp; memo export</p>
          </div>
          <span class="badge ${i.valid?"badge-approved":"badge-escalate"}">${i.valid?"Chain Valid":"Tamper Detected"}</span>
        </div>

        <div class="alert-banner ${i.valid?"alert-ok":"alert-err"}">
          <strong>${i.valid?"FIPS 180-4 Verified:":"Tamper Alert:"}</strong> ${g(i.reason)}
        </div>

        <div class="toolbar-row" style="margin-bottom: 12px;">
          <button type="button" class="btn" id="btn-export-md">${P("doc")}<span>Export Markdown Memo</span></button>
          <button type="button" class="btn" id="btn-export-adf">${P("doc")}<span>Export Jira ADF JSON</span></button>
          ${o.tamperDrillActive?'<button type="button" class="btn btn-primary" id="btn-restore-ledger">Restore Clean Ledger</button>':'<button type="button" class="btn btn-danger" id="btn-tamper-drill">Run Tamper Drill</button>'}
        </div>

        ${o.exportedMemoFormat?`<pre class="code-block" id="memo-export-preview">${g(o.exportedMemoText)}</pre>`:""}

        <div class="table-wrap" style="margin-top: 12px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Signer</th>
                <th>Verdict</th>
                <th class="num">Net TCV</th>
                <th>SHA-256 Digest</th>
              </tr>
            </thead>
            <tbody>
              ${a.map(s=>`
                <tr>
                  <td class="tabular">${s.seq}</td>
                  <td>${g(s.signerName)}<br /><span style="font-size: 11px; color: var(--ink-muted);">${g(s.signerRole)}</span></td>
                  <td><span class="${ae(s.verdict)}">${H(s.verdict)}</span></td>
                  <td class="num">${O(s.netTcvUsd)}</td>
                  <td class="mono">${g(s.entryHash.slice(0,14))}\u2026</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>

        <hr style="border: 0; border-top: 1px solid var(--border); margin: 16px 0;" />

        <div class="control-group">
          <label class="control-label-row" for="signoff-signer-select">Record Executive Signoff</label>
          <select id="signoff-signer-select" class="deal-select input-field-full">
            ${e.candidateApprovers.map(s=>`<option value="${g(s.accountId)}" ${o.signoffSignerId===s.accountId?"selected":""}>${g(s.displayName)} \u2014 ${g(s.role)}</option>`).join("")}
            <option value="${g(e.accountExecutive.accountId)}" ${o.signoffSignerId===e.accountExecutive.accountId?"selected":""}>${g(e.accountExecutive.displayName)} \u2014 AE (Tests Self-Approval Block)</option>
          </select>
        </div>

        <div class="toolbar-row" style="margin-bottom: 10px;">
          <select id="signoff-verdict-select" class="deal-select" aria-label="Signoff Verdict">
            <option value="DEAL_APPROVED" ${o.signoffVerdict==="DEAL_APPROVED"?"selected":""}>DEAL_APPROVED</option>
            <option value="DESK_REVIEW" ${o.signoffVerdict==="DESK_REVIEW"?"selected":""}>DESK_REVIEW</option>
            <option value="EXEC_ESCALATE" ${o.signoffVerdict==="EXEC_ESCALATE"?"selected":""}>EXEC_ESCALATE</option>
          </select>

          <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px;">
            <input type="checkbox" id="chk-post-jira" ${o.signoffPostJira?"checked":""} />
            <span>Post Jira ADF Comment</span>
          </label>
        </div>

        <div class="control-group">
          <textarea id="signoff-rationale" class="textarea-field" aria-label="Signoff Rationale">${g(o.signoffRationale)}</textarea>
        </div>

        <button type="button" class="btn btn-primary" id="btn-submit-signoff">${P("check")}<span>Append SHA-256 Signoff</span></button>

        ${o.signoffFeedback?`<div class="alert-banner ${o.signoffFeedback.ok?"alert-ok":"alert-err"}" style="margin-top: 12px; margin-bottom: 0;">${g(o.signoffFeedback.text)}</div>`:""}
      </section>
    </div>
  </div>`}function I(){let e=document.getElementById("app");if(!e||!o.workspace)return;let n=je(),{activeEval:t}=ne(n),r="";o.activeTab==="gates"?r=ze(n):o.activeTab==="quorum"?r=Je(n):r=Xe(n),e.innerHTML=`
    <main class="app-shell">
      ${He(n,t)}
      ${Qe()}
      ${We(n,t)}
      ${r}
    </main>
  `,Ye(n)}function Ye(e){document.getElementById("deal-selector")?.addEventListener("change",t=>{let r=t.target.value,a=o.workspace.deals.find(i=>i.dealId===r);a&&(ye(a),I())}),document.querySelectorAll("[data-tab]").forEach(t=>{t.addEventListener("click",()=>{o.activeTab=t.dataset.tab,I()})}),document.getElementById("btn-reset-sim")?.addEventListener("click",()=>{o.simInput=ke(e),I()});let n=t=>{o.simInput.discountPct=Math.min(50,Math.max(0,Number(t.toFixed(2)))),I()};document.getElementById("sim-discount-range")?.addEventListener("input",t=>{n(Number(t.target.value))}),document.getElementById("sim-discount-num")?.addEventListener("change",t=>{n(Number(t.target.value))}),document.querySelectorAll("[data-disc-step]").forEach(t=>{t.addEventListener("click",()=>{let r=Number(t.dataset.discStep??"0"),a=o.simInput.discountPct??e.discountPct;n(a+r)})}),document.querySelectorAll("[data-term]").forEach(t=>{t.addEventListener("click",()=>{o.simInput.contractTermMonths=Number(t.dataset.term),I()})}),document.querySelectorAll("[data-payment]").forEach(t=>{t.addEventListener("click",()=>{o.simInput.paymentTerms=t.dataset.payment,I()})}),document.getElementById("sim-upfront-range")?.addEventListener("input",t=>{o.simInput.upfrontPrepaymentPct=Number(t.target.value),I()}),document.getElementById("chk-cap-liability")?.addEventListener("change",t=>{o.simInput.capLiabilityAt2xArr=t.target.checked,I()}),document.getElementById("chk-attach-dpa")?.addEventListener("change",t=>{o.simInput.attachSignedDpa=t.target.checked,I()}),document.getElementById("chk-finance-ctrl")?.addEventListener("change",t=>{o.simInput.assignFinanceController=t.target.checked,I()}),document.getElementById("chk-sales-vp")?.addEventListener("change",t=>{o.simInput.assignIndependentSalesVp=t.target.checked,I()}),document.querySelectorAll("[data-stage-btn]").forEach(t=>{t.addEventListener("click",()=>{o.selectedStageId=t.dataset.stageBtn,I()})}),document.querySelectorAll("[data-pipeline-filter]").forEach(t=>{t.addEventListener("click",()=>{o.pipelineFilter=t.dataset.pipelineFilter,I()})}),document.querySelectorAll("[data-select-deal]").forEach(t=>{t.addEventListener("click",()=>{let r=o.workspace.deals.find(a=>a.dealId===t.dataset.selectDeal);r&&(ye(r),o.activeTab="gates",I())})}),document.getElementById("mcp-tool-select")?.addEventListener("change",t=>{o.mcpTool=t.target.value,I()}),document.getElementById("mcp-disc-input")?.addEventListener("change",t=>{o.mcpDiscountArg=Number(t.target.value)}),document.getElementById("mcp-terms-input")?.addEventListener("change",t=>{o.mcpTermsArg=t.target.value}),document.getElementById("btn-run-mcp")?.addEventListener("click",async()=>{let t={dealOrIssueKey:e.dealId};if(o.mcpTool==="simulate-quote-margin")t.discountPct=o.mcpDiscountArg,t.paymentTerms=o.mcpTermsArg,t.upfrontPrepaymentPct=50,t.capLiabilityAt2xArr=!0;else if(o.mcpTool==="audit-quarter-pipeline")t.projectOrQuarterKey=e.quarter;else if(o.mcpTool==="record-exec-signoff"){let a=e.candidateApprovers.find(i=>i.accountId===o.signoffSignerId)??e.candidateApprovers[0];t.verdict=o.signoffVerdict,t.signerId=a.accountId,t.signerName=a.displayName,t.signerRole=a.role,t.rationale=o.signoffRationale}let r=await xe(o.mcpTool,t);o.mcpResult=r,o.mcpTool==="record-exec-signoff"&&r.ok&&(o.workspace=await ge(e.dealId)),I()}),document.getElementById("btn-export-md")?.addEventListener("click",async()=>{let t=await fe(e.dealId);o.exportedMemoFormat="markdown",o.exportedMemoText=t.markdown,I()}),document.getElementById("btn-export-adf")?.addEventListener("click",async()=>{let t=Te(),{activeEval:r,activeDealSnapshot:a}=ne(e),i=G(a,r),s=o.tamperDrillActive||Object.values(o.simInput).some(Boolean)?Y(a,r,i,t):(await fe(e.dealId)).adf;o.exportedMemoFormat="adf",o.exportedMemoText=JSON.stringify(s,null,2),I()}),document.getElementById("btn-tamper-drill")?.addEventListener("click",()=>{let t=o.workspace.ledgers[e.dealId]??[];o.tamperedLedger=Ee(t),o.tamperDrillActive=!0,I()}),document.getElementById("btn-restore-ledger")?.addEventListener("click",()=>{o.tamperDrillActive=!1,o.tamperedLedger=null,I()}),document.getElementById("signoff-signer-select")?.addEventListener("change",t=>{o.signoffSignerId=t.target.value}),document.getElementById("signoff-verdict-select")?.addEventListener("change",t=>{o.signoffVerdict=t.target.value}),document.getElementById("chk-post-jira")?.addEventListener("change",t=>{o.signoffPostJira=t.target.checked}),document.getElementById("signoff-rationale")?.addEventListener("input",t=>{o.signoffRationale=t.target.value}),document.getElementById("btn-submit-signoff")?.addEventListener("click",async()=>{let r=[...e.candidateApprovers,e.accountExecutive].find(i=>i.accountId===o.signoffSignerId)??e.candidateApprovers[0],a=await Ce({dealOrIssueKey:e.dealId,verdict:o.signoffVerdict,signerId:r.accountId,signerName:r.displayName,signerRole:r.role,rationale:o.signoffRationale,postJiraComment:o.signoffPostJira});a.ok?(o.workspace.ledgers[e.dealId]=a.ledger,o.workspace.ledgerVerifications[e.dealId]=a.verification,o.tamperDrillActive=!1,o.tamperedLedger=null,o.signoffFeedback={ok:!0,text:`Recorded SHA-256 signoff #${a.ledger.length} by ${r.displayName}.`}):o.signoffFeedback={ok:!1,text:a.error??"Signoff rejected."},I()})}async function Ze(){let e=await ge("DEAL-804");o.workspace=e;let n=e.deals.find(t=>t.dealId===e.activeDealId)??e.deals[0];ye(n),I()}Ze();
