# AIMS, line by line: how a signed-authority substrate meets the IETF agent identity model, and where it differs on purpose

> **Status.** This page describes the design as specified in our AIMS alignment profile (spec 450). What is live on any given estate is exactly what that estate's signed conformance statement says, and today no development estate makes the claim.

Agentic Primitives is a substrate in which every person, organization and service is a smart account at a stable address, authority is a delegation that account signs, and every consequential act runs under a mandate bound to one checked plan and verified at every step. Measured against **AIMS**, the IETF working-group draft on agent authentication and authorization, it meets all seventeen of the draft's normative requirements: the sixteen statements that use the formal MUST keyword, and the one lower-case "must" in its security considerations. Fourteen are met by the mechanisms the draft has in mind or by stricter ones. Three are met by an **equivalence declared up front**: the principal, not an authorization server, is the root of authority; the draft's workload identifier is a projection of the account address; and an agent is not the workload that runs it. This essay sets out the architecture, the requirements one by one, and the places we depart from what the draft recommends, with the reason for each.

## What AIMS is, and what it is not

AIMS, the AI Identity Management System, began as an individual draft, `draft-klrc-aiagent-auth`, by authors from Defakto Security, AWS, Zscaler, Ping Identity, OpenAI and Okta. The IETF's WIMSE working group adopted it, and the profile is pinned to the working-group revision **`draft-ietf-wimse-aims-01`**, dated 2 November 2026. Its intended status is Informational.

Three facts about it shape everything that follows.

**It is a composition, not a product.** The draft arranges existing standards into layers: an identifier, credentials bound to it, provisioning, authentication, authorization, monitoring and remediation, policy, and compliance. There is nothing to install. A deployment adheres by showing that each layer's requirements are met, with whatever software it chooses.

**Its normative core is short.** Sixteen statements carry the formal MUST or MUST NOT keyword. A seventeenth, in §14, says in lower case that the security considerations of each referenced specification "apply in full", and is normative all the same. Those seventeen are the whole of what "compliant" can mean. Much of what people associate with AIMS is optional in the text: token exchange and Transaction Tokens are MAYs, identity chaining across domains is a SHOULD, a SPIFFE ID is one permitted form of the identifier, and the AuthZEN decision interface and sender-constrained tokens are named as options for policy-based systems.

**It leaves the hard parts open on purpose.** The policy model, the translation of an agent's mission into authorization requirements, and the compliance criteria are all declared out of scope. That is where a substrate like ours has the most to say.

## The premise: who is the root of authority

One structural difference explains almost every row that follows.

In the conventional reading of AIMS, authority originates at an **authorization server**. A workload proves which software it is, the server decides what it may do and mints a token, and resources trust the token because they trust the server. Revocation is the server changing its mind, propagated through short lifetimes, introspection or signals.

Here, authority originates at the **principal**. A person, an organization or a service is a smart account at a stable address. Authority is a delegation that account signs: a typed statement carrying caveats, verifiable by anyone against the account's own signature check, and revocable on chain by the account that issued it. A consequential act runs under a **mandate**, a delegation bound to the digest of one checked plan, its arguments and its count, and usable once. The verifier does not ask an issuer whether a token is good. It checks the signature, the caveats, the revocation state and the plan digest itself, at every step.

Neither model is wrong. The first is what every SaaS API understands today. The second gives properties the first cannot: the grant is the principal's own artifact, it survives a change of runtime or operator, and a runtime that skips its own checks still cannot move value outside the grant, because the caveat enforcers run in the same transaction as the act.

AIMS accommodates both. Its authorization section opens with a SHOULD, "use the mechanisms described in this section", and a SHOULD admits a justified alternative. Its two MUSTs there are that a user's confirmation be bound to a verifiable grant and that a local UI confirmation never count as authorization on its own. A signature over the plan meets both more directly than an authorization event recorded at a server. So the rule we have held since our earliest architecture decisions stands: **OAuth is the envelope at the boundary; the signed delegation is the authority.** A token that crosses our edge carries a reference to a grant, never the grant's power.

## The architecture, layer by layer

In the draft's own order, this is what runs.

### Identifier

Every agent is one smart account address, qualified by its chain. Names, profiles, cards and registry entries are facets that point at it; cross-component interfaces take the address and nothing else. Admission refuses an identifier that is not chain-qualified and exact.

For peers that need the draft's form, each agent has exactly one WIMSE identifier, derived from the address and the trust domain of the estate that is the agent's Home:

```
wimse://<trust-domain>/agent/eip155/<chainId>/<address, lower-case>
```

It follows the WIMSE identifier draft: the trust domain is the authority, the address sits in the path in lower case so one agent has one spelling, and the path uses separate segments rather than colons so that no two parsers disagree about where the address begins. It is computed, never stored. An identifier is never reassigned to another agent, because the address is in it.

### Credentials

An agent's credentials are keys its account vouches for. A **client key binding** is a typed statement the account signs, checked through the account's own signature validation, naming one key by its thumbprint, carrying an explicit validity window and the account's custody epoch. A rotation of the account's custody moves the epoch, and every binding under the old epoch dies with it.

A **workload binding** joins the agent to one running deployment. Its proof is a client key binding of workload scope, and it carries an **assurance level** that says how the workload was established: by deployment configuration, by an attested issuer, or by node and workload attestation. A short-lived workload credential, ten minutes by default, is minted by the key service only when the request carries a live binding and the deployment's version metadata, under a signing purpose that signs nothing else.

Every credential class has a declared maximum lifetime, and no stored credential lacks an expiry. Mandates are single-use; session grants run for a day and standing grants for thirty; the defaults are kept on a list to tighten before real users.

The language model never holds any of it. The planner proposes; it does not sign. The key service signs only under evidence matching a live delegation, and provider credentials are applied by a private broker, never handed to the code that plans. A gate plants marked secrets in every binding and token store and fails if one surfaces in planner input, tool arguments, observations, receipts, logs, audit events or **error text**, which is where credentials most often leak.

### Provisioning

An agent is born by deploying its account, claiming a unique name, installing its custody, and only then adding optional facets; a service agent is also born with its storage, door, playbook and harness. A workload is provisioned by the account signing a workload binding for the workload's key; it is renewed by re-issuing the short-lived credential under that binding, and retired by a status change or by any custody rotation. Credentials rotate. The address does not.

### Authentication

People sign in with passkeys by default. Agents authenticate at the application layer with HTTP message signatures (RFC 9421): the authority and the content digest are always covered, the key is the one the binding names, and an outbound signature expires within sixty seconds. Our own doors add single-use challenges. HTTPS is required everywhere. Mutual TLS is an additive profile on a separate hostname, and a certificate is transport evidence, never authority.

The order of evidence at the door never inverts: certificate, transport evidence, optional workload binding, application authentication, resolution to the canonical account, admission. Admission confirms a workload binding itself, through a resolver, from the identifier the transport proved. No caller can set a flag that says its binding is valid.

### Authorization

Authority is an on-chain-revocable delegation from the principal, with caveat enforcers that bound targets, methods, values, time and payload, attenuated link by link from the principal outward. Every effectful step runs under a mandate bound to the checked plan's digest, and the verifier re-checks signature, caveats, revocation and plan binding before that step. A signed step is performed at most once: a use ledger holds the step's slot before the call leaves.

Four rules close the usual gaps around this core. A principal is taken from verified evidence, never from an argument. A delegation is never a bearer credential: at the vault, the token's signer must be the delegate. Text the principal did not write is marked untrusted before the first model call. And an approval is discharged only by a verified signature from a party holding the declared role.

A depth view on the delegation manager lets a depth enforcer refuse a chain longer than its root allowed, and an obligation enforcer refuses an act that would not leave its settlement recorded, the pattern the payment enforcer already uses.

### Monitoring and remediation

Every step leaves a receipt that cites its mandate, every run a provenance bundle in PROV-O, and trace context joins runs across agents. Each authorization decision records the **authority observation** it rested on: the chain, block, block hash, time, custody epoch and source of the read.

Freshness is one policy, mapped onto the existing risk tiers. An act re-reads revocation, custody and signature state from the chain. Reads may use a cached verdict within a bounded age, and a signature verdict is only as fresh as the custody-epoch read behind it. A derived cache entry keeps its source's observation time and never restamps it; an entry under an old custody epoch is dead whatever its age; a failed re-read denies and never falls back to a weaker check.

Remediation reaches work in progress. A revocation is visible to every verifier at its next read. A security event from outside, received over Shared Signals, invalidates the subject's cached observations, marks that subject's queued and paused runs for re-verification, and drops derived provider credentials at the broker. Revocations observed, re-verifications forced and uncertain effects settled are themselves audited.

An external call whose response is lost is recorded as **effect-uncertain**, never as "not called". The step parks with its slot held under the attempt's operation id, which the connector sends to the provider as an idempotency key. Where the provider offers a way to look the operation up, a reader bound to the tool checks: if the effect happened, the step is recorded as done; if it provably did not, and the tool is idempotent by key, the step may be tried once more under the same operation id; if no one can tell, the step stays uncertain and the person is asked. A tool that is not a read must declare its adapter behaviour, and a tool nobody can reconcile is declared that way honestly: it parks and is never retried automatically.

### Policy

Policy is tool policy, caveats and enforcers, with the domain ontology supplying the facts they read, such as which treasury belongs to which agent. Behaviour is generated from one capability model; authority never is. A permit from an external decision point is evidence for the party that asked, and never a capability here.

### Compliance

Each estate publishes a signed conformance statement at `/.well-known/aims-conformance`, generated from gate results and declarations, never written by hand. It is described in full below.

## Line by line

The seventeen normative requirements of `draft-ietf-wimse-aims-01` (sixteen formal MUSTs and §14's lower-case "must"), with how each is met. "Draft's mechanism" includes meeting it by something stricter than the draft names; "declared equivalence" means one of the three equivalences an assessor reads first.

| # | Section | Requirement (abridged) | How it is met | Basis |
| --- | --- | --- | --- | --- |
| M1 | §6 | Agents are uniquely identified | One chain-qualified account address per agent; admission refuses anything else | Draft's mechanism, stricter: the identifier also signs |
| M2 | §6 | Exactly one WIMSE identifier per agent | `wimse://…/agent/eip155/<chainId>/<address>`, derived from the address and the agent's Home | **Declared equivalence** (the identifier is a projection) |
| M3 | §7 | Credentials cryptographically bound to the identifier | Client key bindings signed by the account; a workload binding confirmed by a resolver at admission | **Declared equivalence** (an agent is not its workload) |
| M4 | §7 | Every credential has an explicit expiry | A lifetime table with no class absent; every binding carries its window; no stored credential without an expiry | Draft's mechanism |
| M5 | §8 | The model has no access to agent, tool or service credentials | Planner holds no key; key service signs only under bound evidence; provider credentials behind a private broker; tested with planted secrets, error text included | Draft's mechanism, tested as a property |
| M6 | §9.2.3 | Relay and replay are considered | Single-use challenges, digests in signatures, short signature expiry, plan-bound single-use mandates, at most one performance per signed step | Draft's mechanism, stricter |
| M7 | §10.3 | Resource servers use the identifiers | The signed path verifies against the account address; on the OAuth path the Home's tokens carry the identifier as subject and actor | Draft's mechanism |
| M8 | §10.8 | User confirmation is bound to a verifiable grant | The confirmation is the principal's signature over the plan; an OAuth projection cites the mandate digest | **Declared equivalence** (the principal is the root of authority) |
| M9 | §10.8 | Local UI confirmation alone is never authorization | A chat "yes" authorizes nothing; an answer binds only from a verified voice to the digest of the prompt it answers | Draft's mechanism, stricter |
| M10 | §10.10 | Delegated identity is not exposed to unrelated services | A pairwise account at every outside door; predicates proved in zero knowledge; opaque tokens | Draft's mechanism, stricter |
| M11 | §11 | Monitoring reconstructs behaviour and authorization context | Receipts, a provenance bundle for every run at the agent's door, trace context; a coverage gate over every effect route | Draft's mechanism |
| M12 | §11 | Revoked or downgraded authority is enforced without undue delay | Acts re-read the chain; one freshness policy; revoke-to-refuse measured per layer | Draft's mechanism |
| M13 | §11 | Invalid cached decisions are not used | Observations never restamped; custody epoch in every cache key; signals invalidate | Draft's mechanism |
| M14 | §11 | Durable audit of decisions and remediations | A required audit sink that rejects when nothing was stored; remediation events in the audited set | Draft's mechanism |
| M15 | §11 | Tamper-evident audit, retained per policy | A hash-chained audit stream whose head is anchored on the estate chain; retention declared by the estate | Draft's mechanism |
| M16 | §11 | Seven minimum audit fields | Agent address; principal and delegation digest; capability and tool; verdict; trace and run reference; posture from the authority observation; revocation or denial reason | Draft's mechanism |
| M17 | §14 | Referenced specifications' security considerations "apply in full" (lower-case "must") | Each standard and adapter is pinned with the security practice it follows | Draft's mechanism |

The SHOULDs the profile also takes on: short-lived credentials, phishing-resistant sign-in, minimal scopes and claims, re-validation of long sessions, remediation on signals, correlation across agents, and compliance assessed by observed behaviour.

## MCP authorization, two ways

Our doors offer both an OAuth path, which the draft and the Model Context Protocol recommend, and a signed path. On most capabilities the two reach the same outcome by different means.

**The OAuth path** is for clients that speak standard MCP, such as a desktop assistant connecting to a person's Home. The client reads the protected-resource and authorization-server metadata, registers, sends the person through an authorization-code flow with PKCE and a resource indicator, and receives an opaque access token for that one resource, with refresh tokens rotated on use. To the client this is ordinary OAuth. Behind the door, the token is a handle: it carries the principal's address and a reference to a grant, and at consent the person signed a delegation saying what this client may ask on her behalf. Every request re-runs the substrate's checks against that delegation. The scope string is never read as the permission.

**The signed path** is for agents built on the substrate. The server publishes an authority profile naming the chain, the delegation contract, the signature validator and the proof schemes it accepts. The calling agent attaches the delegation chain from the principal to itself and a signature over this request. There is no authorization server in the flow, no client registration, and no token to steal.

| What authorization has to do | OAuth | The signed path |
| --- | --- | --- |
| Identify the caller | A client identifier the authorization server registered or resolved | The caller's account address, which checks its own signatures |
| Record consent | The server stores that she agreed | She signs the grant; anyone can verify it |
| Limit what may be done | Scopes; structured details where supported | Caveats: targets, methods, values, time, payload classes, an exact plan digest |
| Stop a stolen credential | Bearer by default; sender-constraining is optional | Every request signed by the delegate's key; nothing bearer to steal |
| Revoke | Ask the server; resources learn at introspection or expiry | Revoked on chain; every verifier reads the same state at its next check |
| Pass authority on | Return to the server for a new token | The delegate signs a narrower link, offline; each link is checked against its parent |
| Cross an organizational boundary | The two servers must already trust each other | The verifier needs the chain's state and the signature check |
| Approve a risky act | Step-up or an out-of-band confirmation at the server | A signature over the digest of that act's plan |
| Prove afterwards what was authorized | The operators' logs | The grant, the proof and the receipt, each verifiable without asking the operator |

The draft's requirements here are outcomes: authorization bounded, verifiable, revocable, bound to a grant and recorded. The signed path meets each. An assessor who looks only for an access token will miss that, which is why the statement names the mechanism row by row.

## Where we differ, and why

Each item gives what the draft recommends, what we do instead, why, and what an assessor should check, in three groups: because authority is on chain, because the estates run on Cloudflare Workers, and because we chose to.

### Because the authority is on chain

**The canonical identity is the account address, not a workload identifier.** The draft treats the WIMSE identifier as the agent's identity and binds credentials to it. We keep the smart account address as the identity, and the WIMSE identifier is a pure function of it. An address outlives any runtime, any Home and any credential, and it verifies its own signatures, so it can be the root that everything else points at. A workload identifier names where software runs; the people an agent serves need a name for who it is. *An assessor should check* that the identifier parses back to the address, that no interface accepts the WIMSE form where it takes the address, and that the identifier never appears in an on-chain record, which would publish a private agent's Home.

**A signed delegation and a plan-bound mandate stand where a token from an authorization server would.** The draft's default is OAuth: a server decides and mints a scoped token, and token exchange mints another for each hop. We use a delegation the principal's account signs, with caveat enforcers, attenuated link by link, and for every effectful step a mandate bound to the checked plan's digest, its arguments and its count, usable once. A scope describes a class of access; a mandate describes one act. Each link of a chain is signed by the party that granted it, so the chain is evidence from everyone in it rather than one server's assertion, and the grant is an artifact the principal holds and can carry to another runtime. *Check* that an effectful step without a plan-bound mandate is refused, that a replayed mandate cannot run a second time or with other arguments, and that intent-only binding exists only as a named opt-out.

**Revocation and custody are read from the chain under a stated freshness bound, not learned from introspection or waited out through token lifetimes.** The draft relies on short lifetimes, introspection and signals because a resource may never hear that a grant was withdrawn. Here the principal revokes on chain, and every verifier, including one run by an operator we have never met, reads the same state. Acts re-read; reads may rely on a cached verdict within a published bound, and the custody epoch is in every cache key, so a credential retired by a rotation dies everywhere at the next epoch read. *Check* the freshness policy, the measured revoke-to-refuse time per layer, and the negative test: a custodian removed mid-window, with every layer refusing within the bound.

**Approval is a signature, never a click or an assertion.** The draft warns against treating a local UI confirmation as consent and suggests binding the confirmation to an authorization event at the server. We make the confirmation the principal's signature, by her own credential, over the plan. There is no state in which the interface believes she agreed and the verifier lacks her signature. Where the principal is an organization, its voice is a verified steward that its declared policy accepts; a key with no verified role, an empty record list, an unknown role or a missing verifier never discharges an approval. *Check* that a chat "yes" changes nothing, and that an answer is accepted only for the prompt it names, from a voice the host verified, once.

**Credentials rotate while the address stays.** In a conventional deployment, replacing a compromised identity often means a new identity. Here passkeys, wallets and keys are control facets of the account. Adding, replacing or removing one is a custody operation under the account's policy, never a delegation. A rotation re-approves every standing grant under the new custody epoch in one transaction. A recovery after loss re-approves nothing, and the person re-issues from a reviewed list. *Check* that the address is unchanged across a rotation, that bindings under the old epoch are refused, and that a recovery leaves no standing grant alive.

**A 7702-delegated address has no voice except by its key.** Under EIP-7702 an ordinary key-held address can carry a delegation designator that makes it run code, and so make calls its key never signed. We treat an address whose code is a delegation designator as a plain key-held address for every authority purpose, on chain and off: it signs by ECDSA or it has no voice. It is never a principal's account, never asked for a contract signature, and it holds no caller-based role while delegated. *Check* that a delegator whose code is a designator, and whose delegate answers the contract-signature check with the expected value, is refused.

**OAuth is kept at every boundary, as an envelope.** We do not ask counterparties to give up OAuth. Inbound, a standard MCP client gets standard OAuth, and the token refers to a signed grant. Outbound to a service that speaks only OAuth, a broker obtains the narrowest credential the provider offers: a sender-constrained, resource-bound, short-lived token through token exchange where supported, else a refreshable token, else a static bearer held by the broker and flagged. The receipt records whether the provider's credential was exactly as broad as the mandate or broader. For a counterparty that wants an OAuth-shaped decision from us, we project a token whose authorization details are derived from the mandate and cite its digest. Nothing inside the substrate ever accepts a token's claims in place of the grant. *Check* that a projected token used for a wider act is refused, and read each adapter's loss report: an OAuth token cannot express single use or the plan binding.

**What this costs.** A revocation check on an act is a network read of the chain, where OAuth's local token validation costs nothing; that is a latency we pay on every consequential step. Revoking and enforcing caveats on chain costs gas. Approval as a signature means a passkey prompt for each consequential act that is not covered by a standing grant the person signed in advance. Reads rely on cached verdicts within a bounded window, so for reads, revocation takes effect within that window rather than instantly. The counterparty has to verify: every service on the internet accepts an OAuth token today, almost none accepts a signed delegation, which is why the broker and the projections exist. Every delegate holds a signing key, so keys need custody, rotation and recovery. And the signed path is younger than OAuth, with fewer years of outside analysis behind it.

### Because it runs on Cloudflare Workers

**A Worker is authorized by deployment configuration and a signed workload binding, and is not hardware-attested.** The draft imagines workload credentials issued after node and workload attestation, as SPIRE does. Workers offer no platform-issued identity token, nothing that proves to an outside party which script at which version sent a request, and no attestation for Workers. So a Worker's workload binding carries the assurance level `deployment-config`, and says so. The attested component is the key service, whose root is released only to an attested confidential machine, and which mints the short-lived workload credential only under a live binding. A runtime that needs the stronger claim runs in a container, where an attested issuer fits and the binding reads `attested-workload`. *Check* the assurance level on every binding, and that no Worker's binding claims more than deployment configuration.

**Private Workers reachable only by service binding stand where the draft imagines a network enforcement point.** A mesh puts a sidecar or gateway in front of every service. Here the decision point and the broker are Workers with no public route. A service binding can carry `props`, which only someone able to deploy the Worker can set, so the callee knows which Worker is calling without a shared secret. A binding says which Worker calls, never for whom, so each request still carries the signed context: principal, acting agent, task, mandate and operation. No planning or orchestrating Worker has a binding to any provider secret. A plain Worker cannot be denied arbitrary outbound traffic, so for Workers "no bypass" means *no credential to bypass with*, checked by a build rule over bindings. Container runtimes run with internet access off and every outbound request intercepted. *Check* that no shared secret authenticates one workload to another, and the build rule that fails when a provider secret appears on an orchestrator.

**Durable Objects hold serving-plane state, never the record.** The platform's strongly consistent, transactional storage is where ordering and coordination live: a run's checkpoint and step state, the observation cache that spans isolates, and the head of each audit hash chain, which needs a single writer. Workers KV is not used for anything that decides authority, because its documented propagation can take sixty seconds or more. Records, receipts, grants and message bodies live in the owner's vault. The test for any table in a Durable Object: if it were wiped, would the loss be a rebuild or a bereavement? Only rebuilds belong there. *Check* that every Durable Object table rebuilds from the chain or the vault.

**Requests are signed in the form the network reads.** Cloudflare's signed-agent program, Web Bot Auth, is RFC 9421 with a small profile: an Ed25519 key published at `/.well-known/http-message-signatures-directory`, a thumbprint key identifier and a short expiry. An estate may publish its service agents' keys there, and each published key must be covered by a client key binding the account signed. An agent then arrives at a site behind Cloudflare as a recognized signed agent, and any verifier can walk from the request signature to the key directory to the account that vouched for the key. Because the network does not check the nonce, the short expiry bounds replay, and our own doors keep their single-use challenge. A request signature authenticates the workload; a sender-constrained OAuth token binds a token to a key. We keep the two distinct. *Check* that every key in the directory has a live binding.

**What cannot be demonstrated on this platform.** Platform attestation of a Worker. Proof to an outside party of which script version sent a request: version metadata is self-reported. An egress allowlist for a plain Worker. Tamper evidence from storage alone: an administrator can remove an object-store retention lock, so we count it as retention and rely on the anchored hash chain for tamper evidence. The statement says each of these where it applies, rather than implying platform guarantees that do not exist.

### Because we decided

**An agent is not its workload.** The draft says agents are workloads. Here an agent is a person, organization or service account that persists across runtimes, and a workload is one running deployment, joined to the agent by a binding the account signed. A certificate or a SPIFFE ID names a workload and never establishes whose agent is acting. Keeping the two apart is what lets an agent change runtime, Home or operator without becoming someone else, and it keeps "this is runtime X" separate from "runtime X may do this for principal Y". *Check* that a second runtime claiming an agent's name without a binding is refused, and that no agent is ever inferred from a trust-domain path.

**Scope narrows what is offered; it is never authority.** An application can tell an agent where the person is standing and which capabilities make sense there, and the conversation narrows accordingly. That scope is consumed before the authority stage and is a parameter of no gate. A role an application asserts is a client-supplied claim. *Check* that no verifier reads the scope.

**The claim is per estate, and the statement refuses an estate that does not qualify.** We do not claim AIMS adherence for the substrate in general. Each estate's statement is about that deployment, and its generator refuses to mark it claimable when persona sign-in for demonstrations is enabled, when governance is a single key, when the key service will sign a raw digest or a 7702 authorization for a key that holds a role, when the deployed contract generation has no external audit, or when the estate relies on durable resume across turns while that is in preview. Each condition is read from a declaration or a gate result, never from the operator's say-so. Our development estates run with demo sign-in and single-key governance by design, so their statements read "not claimable" and name why. That refusal is the honest published answer. Adherence to AIMS is also not a readiness verdict: an unaudited contract generation blocks the claim. *Check* the `blockedBy` list, and that a statement generated for a disqualified estate with `claimable: true` fails.

**Four adapters live outside the core, each with a loss report.** The draft's formats are carried by a WIMSE credential projection, an AuthZEN decision interface, outbound OAuth exchange and a Shared Signals receiver. Each is a pure projector with an effectful publisher, outside the core packages, because code that speaks someone else's protocol should depend on the core, never the reverse. Each states what its format cannot carry: a WIMSE token holds the custody epoch and assurance level only as private claims; an OAuth token cannot express single use. The AuthZEN interface runs the same step verification the harness runs and answers with the observation as evidence, and an enterprise can use it as an external evaluation rule in Cloudflare Access; its permit is never a credential here. A received signal is a reason to re-verify, never a verdict: it cannot grant, and it revokes nothing on chain. We run no Transaction Tokens and no signals transmitter. *Check* each adapter's conformance fixture and its negative twin.

**Cross-domain identity chaining is a mode of outbound OAuth, used when a counterparty needs it.** The draft's SHOULD on identity chaining applies when the parts of a flow sit under different authorization servers. Our cross-estate path is a mandate on the estate chain plus admission evidence at the receiving door, with no authorization server on either side, so the row reads not-applicable. When a counterparty does need chaining, it is token exchange plus a JWT grant in the outbound adapter, not a separate integration. *Check* the not-applicable row and its stated reason.

**Where we go further than the draft.** Verification happens at every step, not once per session. A mandate is bound to one checked plan and performed at most once per signed step. Receipts cite their mandate, live in the principal's own vault, and have their digests anchored where neither the operator nor the principal can quietly alter them. An external call whose response was lost is recorded as effect-uncertain and reconciled before anything retries, and the person sees the uncertainty. Second-party approval is evaluated against a declared role, never assumed. At an outside door a person can be a pairwise account, different at every door, and prove "over 18, and a member of your organization" without revealing which member. Delegation depth and post-act obligations are enforced by contracts. None of this is required by AIMS; each is something its default mechanisms do not provide.

## What an assessor receives

An estate publishes one document at `/.well-known/aims-conformance`, served by a Worker and signed by the estate's registry agent under a typed signing purpose. It is generated from gate results and declarations. It names:

- the draft and the exact revision it is assessed against, with the digest of the text;
- the estate's canonical identifier, whether the claim is made, and if not, which refusal conditions block it;
- the estate's declared audit retention;
- the three equivalences;
- one row per normative requirement, with its disposition (met, met by equivalence, or not applicable), the mechanism, the gate that tests it and the date that gate last passed on the live estate, and any scope the row is limited to.

Each row also carries the four facts our assurance profile asks of any requirement, kept separate because they are different claims: whether the mechanism is **described**, **implemented**, **enforced at the named boundary**, and **independently verified**. The last stays false until an outside assessor signs a finding. A revision bump of the draft makes every row due for review; none goes silently current.

The three equivalences, as the statement states them:

> **E1. The root of authority is the principal.** Authority is a delegation the principal's account signs, bound for a consequential act to the checked plan's digest and checked at every step against on-chain revocation. For an organization, the principal's voice is a verified steward its declared approval policy accepts. An address carrying an EIP-7702 delegation designator is never a principal's account. The OAuth path remains available as an ingress envelope whose token refers to the grant; no token's claims are accepted in place of the grant.

> **E2. The WIMSE identifier is a projection.** The canonical identifier is the smart account address. Each agent has one WIMSE identifier, a pure function of that address and the trust domain of its Home, derived and never recorded. Participation in another estate adds no identifier; a move to another Home changes the projection, and the old value is never assigned to another agent.

> **E3. An agent is not its workload.** An agent is a person, organization or service account that persists across runtimes; a workload is one running deployment. They are joined by a workload binding whose proof is a key binding the agent's account signed, confirmed by a resolver at admission and never by a flag the caller sets. Without a live binding there is no credential, so every request remains attributable to one identified agent holding a bound, expiring credential.

## Close

AIMS asks eight questions. Who is the agent. What credential proves it. How was the credential provisioned. How does the agent authenticate. What may it do. How do you watch it and stop it. What is the policy. How do you know.

This substrate answers each. On the fifth, and on the human part of every other, its answer is one the draft's default mechanisms cannot give: authority the principal signed, bound to one act, revocable by her, verifiable by anyone, and recorded where she can carry it away. Where the draft's form is needed, it speaks that form at the boundary. Where it departs from the draft, it says so first, in a signed statement an assessor can check against the running estate, which refuses the claim wherever the claim would not be true.

*Sources: IETF, [AI Agent Authentication and Authorization](https://datatracker.ietf.org/doc/draft-ietf-wimse-aims/) (`draft-ietf-wimse-aims-01`, November 2026; formerly [`draft-klrc-aiagent-auth`](https://datatracker.ietf.org/doc/draft-klrc-aiagent-auth/)); [WIMSE identifier](https://datatracker.ietf.org/doc/draft-ietf-wimse-identifier/) (`draft-ietf-wimse-identifier-04`); [RFC 9421](https://www.rfc-editor.org/rfc/rfc9421) HTTP Message Signatures; [RFC 8693](https://www.rfc-editor.org/rfc/rfc8693) Token Exchange; [RFC 9449](https://www.rfc-editor.org/rfc/rfc9449) DPoP; [RFC 8707](https://www.rfc-editor.org/rfc/rfc8707) Resource Indicators; [EIP-7702](https://eips.ethereum.org/EIPS/eip-7702); the OpenID [AuthZEN](https://openid.net/wg/authzen/) and [Shared Signals](https://openid.net/wg/sharedsignals/) working groups; [SPIFFE and SPIRE](https://spiffe.io/). Cloudflare documentation for [service bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/), [`ctx.props`](https://developers.cloudflare.com/workers/runtime-apis/context/), [version metadata](https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/), [mTLS bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/mtls/), [Web Bot Auth](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/web-bot-auth/), [how KV works](https://developers.cloudflare.com/kv/concepts/how-kv-works/), [Durable Object storage](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/), [outbound Workers](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/outbound-workers/), [container egress](https://developers.cloudflare.com/containers/platform-details/outbound-traffic/), [Access external evaluation](https://developers.cloudflare.com/cloudflare-one/policies/access/external-evaluation/) and [R2 bucket locks](https://developers.cloudflare.com/r2/buckets/bucket-locks/). Our [controls catalog](https://github.com/agentictrustlabs/agentic-primitives/blob/main/docs/controls-catalog.md) and the Home's source in [ap-home](https://github.com/agentictrustlabs/ap-home). Related writing on this site: [Rails, not throttles](/writing/rails-not-throttles) and [Your personal agent is the new walled garden](/writing/tear-down-the-walled-garden-for-agents).*
