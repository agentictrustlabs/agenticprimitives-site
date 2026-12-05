# Who can read this paper? AIMS inside the ISL workbench

Open the ISL workbench, choose **Studies**, open **Akgül Taner 2026**, then choose **Paper**. Imagine you are checking what the author measured after hydrogen annealing. The study gives you ISL’s interpretation. To judge it, you want to turn to the original page. You are asking for the source cited by this study, one page at a time. [Open the study](https://isl-workbench.faithnet.io/#/study/akgul-taner-2026) · [Open its Paper tab](https://isl-workbench.faithnet.io/#/study/akgul-taner-2026/paper)

**Who decides whether the page appears?** Your Home identifies your person agent. The ISL workspace decides whether that agent may read members’ papers. The publisher decides whether the service fetching this paper has permission to read it. ISL returns the page only when those decisions agree. This is how your authority shapes the answer all the way back to your screen, even though the publisher never receives your Home identity token.

The IETF’s **AI Identity Management System (AIMS)** draft asks how a running agent proves who it is, what it can do for someone else, and how an operator can later reconstruct its actions. A single page turn gives us a precise way to examine all three questions. It also lets us distinguish what the application implements from what we can demonstrate for a real member in production. [IETF AIMS draft, revision 01](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01)

**How this relates to Faithnet’s 15 of 17.** The Estate audit demonstrated 15 requirements at the Faithnet services it tested. For this particular Paper tab, 15 requirements apply and 11 have implementation or test evidence of varying strength. Four remain open for the tab. The two numbers measure different things. The [side-by-side assessment](#the-17-aims-checks-for-this-read) shows where we can reuse the Estate’s evidence and where this application makes a decision of its own.

## One study, two publications

Fatma Betül Akgül Taner studied how cleaning, surface treatment and hydrogen annealing affect electrically active defects where silicon meets its oxide. The **original paper** reports the experiment. The **ISL study report** describes ISL’s attempt to reproduce it. The Paper tab follows an explicit link from the second publication to the first. [Journal article and DOI](https://doi.org/10.1007/s11664-026-13147-8)

That link is part of the archived study report. It says that the report **reproduces** the work named `paper-akgul-taner-2026`, version **1**, and records a fingerprint for that version. The corresponding reading copy has **15 pages** and a **members-only** audience. Its manifest records the source as all rights reserved. A reader can share the study URL with a colleague. Each colleague’s workbench still has to establish their own access to the paper. [Paper tab](https://isl-workbench.faithnet.io/#/study/akgul-taner-2026/paper) · [Verification record](#what-we-verified)

## Which agent speaks for whom?

**You are the custodian.** You choose your account in Faithnet Home. Home issues a signed identity token naming your person agent for use by the workbench. This connects your action at the screen to an account ISL can recognize. Your ability to control that account and your membership in a particular scientific workspace answer different questions. ISL checks both identity and admission before it assigns a reader audience.

**The ISL workspace agent represents the research workspace.** Its published name is `isl-workbench.workspace`. It accepts a request such as “show me page one of the source for this study.” It determines who is asking, checks permission to use the reading operation, and passes the applicable audience and the paper selectors to its reading tool. A reader need not hold the workspace custodian’s signing key or have a steward’s authority to run experiments. [Live ISL workspace agent card](https://isl-a2a.faithnet.io/.well-known/agent-card.json)

**ISL Publishing controls access to the edition.** The workspace’s reading service has its own identity at the publisher, `service:isl-mcp`. The publisher checks whether that service’s current grant covers the work. The reading tool separately enforces the audience ISL assigned to the person. A service can hold permission to fetch members’ publications for the workspace while a particular caller is entitled to receive fewer of them. [ISL Publishing agent card](https://isl-publishing-web.richardpedersen3.workers.dev/.well-known/agent-card.json)

![The custodian connects through Home. The ISL workspace establishes the person’s reader audience. The publisher checks the service’s own grant. Both decisions govern the return of the cited paper.](/writing/aims/paper-read/agent-authority.svg)

[Open the full-resolution agent and authority diagram](/writing/aims/paper-read/agent-authority.png)

This is why we give the agent an identity that survives a Worker deployment. The workspace account retains its members and its relationship to the custodian. The publishing authority retains its releases and its grants. A workload is the running software entrusted to perform one of those jobs. A replacement workload needs authority to act in that role. The name of a Cloudflare Worker tells you where code ran. The grant and the receiving service’s decision tell you what it was allowed to do there. [The Agentic Primitives agent and workload model](/writing/aims-line-by-line)

## What runs when you turn the page?

From the reader’s perspective, ISL asks Publishing for a paper on their behalf. On the wire, the Paper tab uses **ISL A2A → ISL MCP → the publishing gateway’s document API**. A2A (Agent2Agent) carries the browser’s request to the workspace agent. MCP (Model Context Protocol) lets that agent invoke a named reading tool. The final hop is an HTTP read over a Cloudflare service binding, a private connection from one Worker to another. The publishing Worker also offers its own A2A interface and can call record tools for other operations. Those interfaces explain what the publishing agent can do. The route below is the one selected by **Paper**. [Workbench health description](https://isl-workbench.faithnet.io/health) · [Cloudflare service bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)

![A page request travels from the browser to the ISL A2A Worker, into an ISL MCP reading tool, and over a service binding to the publishing Worker. D1 supplies the grant and page records. For an image, the service also reads R2 and verifies the bytes before returning an A2A file.](/writing/aims/paper-read/physical-flow.svg)

[Open the full-resolution workload and message diagram](/writing/aims/paper-read/physical-flow.png)

**1. Connect to the workbench.** The browser loads the application from `isl-workbench.faithnet.io`. The fragment beginning with `#/study/` tells the browser which view to open. When you connect, Home lets you choose an account. The browser verifies Home’s signed response. On each protected request the ISL A2A Worker verifies the token against Home’s public keys, checks its issuer and audience, and identifies the person. The deployed client uses `POST https://isl-a2a.faithnet.io/a2a` and the JSON-RPC method `message/send`. The agent card also advertises the standard JSON-RPC endpoint at `/api/a2a`. [Open the workbench](https://isl-workbench.faithnet.io/) · [Read the workspace agent card](https://isl-a2a.faithnet.io/.well-known/agent-card.json)

**2. Find the source this study cites.** The tab sends `isl.papers.list` with the study ID. ISL derives the reader’s audience on the server. The production configuration accommodates existing workspace members and members recognized through Home grants. ISL passes the resulting audience to the `wb_papers_list` tool over MCP. The tool reads the study report’s manifest, follows its `reproduces` relation and resolves the source edition. It can return a membership notice when the source is reserved for members.

**3. Request one page.** The browser sends `isl.paper.page` with the study ID, source slug and page number. Page one is a request for `akgul-taner-2026`, `paper-akgul-taner-2026`, page `1`. ISL calls `wb_paper_page` with those selectors and the audience it established. The tool checks that the report names that source and uses the version from the relation for this request. For page one it reads `/public/isl/paper-akgul-taner-2026/v/1/1` on the publishing Worker. Here `/public/` is the name of the publication-reading interface. The handler checks the credential on the request.

**4. Make the access decision.** The MCP Worker presents its own service credential over the publishing binding. The publisher looks up the service’s active grants in Cloudflare D1 and checks the work and its audience. A grant covering this particular paper or the publisher’s members collection can cover the request. A general grant for the publisher’s ordinary collection is insufficient for this edition. Before returning anything to the person, the MCP tool compares the work’s audience with the caller’s ISL audience. The publisher sees the service as its caller. These paper-tool arguments carry the selected resource and audience, and the publisher authenticates the service independently.

**5. Return the page and, when available, its image.** The publishing Worker reads the versioned page record. The MCP tool recomputes content commitments when it has the text, and the workspace sends the result back as an A2A task artifact. If the page names an available image, the browser makes a separate `isl.paper.image` request. Its tool, `wb_paper_image`, checks the page again, fetches the named asset through the publisher from private R2 storage, and hashes the bytes. Only a match to the page’s recorded SHA-256 produces a file artifact. The browser displays those bytes. If the gateway supplies proofs while withholding text and image, the reader can show the rights notice and the available proof instead.

**Does this person have permission to see this page?** The decision depends on ISL’s audience check and the publisher’s service grant. **Is this the image that belongs to this page?** ISL compares the bytes with the digest recorded in the edition. An accurate image delivered to the wrong reader would fail the first test. An unrelated image delivered to an entitled reader would fail the second.

The Agentic Primitives substrate also supports a workspace custodian granting a workload authority with a signed delegation. That capability matters when the receiver must independently verify which agent authorized a particular workload. The checked ISL MCP deployment has enforcement of that workspace delegation switched off. The evidence for this read therefore rests on Home identity, ISL admission, authenticated service calls and publisher entitlements. A transport credential establishes which service called. The authorization decision still depends on what that caller is permitted to read.

## What we verified

On **December 5, 2026**, the public workbench served the Paper client and offered sign-in to a fresh browser at the exact study URL. Its deployed JavaScript identified the ISL A2A endpoint and the list, page and image operations. The live workspace card advertised all three. We traced the handlers at ISL source revision `e93f2745` and checked the actual Cloudflare deployments. The active workspace Worker binds to ISL MCP, and ISL MCP binds to the publishing Worker. The publishing Worker has the D1 and R2 bindings shown in the diagram. [Workbench health](https://isl-workbench.faithnet.io/health) · [Live capability list](https://isl-a2a.faithnet.io/.well-known/agent-card.json)

A read-only check of the production publishing database found both editions active, with their release signatures recorded as verified. The report’s production manifest pins the same version and fingerprint as the archived paper. Its fingerprint begins `0x7b7de09d` and ends `882529ec`. We checked all **15 page-text files and 15 page images** against their individual SHA-256 values. All 30 matched. This establishes which paper and bytes the study references. The record below gives the full edition fingerprint, the deployment versions, the controls tested and the remaining production check. [Download the scoped evidence record](/writing/aims/paper-read/evidence.json)

Four local tests exercised the decisions independently. The MCP fixture listed the members’ paper for the members audience, withheld its page and image from an ordinary audience, and verified an image it was allowed to serve. The A2A fixture returned image bytes and their fingerprint. A publisher fixture limited a service to its granted work. In a separate publisher test, a member could read a members’ page and image, then lost access to both after revocation. These were controlled tests with disposable records. The end-to-end production evidence still needed is one privacy-preserving trace joining a real member’s request for this edition, ISL’s audience decision, the publisher’s service-grant decision and the returned page or image fingerprint. The public demo account is deliberately excluded from the members audience.

## The 17 AIMS checks for this read

The numbers below follow the Agentic Primitives crosswalk for draft 01. M1 through M16 track explicit requirements. M17 tracks the draft’s instruction to apply the security considerations of the protocols in use. Each row concerns **this paper read**. “Local test” means an executable check with fixtures. “Source” identifies a control in the implementation. “Open” identifies evidence or a control still needed. [AIMS identifiers and credentials](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01#section-6) · [How the draft treats compliance evidence](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01#section-13)

| Assessment | Evidence and remaining checks |
| --- | --- |
| Faithnet Estate | **15 of 17 demonstrated** at the audited service boundaries. The two unfinished demonstrations are M4 (explicit credential expiry) and M17 (protocol security). |
| ISL Paper tab | **11 of 15 applicable checks have supporting evidence.** Two have locally tested behavior (M9, M12), two have controls identified in source (M5, M10), and seven have partial evidence (M1, M3, M4, M6, M11, M14, M17). Four remain open for this read (M2, M13, M15, M16). M7 and M8 do not apply to this operation. |

**Where the Estate evidence carries over.** An auditor can reuse a demonstration for the part of a request handled by the same verified component under the same policy and configuration. For M13, Faithnet recorded its Vault refusing the next protected read after a grant was revoked. That establishes how the Vault behaves. The Paper tab also keeps previously read pages in browser memory. To close M13 here, we need to see what that browser reuses and what the ISL services authorize after membership changes. The Estate result stands either way. [Published Estate assessment](/writing/aims-line-by-line) · [Estate evidence by requirement](https://github.com/agentictrustlabs/ap-home/blob/414e4cd1b5374a72292f9ccd15a7b75d93427546/docs/aims/faithnet-closure-2026-12-05/statement.json)

**Where the deployment differs.** For M3, a Faithnet federation receiver verified a request signed by a key enrolled to its workload’s agent. On the Paper tab, the publisher checks the ISL tool service’s bearer credential and its current entitlement. Workspace delegation enforcement is switched off on the deployed ISL MCP Worker. A successful paper read would demonstrate the access decision. Evidence of a cryptographic binding between a workload key and an agent identifier must come from a receiver that enforces that binding. [Paper deployment and test evidence](/writing/aims/paper-read/evidence.json)

### Identity and authentication

| Check | What this read shows and what would close it |
| --- | --- |
| M1 · Unique agent identity (§6) | **Partial.** Home identifies the person agent, ISL has a named workspace and the publisher recognizes the service principal. Record the verified identities on their respective sides of one member read. |
| M2 · One WIMSE identifier per agent (§6) | **Open.** The card, account and publisher service name identify roles. Establish the single WIMSE identifier assigned to each participating agent and show how its workload and verifier resolve it. |
| M3 · Credential bound to the identifier (§7) | **Partial.** Home signs the person’s identity claim. The publishing gateway recognizes a service bearer. Demonstrate possession of a workload key cryptographically bound to the expected agent identifier at the receiving workload. |
| M4 · Explicit expiry (§7) | **Partial.** The Home session has expiry handling. Establish required expiration and receiver rejection after expiry for each agent credential used across the protected hops, including the service-reader credential. |
| M5 · Keep credentials outside the model (§8) | **Source.** Reading tools take a study, paper, page and audience. Transport code attaches credentials separately. Verify the credential boundary across runtime instrumentation, error handling and any model-visible material in the deployed read. |
| M6 · Assess relay and replay (§9.2.3) | **Partial.** Home checks the intended audience. Internal service calls use bindings and service credentials. Document where each proof is accepted and verify audience, validity period and request binding against the relay and replay risks for these reads. |

### Authorization and privacy

| Check | What this read shows and what would close it |
| --- | --- |
| M7 · Subject at a resource protected by an OAuth access token (§10.3) | **Not applicable.** This paper is protected by Home identity, ISL workspace admission and publisher entitlements. The access-token resource-server clause has no role in the read. |
| M8 · Bind an agent-solicited confirmation to a grant (§10.8) | **Not triggered.** The custodian selects a paper under existing authority. The reading agent never pauses mid-task to solicit approval that would confer additional permission. |
| M9 · Require server authority beyond a UI confirmation (§10.8) | **Source and local tests.** Selecting Paper expresses intent. The workspace evaluates admission and the publisher enforces its grant. A fixture withheld the members’ page despite a service with access. A member trace and an ineligible-reader trace would demonstrate both outcomes in deployment. |
| M10 · Limit delegated identity disclosure (§10.10) | **Source.** The three paper tools receive the caller-derived audience. The publisher receives a credential for ISL MCP. Verify the minimal fields visible in downstream requests and telemetry for a real page turn. |

### Monitoring, revocation and protocol security

| Check | What this read shows and what would close it |
| --- | --- |
| M11 · Reconstruct the action (§11) | **Partial.** A2A tasks identify requests, and the edition identifies the resource. Join a member’s task, MCP call, publisher decision and returned page under a trace an operator can retrieve. |
| M12 · Apply revoked or reduced rights promptly (§11) | **Source and local test.** The publisher queries current grants. A local revocation closed both page and image reads at the publisher. The legacy membership lookup can reuse a result for up to 60 seconds. Measure the time to refusal after each kind of withdrawal, for both a page and its image. |
| M13 · Stop using stale authorization (§11) | **Open end to end.** The workbench keeps successful reads in memory by study, paper and page. Verify new requests and browser reuse after sign-out, an account change, a downgrade or a revocation signal. Include previously viewed thumbnails. |
| M14 · Durable decisions and remediation (§11) | **Partial.** D1 retains grant and revocation records. Retrieve durable, correlated records for a page access decision and the later action that changed it. |
| M15 · Tamper evidence and retention (§11) | **Open for access logs.** The 30 archive checks establish the integrity of the paper files. Verify retention and tamper detection for the separate record of who was allowed or refused. |
| M16 · Required audit fields (§11) | **Open end to end.** Recover the authenticated agent, represented subject where applicable, resource, action and verdict, time and correlation ID, relevant risk state, and any remediation with its cause. Keep the identity-bearing evidence with its authorized auditor. |
| M17 · Security of the protocols in use (§14) | **Partial.** We identified the browser’s A2A binding, the MCP tool call and the authenticated publishing read. Review those specific protocol and credential profiles, including their implementation versions and trust boundaries, against their security guidance. |

[AIMS authorization and privacy](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01#section-10) · [Monitoring and remediation](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01#section-11) · [Protocol security](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01#section-14)

## What would demonstrate the whole page turn?

Start with a member opening **page one**. Keep the study ID, edition, page number and returned digest. Join the workspace task to the MCP call and publisher verdict. At the workspace, retain the reason that member could read. At the publisher, retain the service identity and the grant that covered the work. An authorized reviewer should be able to follow that single request across both decisions without copying the member’s credential into a log.

Then repeat the same read after withdrawing a test account’s membership, and separately after a change to the service’s grant. Check a fresh page, an image and a page the browser already holds. That gives a custodian an answer to three questions. **Which paper did I open? Whose authority allowed it? When that authority ends, which request is the first one the system refuses?** [Open the Akgül Taner Paper tab](https://isl-workbench.faithnet.io/#/study/akgul-taner-2026/paper)
