# AIMS, line by line: where a signed-authority substrate already complies, and what it still owes

> **An outside reviewer read our public code against the IETF's agent identity model and came back with a gap list. This is our answer.** We went through the draft requirement by requirement. Most of what it asks for is already enforced here, in several places by something stronger than the draft assumes. Five things are not, and three integrations cannot yet be shown. Every one of them is named at the end, with what closes it and how we will know it is closed.

In the last week of November an external reviewer inspected the public developer kit and the Home's source at a specific revision, and compared both with **AIMS**, the model in the IETF draft *AI Agent Authentication and Authorization*. The reviewer could not see the private substrate repository and said so, separating confirmed gaps from integrations the accessible code did not demonstrate. The review was careful and mostly right. It also corrected itself in our favour in several places, which we repeat below because they matter to a reader deciding what is real.

This essay does four things. It sets out what AIMS actually requires, as opposed to what it mentions. It compares our signed authorization for MCP with OAuth, capability by capability, because the two often meet the same requirement by different means. It puts three designs side by side: the conventional assembly the draft has in mind, the reviewer's recommendation for us, and what we would build. Then it lists the gaps without softening them.

One note on method. We re-read the code the reviewer cited, at the revision the reviewer cited, and we re-read the draft itself. Where we say "confirmed", we found the lines.

## What AIMS is, and what it is not

AIMS stands for the AI Identity Management System. It began as an individual draft, `draft-klrc-aiagent-auth`, by authors from Defakto Security, AWS, Zscaler, Ping Identity, OpenAI and Okta. Revision 03 is dated July 2026, and the document has since been adopted by the IETF's WIMSE working group as `draft-ietf-wimse-aims`. Its intended status is Informational.

Three facts about it shape everything that follows.

**It is a composition, not a product.** The draft assembles existing standards into layers: an identifier, credentials bound to it, provisioning, authentication, authorization, monitoring and remediation, policy, and compliance. Its repository is a specification project. There is nothing to install. The reviewer made the same point, and it is the right starting place: a deployment "complies" by showing that each layer's requirement is met, with whatever software it chooses.

**Its normative core is short.** Read for capitalized keywords, the draft contains about a dozen hard requirements. Most of the standards people associate with it are named as options. Token exchange is a MAY. Transaction Tokens are a MAY. Identity chaining across domains is a SHOULD. SPIFFE is one permitted form of the identifier. AuthZEN, A2A and AP2 appear only in the reference list. DPoP and Rich Authorization Requests do not appear in revision 03 at all. The reviewer recommended several of these, and we agree with most of the recommendations, but they are engineering advice in the spirit of the draft rather than requirements of it.

**It leaves the hard parts open on purpose.** The policy model and its format are declared out of scope. So is translating an agent's mission into authorization requirements. So are compliance criteria. That is where a substrate like ours has the most to say.

So the question "can we be AIMS compliant?" has a clear answer. **Yes.** Nothing the draft requires conflicts with how this substrate works. Some requirements we already exceed, some need a projection into the draft's formats, and a few need work we had already scheduled and have not finished.

## The premise: who is the root of authority

Before the line-by-line, the one structural difference, because every row below follows from it.

In the conventional reading of AIMS, authority originates at an **authorization server**. A workload proves which software it is, the server decides what it may do and mints a token, and resources trust the token because they trust the server. Revocation is the server changing its mind, propagated by short lifetimes, introspection, or signals.

Here, authority originates at the **principal**. A person, an organization or a service is a smart account at a stable address. Authority is a delegation that account signs: a typed statement carrying caveats, verifiable by anyone against the account's own signature check, revocable on chain by the account that issued it. A consequential act runs under a **mandate**, which is a delegation bound to the digest of one specific intent and usable once. The verifier does not ask an issuer whether the token is good. It checks the signature, the caveats, the revocation state and the intent digest itself, at every step.

Neither model is wrong. The first is what every SaaS API understands today. The second gives properties the first cannot: the grant is the person's own artifact, it survives a change of runtime or operator, and a compromised runtime that skips its own checks still has nothing to sign with, because the caveat enforcers run in the same transaction as the act.

AIMS, read carefully, accommodates both. It requires that authorization be verifiable, bounded, revocable and recorded. It recommends OAuth as the way to get there. Our position is the one in our architecture decisions since June: **OAuth is the envelope at the boundary; the signed delegation is the authority.** A token that crosses our edge carries a reference to a grant, never the grant's power. That rule does not need to bend for AIMS. It needs a set of adapters, which we call projections, that speak the draft's formats outward while the substrate keeps deciding.

## Line by line: the draft's requirements against what runs today

Status words in this table: **met** means enforced in running code; **exceeded** means met by something stricter than the draft asks; **met in substance** means the property holds but not in the draft's named format; **partial** and **open** mean what they say and are expanded at the end.

| Draft section | The requirement | What exists here | Status |
| --- | --- | --- | --- |
| §6 | Agents MUST be uniquely identified | Every agent is one smart account address; names, cards and registry entries are facets that point at it | **exceeded**: the identifier also signs |
| §6 | Exactly one WIMSE identifier, which MAY be a SPIFFE ID | The canonical address exists; no WIMSE-form identifier is assigned | **open**: a projection, described below |
| §7 | Credentials MUST bind cryptographically to the identifier | A client key binding: a typed statement signed by the account and checked through its own signature validation, naming one key by thumbprint | **met in substance**: bound from the anchor, not yet in WIT or WIC format |
| §7 | Credentials MUST carry an explicit expiry | The binding carries not-before and not-after; a custody rotation invalidates every binding under the old epoch | **met** for presented keys; **open** for one stored connector credential, below |
| §7 | Credentials SHOULD be short-lived | Mandates are single-use; sessions are time-boxed; standing wires default to thirty days | **partial**: no stated lifetime policy per credential class |
| §8 | The LLM MUST NOT have access to the agent's credentials or to tool and service credentials | The planner proposes and never holds a key. Signing keys sit behind a custody service that signs only when the request carries evidence matching a live delegation. Connector tokens are envelope-encrypted, read only inside the invoker, and returned to no one | **exceeded** |
| §9 | Authenticate at the transport or the application layer | Application-layer request signatures per RFC 9421 are verified at the edge; mutual TLS is built as an additive profile | **met** at the application layer; mTLS not deployed |
| §9.2.3 | MUST consider relay and replay | Single-use challenges, request digests bound into signatures, intent-derived nonces consumed on chain | **met** |
| §10.4.1 | Users SHOULD authenticate with phishing-resistant mechanisms such as a passkey | Passkeys are the default credential | **met** |
| §10.7 | Local UI confirmation alone MUST NOT count as authorization; confirmation MUST bind to a verifiable grant | For anything risky, the confirmation *is* the mandate signature. A chat "yes" authorizes nothing | **exceeded** |
| §10.6 | Cross-domain access SHOULD use OAuth identity chaining | Our own federation admission and evidence model; no mapping to chaining | **open** |
| §10.9 | Minimize personal data in tokens; do not expose delegated identity to unrelated services | Opaque tokens at the Home's OAuth server; a pairwise account at every external door; predicates proved in zero knowledge | **exceeded** |
| §11 | Monitoring sufficient to reconstruct agent behaviour | Step receipts, a provenance bundle per run, trace context across agents | **partial**: conversational runs are not fully covered |
| §11 | Revoked or downgraded authority MUST be enforced without undue delay | On-chain revocation read at every step; resume after a pause re-verifies | **partial**: propagation is unmeasured |
| §11 | Cached decisions and tokens no longer valid MUST NOT continue to be used | Caches are positive-only and bounded | **open**: a composition defect and no invalidation path, below |
| §11 | Durable, tamper-evident audit logs | Receipt digests anchored in a registry on both estate chains | **partial**: the anchor is live; coverage of every protected operation is not shown |
| §11 | Seven minimum audit fields | Six are carried today | **partial**: posture or risk state is missing |
| §12 | Policy in any suitable format | Tool policy, caveats and enforcers; the ontology supplies the facts | **met** |
| §13 | Compliance SHOULD be assessed by auditing observed behaviour | An assurance profile that records, per requirement, whether it is described, implemented, enforced at the named boundary and independently verified | **met**, and the place we would contribute |

Count them and the picture is plain: the requirements about **who the agent is to the people it serves, what it may do, and how a human approves** are met or exceeded. The requirements about **which running software is acting, how fresh a cached answer is, and how completely the record covers every path** are where the work is.

## Where the substrate already goes further than the draft asks

A gap list read alone gives the wrong impression, so here is what the same review found present, plus what the draft's model does not reach.

**The reviewer's own corrections.** A generic AIMS checklist would have listed OAuth discovery and lifecycle as missing. They are not. The Home's MCP server publishes protected-resource metadata and authorization-server metadata, runs the authorization-code flow with PKCE, requires a resource indicator and rejects a token minted for another resource, rotates refresh tokens on use, and revokes both tokens of a grant together. The reviewer also found that our stewardship check does not accept a relationship record as authority. It verifies that the organization signed a delegation of exactly the expected shape to exactly that person, inside its time window, and that the delegation is not revoked on chain. And two cache defects from an earlier review were confirmed fixed: the runtime keys a cached verdict by the delegation's canonical digest together with its signature, and the vault's signature cache now expires.

**Confirmation that cannot be faked by the interface.** The draft's §10.7 worries, correctly, about an agent treating a click in its own UI as consent. Its remedy is to turn the confirmation into an authorization event at the server. Ours is to make the confirmation a signature by the person's own credential over the digest of the specific act. There is no state in which the interface believes she agreed and the verifier does not have her signature.

**Authority bound to one act.** OAuth scopes describe a class of access. Rich Authorization Requests narrow that to structured details. A mandate goes one step further: it binds to the digest of one intent and is consumed when used. A token replayed for a second booking has nothing to spend.

**Revocation the issuer of the token cannot forget.** In the conventional model, revocation depends on the authorization server and on every resource asking it or hearing from it. Here the principal revokes on chain and every gate reads that state before the step. A verifier run by an operator we have never met reaches the same answer from the same source.

**A key service that enforces the delegation a second time.** The draft says to keep credentials away from the model. Our custody service goes further than storage. Its signing key for a credential presentation produces a signature only when the request carries evidence naming the digest, the venue and the predicate that a live delegation covers, and the root of that service is released only to an attested confidential machine. A runtime holding the service's own credential still cannot obtain a signature no delegation covers.

**Privacy at the door.** A nameless visitor presents as a pairwise account, different at every door, and can prove "over 18, and a member of your organization" without revealing which member. The draft's privacy section asks for minimization. This is the limit of minimization.

**Receipts the person keeps.** The draft requires audit logs. Ours are that and something more: the receipt of an act lives in the principal's own vault, cites the mandate it ran under, and has its digest anchored where neither the operator nor the principal can quietly alter it.

## MCP authorization two ways: OAuth, and the signed path

The draft recommends OAuth 2.0 for authorization, and the Model Context Protocol's own authorization specification is built on it. We run both an OAuth path and a signed path at the same door, and the comparison is worth making carefully, because on most capabilities the two reach the same outcome by different means. Where that is true, the signed path is a legitimate way to meet the draft's requirement and should be assessed as one.

### The two paths at our door

**The OAuth path** is for clients that speak standard MCP, such as a desktop assistant connecting to a person's Home. The client discovers the protected-resource metadata, registers, sends the person through an authorization-code flow with PKCE, and receives an opaque access token bound to that one resource. To the client this is ordinary OAuth. Behind the door it is not: the token is a handle. It carries the principal's address and a reference to a grant, and at consent the person signed a delegation that says what this client may ask on her behalf. Every request re-runs the substrate's checks against that delegation. The token's scope string is never read as the permission.

**The signed path** is for agents built on the substrate. The server publishes an authority profile at a well-known address, naming the chain, the delegation contract, the signature validator and the proof schemes it accepts. The calling agent attaches an invocation proof to the MCP request: the delegation chain from the principal to itself, and a signature over this request. The server verifies the chain, the caveats, the revocation state and the signature. There is no authorization server in the flow, no client registration, and no token to steal.

### Capability by capability

| What authorization has to do | How OAuth does it | How the signed path does it | Equivalent? |
| --- | --- | --- | --- |
| **Tell the client how to get access** | Protected-resource and authorization-server metadata | The same metadata on the OAuth path; a published authority profile on the signed path | Yes |
| **Identify the caller** | A client identifier registered with, or resolved by, the authorization server | The caller's account address, which checks its own signatures | Yes, and with no registrar |
| **Record the person's consent** | A consent screen; the server stores that she agreed | She signs the grant. The consent is an artifact anyone can verify | Yes, and stronger: the record is not the server's word |
| **Limit what may be done** | Scopes; structured authorization details where a server supports them | Caveats on the delegation: targets, methods, values, time, payload classes, an exact call digest | Yes, and finer by default |
| **Bind access to one resource** | Resource indicators and the token's audience | The delegation names its targets; the proof is over this request to this server | Yes |
| **Stop a stolen credential being used** | Bearer by default. Sender-constraining through DPoP or mutual TLS is optional and unevenly deployed | Every request is signed by the delegate's key. There is nothing bearer to steal | Yes, and by construction |
| **Expire access** | Token lifetime; refresh tokens for continuity | A time caveat on the delegation; a mandate is spent on use | Yes |
| **Revoke** | The client or user tells the authorization server. A resource finds out at introspection or when the token expires | The principal revokes on chain. Every verifier reads the same state at its next check | Yes, and it reaches verifiers the issuer never knew about |
| **Pass authority to a second party** | Token exchange: go back to the authorization server, which mints a new token and records the actor | The delegate signs a narrower delegation to the next party, offline. The verifier checks that each link is contained in its parent | Yes, and each link is signed by the party that gave it |
| **Cross an organizational boundary** | The two authorization servers must already trust each other; identity chaining formalizes the hand-off | The verifier needs the chain's state and the signature check. No prior relationship between operators | Yes, where the counterparty runs a verifier |
| **Approve a risky act** | Step-up authentication, or an out-of-band confirmation at the server | The person signs a mandate over the digest of that act | Yes, and bound to the act itself |
| **Prove afterwards what was authorized** | The authorization server's logs and the resource's logs | The grant, the proof and the receipt, each verifiable without asking the operator | Yes, and portable |
| **Keep personal data out of the credential** | Opaque tokens with introspection | Opaque handles on the OAuth path; a pairwise account or a zero-knowledge predicate on the signed path | Yes |

Thirteen rows, thirteen capabilities met. The draft's requirements in this area are about outcomes: authorization must be bounded, verifiable, revocable, bound to a grant and recorded. The signed path meets each of them, and an assessor who looks only for an access token will miss that it does.

### What OAuth cannot express

None of what follows is a criticism of the people who built OAuth. It was designed for a person authorizing an application at a service she already has an account with, and it does that well. Agents stretch it in five places.

**The token says what the server decided, and cannot say who authorized it.** A resource holding an access token knows the authorization server vouches for this access. It cannot check that a particular person approved a particular thing. With agents acting unattended, "who approved this, and what exactly did they approve" is the question an auditor asks first.

**Delegation is re-issued, never attenuated.** An agent that wants to hand a sub-task to another agent with narrower authority has to return to the authorization server for a new token. It cannot narrow what it holds. The resulting chain of actors is the server's assertion about what happened. Under a signed delegation, each party narrows and signs its own link, and the chain is evidence from every party in it.

**Scopes describe classes of access.** A scope that permits booking permits any booking. Structured authorization details improve this where they are implemented. A mandate bound to the digest of one intent, usable once, has no equivalent in the base protocol.

**Revocation travels through the issuer.** A resource learns of it by asking, by being told, or by waiting. This is why the draft has a whole section on signals and stale caches. It is also why short lifetimes are recommended: expiry stands in for revocation the resource might never hear about.

**The authorization server is a trust root the person does not hold.** Her consent lives in its database. If she moves to another provider, her grants do not come with her. If the server is compromised, it can mint access she never approved, and nothing in the token would show it.

### What the signed path costs

A fair comparison lists the other side.

**The counterparty has to verify.** Every service on the internet accepts an OAuth token today. Almost none accept a signed delegation. Outside the substrate, the signed path does not exist yet, and that is the whole reason for the broker described below.

**Verification reads the chain.** A revocation check is a network read where OAuth's local token validation is none. That is the origin of the caches in our freshness gap. The property is stronger and the engineering is harder.

**Keys have to be custodied.** Removing bearer tokens means every delegate holds a signing key, and that key needs a custody service, rotation and recovery. We have built those. A team adopting the pattern has to run them.

**It is younger.** OAuth has fifteen years of deployment, analysis and tooling. The signed path has our tests, our audits and our live gates, and has not yet had an external firm review the current contracts.

### So we offer both, and say which one decides

Our position is not that OAuth should be replaced. It is that OAuth should be the **interoperability surface** and the signed grant should be the **authority**, and that a deployment should be able to show an assessor exactly where one becomes the other.

- **Inbound**, a standard client gets a standard OAuth experience. The token is a handle to a signed grant, and the grant is what is enforced.
- **Between agents on the substrate**, the signed path runs with no authorization server at all.
- **Outbound to a service that only speaks OAuth**, the broker holds the provider's token and enforces the mandate on every call, and the receipt records that the provider's credential was broader than what the person signed.
- **For a counterparty that wants an OAuth-shaped decision from us**, we can project one: a token whose authorization details are derived from the mandate and cite its digest, so that the standard artifact and the signed one can be compared.

The rule that keeps this honest is the same one throughout. A projection can make our authority legible to someone else's system. It can never widen it, and nothing inside the substrate ever accepts a token's claims in place of the grant.

## Three ways to build AIMS

The table below compares the conventional assembly, the reviewer's recommendation for us, and what we would do. The first column is what the draft's authors most plausibly have in mind and what a team starting from a cloud stack would deploy. The reviewer pointed at working references for most of it: SPIRE for issuance, the SPIRE, Envoy and OPA tutorial for the separation of identity, decision and enforcement, and the OpenID AuthZEN reference backend.

| Responsibility | The conventional assembly | The reviewer's recommendation for us | What we would build |
| --- | --- | --- | --- |
| **Agent identifier** | A SPIFFE ID or WIMSE URI issued by the platform's trust domain | Keep the canonical identity; define its verified relationship to a workload identity | One WIMSE-form identifier per agent, **derived from** the canonical address inside the estate's trust domain. The address stays the identity; the URI is its projection for peers that need one |
| **Workload credential** | Short-lived X.509 or JWT identity documents from SPIRE after node and workload attestation | Demonstrate issuance, renewal, retirement and posture checks; SPIRE where it fits, an explicit profile for Workers | A signed workload binding from the agent's account to a runtime, plus a short-lived credential in WIT form minted by the custody service, which already runs in an attested machine and already refuses to sign without evidence |
| **Proof of possession** | Mutual TLS in a mesh, or WIMSE proof tokens | An application-level profile, since serverless hides transport identity | RFC 9421 request signatures, which the edge verifies today, with the key directory published in the form Cloudflare's signed-agent program reads |
| **Authorization** | An authorization server issuing scoped tokens; token exchange for each downstream hop | A broker that validates our authority, preserves its restrictions and obtains only the downstream access that can be exercised | The mandate decides. A private broker turns a verified mandate into the narrowest provider credential available, and enforces the mandate itself on every call where the provider's token is broader |
| **Human approval** | CIBA or a consent screen at the authorization server | (already present) | The mandate signature. Where a counterparty needs an OAuth event, the Home's server emits one that cites the signature |
| **Policy decision** | OPA or Cedar behind an Envoy external-authorization filter | Expose the existing authority logic through an AuthZEN adapter; do not create a second decision system | Exactly that: an adapter that receives an AuthZEN request, runs the same step verification the harness runs, and answers with the evidence. Its permit is evidence for the caller and is never a credential here |
| **Enforcement** | A sidecar or gateway in front of every service | Close alternative paths; one consequential operation first | Credential isolation: the runtime has no binding to any provider secret, so the only route to an effect is through the executor that checks the mandate |
| **Security signals** | An SSF transmitter and receivers exchanging CAEP events | A normalized handler that invalidates grants, sessions, caches, queued work and derived credentials | The chain is the signal for our own verifiers. Add a receiver for outside signals and one consistent epoch register that every cache must agree with |
| **Audit** | Logs shipped to a SIEM the operator owns | Verify end-to-end coverage through the existing audit paths | Receipts and provenance, anchored. Add the missing field, the missing coverage, and a coverage gate |
| **Outcome of external calls** | Usually retries with an idempotency key, where the provider supports one | Add an "attempted, outcome unknown" state and reconcile before retrying | An outbox written before the call, an uncertain state the person can see, and a reconcile step per connector |

Two honest observations about this comparison.

**Where the conventional assembly is ahead.** It answers a question we have left thin: *which running software is this?* SPIRE's node and workload attestation, automatic rotation and retirement are mature, and they are the one part of the reviewer's list where we have a type and a port and no implementation. The conventional stack is also understood by every counterparty today. A SaaS API accepts an OAuth token. It does not yet accept a signed delegation. And shared signals between identity providers are in production at large vendors, while our propagation to parties outside the substrate is unbuilt.

**Where it stops.** In the conventional assembly the authorization server is a trust root that the person cannot inspect, carry or outlive. The token says what the server decided, and cannot say who authorized the act or for what purpose. Audit is the operator's log. Policy lives in a sidecar that a second execution path can route around. None of that is a flaw in AIMS. It is what the draft's named mechanisms give by default, and it is why we would add them at the boundary and keep the signed grant at the centre.

**Where we agree with the reviewer, and the two places we would go further.** We agree with the ordering, with the instruction not to build a second identity model or a second policy system, and with keeping the workload credential ("this is runtime X") separate from the mandate ("runtime X may do this for principal Y"). That separation is already a rule here: a certificate or workload identifier is transport evidence and never establishes whose agent is acting. We would go further in two places. First, the reviewer treats the freshness defect as a cache bug to fix. We think it shows a missing object: a single authoritative record of *when authority was last observed and under which custody epoch*, which every cache derives from and none can outlive. Second, the reviewer lists workload identity as an integration to demonstrate. For a deployment on Workers, we think the honest claim is narrower than "SPIRE-equivalent" and should be written down as such, which the next section does.

## What we would build, using what Cloudflare provides

The estates run on Cloudflare Workers and Durable Objects, with the key service in an attested confidential machine elsewhere. The reviewer suggested a Workers pattern. We checked each platform capability against Cloudflare's current documentation before relying on it, and several of the checks changed the design. What follows separates what the platform guarantees from what we must supply.

### Workload identity: an honest profile for Workers

**What the platform gives.** A service binding between two Workers can carry `props`: a value the binding's configuration sets and the callee reads. Cloudflare's documentation states that only someone able to deploy the Worker can set it, so the callee can trust it without a signature. A version metadata binding gives a Worker its own version identifier and tag. Per-Worker secrets are readable only by that Worker's code.

**What it does not give.** We found no platform-issued identity token for a Worker, nothing that proves to an *external* party that a request came from a particular script at a particular version, and no confidential-computing or attestation offering on the Workers platform. The documentation also says plainly that a Cloudflare Access context is not carried across a service binding. So a Worker's identity toward the outside world is whatever key it can use, and the version it reports is self-asserted.

**The design.**

1. **Inside one estate**, replace the shared-secret message authentication that the runtime uses toward the vault with service bindings to named entrypoints, each carrying `props` that identify the calling Worker and its permitted roles. That removes a static shared secret, which the draft calls an anti-pattern, and replaces it with something the caller cannot forge. The request still carries a signed context naming the principal, the acting agent, the task, the mandate and the proposed operation, because the binding says *which Worker* is calling and never *for whom*.
2. **Toward the outside**, issue the workload credential from the custody service, which is the one component with a real attestation story. The agent's account signs a workload binding: this runtime, in this environment, may present as this agent, from this time to that time, under this custody epoch. The custody service then mints a short-lived credential in WIT form, minutes not days, only on a request that carries the binding and the deployment's version metadata. Rotation is re-issuance. Retirement is revoking the binding, or any custody rotation, which already invalidates every key bound under the old epoch.
3. **Say what the claim is.** The attested party is the key service. The Worker is authorized by deployment configuration and holds no long-lived key of its own. That is a weaker statement than SPIRE's workload attestation on a node, and the workload binding should carry an assurance level that says so. For a runtime that needs the stronger claim, run it in a container, where an attested issuer such as SPIRE fits and where the egress controls below also apply.
4. **Use the platform's mutual TLS where a counterparty requires it.** Workers can present a client certificate on outbound calls through an mTLS certificate binding, and inbound client-certificate details arrive on the request. This stays additive. It is evidence about the connection and establishes nothing about the agent.

### Proof of possession: sign requests in the form the network already reads

Cloudflare's signed-agent program, Web Bot Auth, is RFC 9421 with a small profile: an Ed25519 key published as a JWKS at `/.well-known/http-message-signatures-directory`, a `Signature-Agent` header naming that directory, a thumbprint key identifier, the `web-bot-auth` tag and a short expiry. We already verify RFC 9421 signatures at the edge, and our client key binding already admits Ed25519 keys identified by thumbprint.

So the work is small and the return is large. Publish the directory for each service agent that knocks at outside doors, with each key covered by a client key binding the account signed. Sign outbound requests in that profile. Register the directory with Cloudflare. An agent of ours then arrives at any site behind Cloudflare as a recognized, signed agent rather than as anonymous automation, and any verifier can walk from the request signature to the key directory to the account that vouched for the key. Because Cloudflare does not validate the nonce, the short expiry is the replay bound, and our own doors keep their single-use challenge.

This also settles the reviewer's point about keeping two proofs distinct. The request signature authenticates the workload. If a provider supports DPoP, that binds an OAuth token to a key. They are different mechanisms and we would not merge them.

### The decision point and the broker: private Workers, reachable only by binding

**The decision point.** Wrap the existing step verification as a Worker with no public route, reachable only through service bindings. Give it an AuthZEN-shaped interface: subject, action, resource and context in, a decision with its evidence out. The evidence names the delegation digest, the block the revocation state was read at, and the custody epoch. Where an enterprise fronts an application with Cloudflare Access, Access can call a Worker as an external evaluation rule and receives a signed answer, which gives that enterprise our decision without us adopting its policy engine. Inside the substrate the rule does not change: a permit is evidence and never a bearer capability.

**The broker and the executor.** This is where the reviewer's highest-priority gap closes. Provider credentials move behind one private Worker. The runtime that plans and orchestrates has no binding to any provider secret, so it has no alternative route. For each call the broker verifies the caller's `props` and the signed context, runs the decision, obtains or applies the provider credential, executes through the adapter and records the outcome.

One caveat we would rather state than have discovered. **A plain Worker cannot be prevented from calling arbitrary hosts.** We looked for an egress allowlist and found none for ordinary Workers. The controls that exist are outbound Workers for scripts in a dispatch namespace, and container egress that can be switched off entirely with every outbound request intercepted and credentials injected by a Worker. So for Workers, "no bypass" means *no credential to bypass with*, enforced by which bindings a script has and checked in CI. For containerized runtimes, including the coding agents that join a workspace, it can mean a true allowlist, and that is where we would use one.

For provider credentials themselves: use the narrowest, shortest-lived, key-bound token a provider offers, through token exchange where it is supported. Where a provider offers only a broad bearer token, the broker's enforcement is the control, and the record should say that the provider credential was broader than the mandate.

### Freshness: one register that no cache can outlive

This is the first of the reviewer's two concrete code findings, and we confirmed it at the reviewed revision.

Three caches are in play. The runtime caches a positive delegation verdict for sixty seconds on ordinary reads, with a bypass for sensitive ones. The vault caches "not revoked" and "session accepted" for fifteen seconds. The vault also caches the pure signature-validity verdict durably for fifteen minutes, with a five-minute copy in memory. The defect is in how the last two compose: a hit on the durable row starts a fresh five-minute period in memory without carrying the original verification time forward. A verdict read at fourteen minutes fifty-nine seconds is trusted until almost twenty minutes after it was actually checked. The comment beside the constant says the memory copy never outlives the durable one, and on that path it does.

Two qualifications, both in the code. What is cached for those minutes is only "this signature is valid for this signer", and revocation is checked separately on the fifteen-second path. And the exposure is a signer who has been *removed from custody* in the window, not a revoked delegation. It is still a defect against the draft's rule that invalid cached authority must not continue, and we found something the reviewer did not state: **nothing invalidates these entries when custody changes.** The time limits are the only bound.

The fix is a rule and an object.

- **The rule.** Every cached verdict carries the time of the authoritative observation, an absolute expiry and the custody epoch it was observed under. A derived entry is capped at its source's expiry. An entry whose epoch is behind the current one is dead regardless of time. Each operation class has a stated maximum age, shortest for acts and regulated reads.
- **The object.** A Durable Object per principal holds the current custody epoch and a revocation generation. Durable Object storage is transactional and strongly consistent, which is the property this needs. Workers KV is the wrong tool for it: its documentation says a change may take sixty seconds or more to be visible everywhere. The indexer that already reads custody and revocation events from the chain advances the register, and so does any accepted outside signal. Caches compare against it. The chain remains the authority; the register is a rebuildable index of it, which is the only kind of state we allow a Durable Object to own.
- **The measurement.** Publish revoke-to-refuse time per layer. Our own operations document says today that every threshold in it is a proposal that has not been measured. That sentence has to go.

### Signals: the chain inside, a receiver at the edge

For verifiers built on this substrate, the chain is already the shared signal: a revocation is visible to every party at the next read, with no bilateral notice. That is a real advantage over a transmitter that must know its receivers.

It does nothing for a counterparty outside the substrate, or for a signal that originates outside it: an identity provider disabling a user, a device falling out of compliance, a suspected token replay. For those we would add a Shared Signals receiver as a Worker endpoint. It verifies the event token, normalizes it, and advances the register for the affected principal, which invalidates caches. It also reaches work in progress, which is the part most designs skip: queued and paused runs for that principal are marked for re-verification, and derived provider credentials at the broker are dropped. A signal that only gets logged contains nothing.

A received signal is a reason to re-verify and never a verdict. An outside party can make us check again. It cannot grant or revoke authority here.

### Outcome unknown: write before the call

The reviewer's second code finding is also confirmed. The connector for outside MCP servers wraps the tool call in a handler that returns "not called" with a refusal message on any exception. A timeout, a dropped connection and a response that failed to parse all take that branch. If the provider created the booking and the response was lost, our record says the tool was never called, and a retry can book twice.

The machinery to do this properly already exists in the harness. There is an "effect uncertain" state that is deliberately not collapsed into failure. There is a reconcile step that runs before verification and action, with implementations for messages, vault writes, payments and agent-to-agent tasks. The GitHub connector sends an idempotency key derived from the run and the step. The outside-MCP connector uses none of it, and declares its adapter behaviour as unknown.

What closes it, on the platform we run on:

1. **An outbox.** Before the request leaves, the run's Durable Object writes a row: run, step, an idempotency key derived from both, the digest of the request, state *attempted*. Durable Object writes are transactional, so the record of the attempt exists before the attempt.
2. **Four outcomes instead of two.** Denied before invocation. Attempted with outcome unknown. Completed. Failed with a confirmed outcome. Only an error raised before the request was sent may be recorded as not called.
3. **Reconcile before retry.** For an unknown outcome, an alarm on the object schedules reconciliation: the provider's own lookup by idempotency key or reference where the server's tool contract declares one. Alarms are delivered at least once, which is why the key matters. Where the server offers no way to check, the state stays uncertain, the person sees it, and nothing retries a consequential act on its own.
4. **Declare it in the contract.** A connector for an acting tool states how to reconcile, or states that it cannot. That statement is part of what the person reads before she signs.

### Audit: the seven fields, and proof of coverage

The draft's minimum audit record has seven fields. Six are on our receipts and provenance today.

| The draft's field | Where it is carried |
| --- | --- |
| Agent identifier | The acting agent's account address |
| Delegated subject | The principal's address and the delegation digest |
| Resource or tool | The capability and tool on the step receipt |
| Action and decision | The step's verdict, including terminal denials |
| Timestamp and correlation | Trace context across agents; the run reference |
| Remediation or revocation and its cause | Revocation events on chain; a denial names its reason |
| **Posture or risk state** | **Not carried** |

Closing the last row means recording, on each decision, the authoritative observation it rested on: the block, the custody epoch, and the assurance level of the workload binding. That is the same data the freshness rule needs, so the two gaps close together.

On tamper evidence, the chain anchor is the strong part and we would keep it as the primary control. For the bulk record, object storage with a retention lock is useful, with one caveat from its documentation: an administrator with permission to edit the bucket's configuration can remove the lock, so it is retention and not proof. A hash chain kept in the run's Durable Object and anchored periodically is what makes alteration detectable. Log shipping has a caveat too: a failed job cannot be backfilled, so the audit record should travel on a pipeline with delivery guarantees and not on best-effort logs.

Coverage is the larger item. Provenance on conversational runs is partial, and the reviewer is right that the open question is whether every protected operation and every remediation leaves a reconstructable record. That needs a gate, described below, and not an assertion.

## The gaps, without softening

Everything above this line is context. This section is the list. The first five are confirmed in code or in our own published catalog. The next three are integrations we cannot yet demonstrate. The last four are items we found ourselves while checking.

### Confirmed gaps

**1. Enforcement does not yet cover every protected action.** External effects are brought under delegation route by route, GitHub first. A raw provider token in an agent's environment is outside the model. Our controls catalog says so in its own gap table.
*To close:* provider credentials behind the private broker; no secret binding on any planning or orchestrating Worker; a CI check that fails the build if one appears; container runtimes on an egress allowlist.
*Closed when:* an inventory of every effect route shows each one gated, and a negative test that attempts each effect without a mandate is refused at every route.

**2. Authorization freshness has no single policy, one composition defect, and no invalidation path.** Three caches with different windows; a memory copy that can outlive its durable source by five minutes; nothing that clears an entry when custody changes.
*To close:* observation time, absolute expiry and custody epoch on every cached verdict; derived entries capped at their source; the per-principal epoch register; a stated maximum age per operation class.
*Closed when:* a test removes a custodian and shows every layer refusing within the stated bound, and the bound is a published, measured number.

**3. Delegation depth and obligation controls are specified and not deployed.** The contracts enforce that a chain has exactly one root. They do not cap how many times authority may be re-delegated, and they do not enforce "this act must produce a receipt" as a condition of the act. Neither enforcer exists as a contract yet.
*To close:* write, test and deploy both in the next contract generation, with the off-chain evaluator mirroring them.
*Closed when:* a chain one link too long reverts on chain, and an act that omits its obligation cannot commit.

**4. External call outcomes are misrecorded on one connector.** A lost response is recorded as "not called".
*To close:* the outbox, the four outcomes, reconcile before retry, and a reconcile declaration in every acting connector's contract.
*Closed when:* a fault-injection test drops the response after the provider has acted, the run shows *outcome unknown*, reconciliation finds the effect, and no second effect occurs.

**5. Evidence coverage is partial and one required field is missing.** Conversational provenance is incomplete, and the posture or risk state the draft requires is not recorded.
*To close:* the observation record on every decision; provenance on every run that crosses the agent's door; a coverage gate that compares protected operations against records.
*Closed when:* for a sampled day, every protected operation and every remediation reconstructs from the record alone.

### Integrations we cannot yet demonstrate

**6. Workload identity bound to the canonical identity.** This is the largest one. The binding exists as a type and a port. It has no issuer, no verifier and no store, and no agent has a WIMSE-form identifier. An AIMS assessor would mark the identifier and credential rows as unmet in form today, whatever the strength of what stands behind them.
*To close:* the identifier profile; the binding signed by the account; short-lived credentials in WIT form from the custody service; renewal and retirement; an assurance level that tells the truth about Workers; SPIRE for container runtimes where the stronger claim is needed.
*Closed when:* a second runtime that claims the agent's name and lacks a binding is refused, and an independent WIMSE tool verifies a credential we issued.

**7. Outbound authority exchange.** Inbound OAuth at the Home is complete. Outbound, the connector for outside MCP servers stores a bearer token with no refresh and an effective lifetime of ten years. It is envelope-encrypted and the model never sees it, and it is still the long-lived static credential the draft warns against. Token exchange and DPoP are not implemented anywhere.
*To close:* the broker; token exchange and key-bound tokens where a provider supports them; refresh and a bounded lifetime where it does not; a record on each receipt of how much broader the provider credential was than the mandate.
*Closed when:* a constrained mandate exchanged for a provider credential is shown to keep its resource, actor, lifetime and operation bounds on a real integration.

**8. Cross-domain mapping and signal interoperability.** There is no mapping from our federation evidence to OAuth identity chaining, and no Shared Signals code at all, in either direction.
*To close:* a chaining adapter at the federation boundary for counterparties that use it; the signals receiver; later, a transmitter for parties that hold our grants.
*Closed when:* an event from an outside identity provider stops a paused run of the affected principal, and containment time is measured end to end.

### What we found while checking

**9. A shared secret authenticates one internal hop.** The runtime's calls to the vault are authenticated with a message authentication code under a shared key. It binds the request body and the key is held by the custody service, and it is still a static shared secret between workloads. Service bindings with `props` replace it.

**10. No stated credential lifetime policy.** Lifetimes are sensible in most places and decided case by case. The draft's "short-lived" needs a table: each credential class, its maximum lifetime, its renewal path.

**11. Delegator eligibility is checked per path, not uniformly.** The stewardship and broker-grant checks are real and specific. There is no single statement that every delegator, on every resource and every re-delegation, is checked for the right to grant what it grants, and no handling of a delegator whose eligibility changes after the grant.

**12. The readiness posture has not changed.** Our own most recent internal audit says no-go for production, real value and real personal data, and go for the continued testnet pilot. No external firm has reviewed the current contracts. AIMS alignment does not alter that, and we would not want this essay read as if it did.

## The order we will do it in

The reviewer proposed an order and we adopt it with one change: the freshness register moves into the first step, because the evidence field, the cache rule and the signal handler all depend on it.

1. **One consequential external operation, finished.** Pick one acting connector. Put its credential behind the broker, add the outbox and the four outcomes, apply the freshness rule with the epoch register, record the observation on every decision, and demonstrate revocation while the run is paused and while it is delegated. This closes gaps 1, 2, 4 and 5 on one path and proves the pattern for the rest.
2. **The workload identity profile.** The identifier, the signed binding, short-lived credentials from the custody service, service bindings in place of the shared secret, the request-signature directory published and registered. Gaps 6, 9 and 10.
3. **The standard interfaces.** The AuthZEN adapter over the existing verification, and the outbound broker profile with token exchange, driven by a real integration that needs them. Gap 7, and the uniform delegator check in gap 11.
4. **Delegation controls and signals.** The depth and obligation enforcers in the next contract generation, the signals receiver, the chaining adapter, and containment time measured across the whole path. Gaps 3 and 8.

Each step ends in a gate that runs nightly on a live estate, with a negative twin: the same flow with one thing wrong, which must be refused. A capability without its negative twin is not counted as closed.

## What this adds up to

AIMS asks eight questions. Who is the agent. What credential proves it. How was the credential provisioned. How does the agent authenticate. What is it authorized to do. How do you watch it and stop it. What is the policy. How do you know.

On the fifth, and on the human part of every other one, this substrate gives an answer the draft's default mechanisms cannot: authority the principal signed, bound to one act, revocable by her, verifiable by anyone, recorded where she can carry it away. On the second and third, for the running software as distinct from the agent it runs, we have a type where we need an implementation. On the sixth, we have the strongest revocation primitive in the field and an unmeasured, inconsistently cached path to it.

That is a list that can be finished. The reviewer's closing advice was to build on the existing authority machinery, fix the concrete execution and freshness issues, and then demonstrate standard workload identity and authorization interoperability, without creating a second identity model, a second policy system, or a replacement harness. We agree with every clause.

*Sources: IETF, [AI Agent Authentication and Authorization](https://datatracker.ietf.org/doc/draft-klrc-aiagent-auth/) (`draft-klrc-aiagent-auth-03`, July 2026; adopted by the WIMSE working group as `draft-ietf-wimse-aims`); [RFC 9421](https://www.rfc-editor.org/rfc/rfc9421) HTTP Message Signatures; [RFC 8693](https://www.rfc-editor.org/rfc/rfc8693) Token Exchange; [RFC 9449](https://www.rfc-editor.org/rfc/rfc9449) DPoP; [RFC 8707](https://www.rfc-editor.org/rfc/rfc8707) Resource Indicators; the OpenID [AuthZEN](https://openid.net/wg/authzen/) and [Shared Signals](https://openid.net/wg/sharedsignals/) working groups; [SPIFFE and SPIRE](https://spiffe.io/). Cloudflare documentation for [service bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/), [`ctx.props`](https://developers.cloudflare.com/workers/runtime-apis/context/), [version metadata](https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/), [mTLS bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/mtls/), [Web Bot Auth](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/web-bot-auth/), [how KV works](https://developers.cloudflare.com/kv/concepts/how-kv-works/), [Durable Object storage](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/) and [alarms](https://developers.cloudflare.com/durable-objects/api/alarms/), [outbound Workers](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/outbound-workers/), [container egress](https://developers.cloudflare.com/containers/platform-details/outbound-traffic/), [Access external evaluation](https://developers.cloudflare.com/cloudflare-one/policies/access/external-evaluation/) and [R2 bucket locks](https://developers.cloudflare.com/r2/buckets/bucket-locks/). Our own [controls catalog](https://github.com/agentictrustlabs/agentic-primitives/blob/main/docs/controls-catalog.md), whose eighth section is the gap table the reviewer cites, and the Home's source in [ap-home](https://github.com/agentictrustlabs/ap-home). Related writing on this site: [Rails, not throttles](/writing/rails-not-throttles) and [Your personal agent is the new walled garden](/writing/tear-down-the-walled-garden-for-agents).*
