# One agent, even as the software changes

**Northstar ordered 10 office chairs. Its warehouse received 10. The supplier billed for 12.** Who catches the extra two before the bill gets paid?

At Northstar, a fictional company, that job belongs to its **Invoice Processing Service**. Procurement can approve the service today, even if the company takes another month to choose the software that will compare invoices with purchase orders.

Maya is the service’s **custodian**. She signs in with email or a supported social account, describes the job and invites accounts payable to check procurement’s approval. When Northstar picks a program, Maya connects it to the service. If the company changes vendors, she can withdraw the old program’s access and authorize its replacement.

## One seamless agent lifecycle

A **service agent** represents Northstar’s Invoice Processing Service. The **workload** is the software that does the matching. Agentic Primitives (AP) is designed so the agent keeps its private vault, relationships, current approvals and decision history through each change of software. Each program needs its own permission to act.

**Try the handover.** Choose **Public listing** or **Invitation only**. Select **Proof** to see what accounts payable can verify before a matcher exists. Then try **Connect**, **Pause** and **Replace**. Select the invoice service and the matcher at each step to compare their permissions.

```story
scene: before-workload
```

Northstar illustrates the design. [AP1 Home today](#how-ap1-saves-a-credential-today) shows the working sign-in and vault flow. The option for every party to exchange proof without a website is still a proposal.

[Private discovery](#how-do-you-find-an-agent-with-no-name) · [Credentials and presentations](#how-the-service-proves-its-approval) · [Delegation](#who-can-act-before-the-matcher-is-connected) · [Running software](#what-the-workload-adds) · [Compare products](#how-other-products-support-the-agent-lifecycle) · [Try a trust decision](#agent-trust)

## What exists on the first day

**Who signed in?** Maya. Home checks her sign-in and then checks whether the service account recognizes her as a custodian. An email linked only for access to Home gives her no power to approve changes for the service.

**Who received approval?** The Invoice Processing Service. Northstar’s procurement team signs an **Approved Invoice Processor** credential identifying that service. Maya can approve sharing the proof with accounts payable without disclosing her sign-in address.

**Which software will read the invoice?** Northstar can leave that question open until it selects a matcher. Procurement’s approval of the service gives a future program no automatic access to the company’s invoices.

If Maya goes on leave, Northstar can appoint another custodian through its custody process. The replacement signs in with their own credentials. The service keeps its identity, vault and valid approvals. That continuity is what we mean by **persistent agent identity**.

<details>
<summary>Implementation note · How the agent keeps its identity when custodians change</summary>

AP uses Web3 infrastructure to give each agent an [ERC-4337 smart account](https://eips.ethereum.org/EIPS/eip-4337). For an enrolled email or social sign-in, a shared custody service manages a signing key. Home checks that the agent’s account recognizes the key before accepting a custodian action. Maya can approve a change without handling keys, entering an account address or choosing a network.

The agent’s permanent reference combines a network and an account address. [CAIP-10](https://chainagnostic.org/CAIPs/caip-10) identifies that pair. The [did:pkh method](https://github.com/w3c-ccg/did-pkh/blob/main/did-pkh-method-draft.md) expresses it as a decentralized identifier (DID) for a credential. These two illustrative strings refer to the same agent on OP Mainnet.

```text
eip155:10:0x2222222222222222222222222222222222222222
did:pkh:eip155:10:0x2222222222222222222222222222222222222222
```

The account defines which signatures it accepts and how custody can change. The identifier stays the same through a handover. In the proposed exchange, each party uses `did:pkh` without a separate controller registry. Other systems may use `did:ethr` and record controller or delegate changes in an [Ethereum registry](https://eips.ethereum.org/EIPS/eip-1056).

</details>

## What changes when you connect a resource?

A **resource** is something the agent can use with permission. Shared services already handle sign-in, requests and vault access. The new resource is a program that can match invoices. When Northstar says matching has gone live, it means that specific capability is available.

| Part of the example | What it does |
| --- | --- |
| Northstar · organization agent | Represents the company that owns the service. Procurement approves the service on the company’s behalf. |
| Maya · person agent | Represents the person authorized to manage the service. Her sign-in lets Home check her permissions. |
| Invoice Processing Service · service agent | Holds the service’s identity, profile, credentials and delegations. |
| Accounts payable portal · application | Asks for proof of approval and sends requests to the service. |
| Invoice matcher · workload | Runs the comparison. It must have permission to read the records it needs. |

## How AP1 saves a credential today

Maya’s **person agent** shows how a vault works before there is any invoice software. When she signs in to AP1 Home with a code sent to her inbox, her agent can receive an **Email Verified** credential. A social sign-in alone does not establish that recent mailbox check.

This part of the example follows the current AP1 Home flow. Maya’s email credential belongs in her personal vault. The invoice service has a separate vault for its own credentials.

```story
scene: person-vault
```

| Question | How AP1 answers it |
| --- | --- |
| Who holds the credential? | Maya’s person agent. The signed credential resides in that agent’s private vault. |
| What software saves it? | Home reaches AP1’s shared agent runtime. It verifies the credential and accesses the vault under a grant limited to the permitted records and operations. |
| Must Maya publish a personal web identity? | No. Home already knows where to send the request. AP1 Connect uses its own web identity as issuer. Maya’s agent can hold the credential without publishing one. |

This route requires AP1’s shared services. Maya can use it without running her own server. [How verifiable credentials travel](/writing/how-verifiable-credentials-travel) follows the credential from issuer to verifier.

<details>
<summary>Which parts of AP1 use A2A and MCP?</summary>

**An A2A endpoint is an address for sending requests.** A web DID (`did:web`) identifies a party through a web domain. An Agent Card describes a service, what it offers and where to reach it. Maya can use AP1’s shared service without publishing a personal web DID, Agent Card or A2A endpoint.

For Estate Member and Email Verified, Home sends a request to `/connect/estate-credentials`. Home forwards it to `/session/estate-membership` on the same shared runtime that serves Home’s `/a2a/` routes. The runtime handles the request for the signed-in person’s agent. It uses a scoped grant to reach the vault through the Model Context Protocol (MCP).

These are AP1 session routes. Their location alone does not make every call a standard Agent2Agent (A2A) protocol message. The vault operation needs an authorized route and running infrastructure. It does not look up a personal DID document or Agent Card to locate the vault.

Today the issuer has a `did:web` identity. The person’s agent can use an account-based identifier for the holder proof. If the shared runtime is unavailable, Home cannot fetch the stored copy through this path. The credential can remain in the vault.

</details>

## How do you find an agent with no name?

Northstar may want only its accounts payable team to find the invoice service. Staff can call it “Invoice Processing Service” in their own records without registering that label publicly. A **nameless agent** still has an identity that an invited party can verify.

Northstar decides separately whether to list the service, who may look up its address and which requests it will accept. A stable identifier can still link separate visits. Keeping an agent out of search results does not make a presentation anonymous.

1. **Before the matcher is connected**, Maya shares the profile privately. A signed invitation identifies the service agent, specifies the intended recipient and tells accounts payable where to check for updates. There is no address for submitting an invoice yet.
2. **When the matcher is ready**, Northstar publishes a signed service record for the invited team. It can include that record in a new invitation. Someone already invited can prove they are the intended recipient and retrieve the record through a shared resolver.
3. **When the software moves**, Northstar signs an updated record. The resolver can return it but cannot rewrite its destination. The portal checks the signer, service identity, audience, version, expiry, status and endpoint proof before connecting.
4. **When the relationship ends**, withdraw the discovery grant to stop future lookups. A client might remember the old address. Withdraw any separate grant to use the service, too. The service checks that grant on every call.

**An invitation lets the team find the service. The invoice owner still decides whether the matcher can read invoice 17.**

AP’s [private resolution demonstration](https://agenticprimitives-demo-resolution.pages.dev/) illustrates that boundary on a test network. [How discovery differs from permission to act](/writing/resolution-is-not-authority) explains the design.

## How do you advertise a capability before it can run?

Maya approves a short description for the service profile.

> **Invoice matching · Planned** — Compare invoice quantities and prices against a purchase order. Return any differences for review. Payment is outside the scope of this service.

The profile tells accounts payable what to expect. It can travel with a private invitation or appear in a searchable directory. Northstar can keep its invoices, access credentials and internal procedures private either way.

<details>
<summary>How a directory can list capabilities before an endpoint exists</summary>

A stable capability identifier helps other teams find the same kind of work. Here is one illustrative entry in the profile’s `capabilities` array.

```json
{
  "id": "northstar:matchInvoice",
  "name": "Match invoice to purchase order",
  "description": "Flag differences in quantity or price for review.",
  "tags": ["invoices", "purchase-orders"],
  "inputModes": ["application/json"],
  "outputModes": ["application/json"]
}
```

AP can publish capability IDs in `atl:capabilities`. For a registered name such as `invoices.svc`, the fields `metadataUri` and `metadataHash` locate and authenticate a copy of the approved profile. Verify the owner, registration period and matching content hash. Leave the endpoint and Agent Card fields absent until the matcher can accept requests.

The [ERC-8004 proposal](https://eips.ethereum.org/EIPS/eip-8004) also supports a registration file with no A2A or MCP service. An external registry adapter could publish a reference to the approved profile and its digest. We would mark invoice matching as planned until it can accept requests. Showing a planned capability separately from an available service is our proposed directory policy.

A registration can change hands. Check the registry, registration ID, current owner and signed link to the invoice service. The name alone cannot establish procurement approval.

</details>

## How the service proves its approval

The accounts payable portal asks, “Has procurement approved this service?” Maya can answer before a matcher is installed. In this proposed exchange, the participants can verify the proof without publishing an agent website.

1. **Procurement issues a credential.** Its signed statement identifies Northstar’s Invoice Processing Service as an approved processor. This verifiable credential (VC) stays in the service agent’s vault.
2. **The portal requests proof.** It specifies the fact it needs, the intended recipient, a deadline and a one-time challenge.
3. **Maya approves sharing.** The app uses the saved credential to produce a signed reply for that request. This fresh response is a verifiable presentation (VP).
4. **The portal checks the presentation.** It verifies the service agent’s signature on the VP, checks that the reply addresses this portal and meets the deadline, and accepts the challenge only once.
5. **The portal checks the credential.** It verifies procurement’s signature on the VC, confirms that it trusts procurement to approve this service, and checks the claim, dates, suspension and revocation.

The portal learns that procurement approved this service. Maya keeps her sign-in private. The portal gains no access to the service’s vault, and the matcher still needs permission to read an invoice.

### Procurement changes its signing key

Suppose procurement issues the credential in January and changes its signing key in March. In July the portal checks two different moments. Did procurement’s account accept the signature in January? Does the invoice service’s account accept this new presentation signature today? The portal also needs to know whether procurement has suspended or revoked the credential.

<details>
<summary>How to verify a presentation with no agent website</summary>

In the proposed account-only exchange the issuer, holder and verifier all use `did:pkh`. The [W3C credential data model](https://www.w3.org/TR/vc-data-model-2.0/) supplies the structure. [EIP-712](https://eips.ethereum.org/EIPS/eip-712) specifies the typed data to sign. For a deployed smart account, [ERC-1271](https://eips.ethereum.org/EIPS/eip-1271) lets the verifier check whether the account accepts a signature. Resolving `did:pkh` identifies the account to check. The verifier still has to check the signature against that account.

A timestamped commitment to the signed credential can establish when it existed. The verifier checks the issuer signature against the issuer account’s rules at that finalized block. It uses the holder account’s current rules for the presentation signature. It checks issuer trust and credential status today. The original credential and invoice stay off the public chain.

One candidate uses [Ethereum Attestation Service](https://github.com/ethereum-attestation-service/eas-contracts/blob/master/contracts/EAS.sol) for timestamping and revocation, with separate suspension records. Another batches issuance commitments. The holder carries an inclusion proof and fresh status pages that can be checked against published revocation and suspension lists. The verifier needs to support the issuer’s chosen approach. When status evidence gets too old, the verifier cannot confirm the credential is current.

The strict acceptance test goes beyond ordinary Home sign-in. Remove all agent-specific servers and DNS records, generate a fresh presentation and verify it. This requires an independently available authorized signer, a local copy of the credential, preloaded schemas and trust roots, and current and historical chain state. Email sign-in alone cannot meet that test if its shared services are offline.

</details>

## Who can act before the matcher is connected?

**Authority** comes from delegation and entitlements. A delegation says who may act for an agent and on what terms. An entitlement says what the owner of a resource allows that caller to do.

Maya lets her colleague Jules edit the service profile through March 31. The **caveats** on that delegation limit what Jules can do and for how long. Jules can edit the description, cannot read invoices or pay suppliers, and cannot pass the permission on.

### Can one agent delegate to another?

Suppose Northstar wants a separate audit agent to review the discrepancy. The invoice service can involve that agent only if Northstar has allowed it to delegate the review. In that case it can give the audit agent a narrower task.

> Read the discrepancy report for invoice 17 once, before 5 p.m. today. Report the result to accounts payable. No payment or further delegation is permitted.

The report owner must also allow that agent to read the report. That permission is its **entitlement**. The document service checks both the delegation and the entitlement, enforces the deadline and records the read so the grant cannot be used twice. Without the owner’s permission, it refuses the request.

An audit agent has its own identity and receives a limited assignment. Replacing the software that serves the original agent is a different decision.

## What the workload adds

Northstar connects the invoice matcher. The program identifies itself and Maya authorizes it to act for the invoice service. The purchasing system permits it to look up purchase order 42. The invoice owner separately grants it one read of invoice 17. Now the service can answer a question that its identity and credentials alone could never answer.

| Record | Quantity |
| --- | --- |
| Purchase order 42 | 10 chairs ordered |
| Warehouse receipt | 10 chairs received |
| Invoice 17 | 12 chairs billed |

The matcher compares the invoice with the order and reports **2 extra chairs billed**. Accounts payable can review the difference. The matcher has no permission to pay the supplier.

## How can accounts payable check the service?

| Question | Evidence | What it establishes |
| --- | --- | --- |
| What does the service offer? | Approved profile | Northstar intends it to match invoices with purchase orders. |
| Who approved it? | A credential issued by procurement | This agent is an approved invoice processor. |
| Can this software do the job? | A test with sample documents | The connected version detects a known quantity difference. |
| May it read invoice 17? | An active grant from the invoice owner | The designated matcher may read this specific invoice under the grant’s terms. |

A software change calls for another test. The service’s approval can remain valid if it covers the agent independently of the software.

### How existing products handle that mismatch

[Oracle Fusion Cloud Payables](https://docs.oracle.com/en/cloud/saas/financials/26b/faipp/invoice-tolerances.html) can put an invoice on hold when the quantity billed exceeds the quantity ordered by more than the configured tolerance. With zero extra units allowed, 12 billed against 10 ordered would trigger a hold.

[Microsoft Dynamics 365 Finance](https://learn.microsoft.com/en-us/dynamics365/finance/accounts-payable/accounts-payable-invoice-matching) supports three-way matching. It compares the price with the purchase order and the quantity with the product receipt. In this example, the receipt confirms that only 10 chairs arrived.

Northstar could use an existing matching product. AP’s role in this design is to establish which service Northstar approved, what software is acting for it and which records it may use. The examples describe documented product behavior. We have not tested an AP integration with either product.

### How a partner reaches the service

Northstar can give a partner a private address or publish an **Agent Card** describing the operations currently available and where to send requests. The partner can use the **Agent2Agent (A2A)** protocol to send a task. A partner that requires a web identity can check one for the service. Northstar can update the address when the software moves.

The running program also needs to prove which service it represents. The IETF’s [AI Identity Management System (AIMS) draft](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01) describes how software identifies itself and uses credentials. Procurement’s approval of the service and the program’s permission to act for it can expire independently.

<details>
<summary>Technical walkthrough · Workload identity, web DIDs, Agent Cards and A2A requests</summary>

### Identify the running software

The [AIMS draft on identifiers and credentials](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01#section-6) assigns each participating agent one workload identifier within a trust domain. This is a WIMSE identifier. A SPIFFE ID is one possible form. The workload proves possession of its own key using an expiring credential. The account binding lets the receiver check which Smart Agent that key represents. The key can rotate while the accountable identity stays the same.

### Discover the running service

The invoice service can use the shared runtime without publishing a web DID. If a partner requires a web identity for the service, Northstar can use a stable host. In this illustration the agent uses **did:web:invoices.example**.

| Resource | What a client learns |
| --- | --- |
| `https://invoices.example/.well-known/did.json` | The exact web DID, public verification methods and their purposes, and a link to the Agent Card |
| `https://invoices.example/.well-known/agent-card.json` | Advertised operations, input and output formats, security requirements and current interface URLs |
| `https://invoices.example/api/a2a` | One possible message destination, provided the current card advertises it |

The [web DID method](https://w3c-ccg.github.io/did-method-web/) uses the host to resolve the document. The A2A request path can move independently. The DID document identifies the invoice service, the card advertises the route and the matcher handles the task. To link the web DID to the account, check an account-signed binding for the exact host, name ownership, key role, validity and current custody. A discovery document with no authentication key can still point to a card. It cannot verify a holder signature by itself.

The [A2A Agent Card](https://a2a-protocol.org/latest/specification/) describes the service a client can call. Publish the intersection of what the owner approves and what the runtime actually supports. Invoice matching appears under `skills[]` on the wire. The card’s `capabilities` object describes protocol features such as streaming. Two agents on the same framework can publish different cards because their approved playbooks and installed tools differ.

### Follow a live request

1. **Discover.** The accounts payable portal finds the capability in a registry or through an invitation, verifies the account binding and retrieves the current Agent Card. Its A2A client selects an advertised interface and checks how to authenticate.
2. **Exchange evidence.** A web partner can use [OpenID4VCI](https://openid.net/specs/openid-4-verifiable-credential-issuance-1_0.html) to deliver a credential and [OpenID4VP](https://openid.net/specs/openid-4-verifiable-presentations-1_0.html) to request a fresh presentation. Both parties still need compatible credential formats, proof methods and issuer trust. A2A can carry the task after those checks.
3. **Delegate and enforce.** Maya authorizes the enrolled matcher to act for the invoice service. An authorization server can issue a short-lived OAuth token restricted to the purchase order lookup. [OAuth token exchange](https://www.rfc-editor.org/rfc/rfc8693.html) can carry the distinction between the party represented and the caller acting for it. Each downstream service must enforce its own audience, action and resource limits.
4. **Use the tool.** The agent framework can reach a purchasing tool through the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/specification/latest). The document service checks the invoice owner’s separate grant, records the read and consumes that permission.

These protocols are choices for this example. For the AP implementation and its remaining checks, see [How Agentic Primitives extends the AIMS workload model](/writing/aims-line-by-line) and [Who can read this paper?](/writing/aims-workbench-paper-access).

</details>

<details>
<summary>Credential options · Which identifier does the partner require?</summary>

| Exchange | Issuer of the VC | Subject and holder | What the verifier needs |
| --- | --- | --- | --- |
| AP1 Home today | A `did:web` issuer for Estate Member, Email Verified or Name Registered | The person’s agent, with a `did:pkh` holder proof when sharing | The issuer’s web keys and status information, a fresh holder proof for sharing and the verifier’s trust policy |
| Proposed account only | Procurement issuer’s `did:pkh` | Invoice service’s `did:pkh` | Account-aware proof checks, shared chain state and current status. Even the verifier can use `did:pkh`. |
| Proposed web subject | An issuer the partner accepts | Invoice service’s `did:web` | A credential naming the web subject, a holder signature checked against the DID document’s authentication key and evidence tying it to the correct account when required |

A partner requiring a web issuer and one requiring a web subject are asking for different things. Reuse a credential whenever both policies accept it. When the signed identifier must change, the issuer must approve a separate credential. Keep the variants together privately so withdrawal of the underlying approval reaches both.

Publishing an Agent Card does not change which credential Maya has agreed to share. When a partner insists on a web identifier, the app explains why the existing credential cannot meet the request. Maya decides whether to share another credential.

</details>

## Pause the invoice matcher

Northstar stops sending jobs to the old matcher, withdraws its access and removes its address from the listing or private route. Maya can still show procurement’s approval to accounts payable. A colleague with a current grant can still maintain the profile. The shared vault keeps working.

### Replace the software

The new matcher proves which service it represents and runs a comparison using sample records. Northstar checks that it catches the two extra chairs. Only then does Northstar authorize it for the job and update the service address. The replacement needs a fresh grant even if the old matcher never used its permission.

| What Northstar keeps | What Northstar checks again |
| --- | --- |
| The service identity, vault and history | The replacement program’s identity and its delegation to act for the service |
| Procurement’s current approval of the service | Any approval or test that covered a specific software version |
| Relationships with invited teams | The new address and each team’s current lookup rights |
| The record of the earlier read | Fresh permission from the owner for another read |

If Northstar instead retires the service itself, it withdraws its routes and delegations, asks procurement to revoke the approval and retains the decision records under its retention policy. Stopping a program alone leaves the service in place.

## How other products support the agent lifecycle

Ask a supplier to show what happens when Northstar changes vendors. Can accounts payable still check the original approval while matching is paused? Can it find the replacement privately? Can the old program still open an invoice?

Several products document parts of that handover. These examples reflect published documentation as of December 27, 2026. They describe each product’s scope. The complete Northstar sequence remains an interoperability test for AP.

| What Northstar needs | How other products approach it |
| --- | --- |
| Create an identity before choosing software | [Microsoft Azure](https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview) lets a team create a user-assigned managed identity independently of a resource. [Google Cloud IAM](https://docs.cloud.google.com/iam/docs/service-account-overview) lets a team grant a service account permissions and later [attach it to a resource](https://docs.cloud.google.com/iam/docs/attach-service-accounts). |
| Establish who the agent represents | [cheqd Studio](https://docs.cheqd.io/product/studio/agents/register-agent) lets an organization register an agent and issue a credential stating whom it acts for before adding an A2A address. Its [permissions](https://docs.cheqd.io/product/studio/agents/set-permissions) can limit tools and spending. A spending mandate stays with the designated agent. |
| Show proof while business software changes | [Verana](https://docs.verana.io/docs/understand/identity/vs-agent/) puts identity, credential handling and presentations in a service that runs alongside the business application. That identity service needs to be running to answer requests. |
| Give another agent a smaller assignment | [Credat](https://docs.credat.io/docs/guides/delegation-chains) lets one agent pass a subset of its permissions to another. The receiving service still [enforces business limits](https://docs.credat.io/docs/guides/constraints). [MetaMask](https://github.com/MetaMask/delegation-framework/blob/main/documents/DelegationManager.md) supports advance grants and checks restrictions when someone exercises an account permission. |

For Northstar, the value of **one seamless agent lifecycle** is continuity. Accounts payable can ask the same service to prove its approval before, during and after a change of vendors. The invoice owner can withdraw the old program’s access without undoing that relationship.

<details>
<summary>Compare credential libraries, agent platforms and verification methods</summary>

### Credential libraries and identity platforms

| Project | Supported identifiers and formats | What the evidence covers |
| --- | --- | --- |
| [Veramo](https://veramo.io/docs/api/) | Providers for `did:web`, `did:pkh` and `did:ethr` | Its [EIP-712 VC and VP implementation](https://github.com/decentralized-identity/veramo/blob/ac953d9a28db1faa57266636de7c4ed891bf1b0b/packages/credential-eip712/src/agent/CredentialProviderEIP712.ts) recovers a signing address. A contract account with its own approval rules needs an additional check. |
| [SpruceID SSI](https://docs.rs/ssi-dids/latest/ssi_dids/struct.AnyDidMethod.html) | Web, PKH and Ethereum DID methods | [Credential and presentation tests](https://github.com/spruceid/ssi/blob/b97f88d8562c043b9a5e2b6f80aef265f859b119/crates/dids/methods/pkh/src/lib.rs#L838-L977) exercise Ethereum proofs. Check smart account policy and historical state separately. |
| [Affinidi](https://docs.affinidi.com/products/affinidi-elements/wallets/) | Hosted credentials with web DIDs and separate [PKH](https://docs.rs/affinidi-did-pkh/latest/affinidi_did_pkh/) and [Ethereum](https://docs.rs/affinidi-did-ethr/latest/affinidi_did_ethr/) resolvers | Credential issuance and verification are separate from DID resolution. The cited Ethereum resolver reconstructs the initial document and misses later controller changes. |
| [Crossmint](https://docs.crossmint.com/tokenization/quickstarts/credentials) | Web APIs and blockchain-linked credentials | Its [verification guide](https://docs.crossmint.com/tokenization/verifiable-credentials/integrate/verify-credentials) covers credential checks and associated NFT status. Test a fresh holder VP separately. |

### Agent platforms and trust infrastructure

| Project | What overlaps | A question for the demonstration |
| --- | --- | --- |
| [Microsoft Entra Agent ID](https://learn.microsoft.com/en-us/entra/agent-id/agent-oauth-protocols) | Enterprise agent identities and OAuth flows. [Verified ID](https://learn.microsoft.com/en-us/entra/verified-id/presentation-request-api) separately documents web DID presentation requests. | Can one policy tie the enterprise agent, the presenter and a smart account together? |
| [Agent Commerce Kit](https://github.com/agentcommercekit/ack) | ACK demonstrates service discovery, A2A identity exchange and credentials for agent control and payment receipts. | What ownership proof survives retirement of the endpoint? |
| [Renown](https://www.renown.id/trust) | An account identified by `did:pkh` authorizes a web app’s key with an EIP-712 delegation credential. | Can an independent verifier check an organizational approval after the issuer rotates keys? |
| [0G Agent DNA](https://docs.0g.ai/products/agent-dna) | Agent ownership, an ERC-8004 listing and an execution environment | Which claims cover the account and which cover a particular runtime? |
| [cheqd](https://docs.cheqd.io/product/getting-started/ai-agents) | Agent accreditation, DID trust registries and MCP integration. Its [Credo integration](https://docs.cheqd.io/product/sdk/credo/credentials/anoncreds) supports AnonCreds. | How does the verifier restrict the issuer to the particular qualification it can certify? |
| [Privado ID](https://docs.privado.id/docs/issuer/on-chain-issuer/on-chain-overview/) | Smart-contract issuance and [zero-knowledge query circuits](https://docs.privado.id/docs/verifier/circuits/) | Which facts can the holder prove privately and how is current status checked? |

For a more focused comparison of smart account verification, [Atum’s quote verifier](https://github.com/Atum-Labs/protocol/blob/d4ead2ea622eecb17e7856a1f5686442885c9266/schemas/declarations/FulfillmentQuote/v1/bindings/typescript/signing/src/verify-vp.ts) checks contract signatures for a specific presentation format. [Ferminux’s agent credential verifier](https://github.com/aliasghar89/ferminux/blob/21e1191cf8bfb084c1471ce7b6f6ed3482f1806a/agents/sdk/src/v3/cv.ts#L1152-L1157) also has an ERC-1271 check. These are examples of a particular verification step. They leave the broader question of interoperability open.

Two drafts sharpen the comparison. [ERC-8419](https://eips.ethereum.org/EIPS/eip-8419) distinguishes assertions about identity, controller and software instance and describes a challenge and presentation exchange. [ERC-8434](https://eips.ethereum.org/EIPS/eip-8434) models a dormant address and defines conditions for considering an agent active. Those conditions matter when a directory wants evidence of liveness. The portal can still verify a prior approval while the matcher is paused.

</details>

## Who else supports discovery by invitation?

Credo and ACA-Py use DIDComm to introduce two agents privately. For a team already using A2A, direct exchange of a private Agent Card may be enough. The harder test is what happens six months later when the service moves and one of two partners loses access.

| System | How a partner finds an unlisted agent | What happens when the route changes? |
| --- | --- | --- |
| AP private resolution | A signed invitation binds a discovery grant to the recipient. A first service record is optional. | Present the current grant to refresh the signed record. Remove one partner’s lookup rights independently of task rights. AP demonstrates private resolution on testnet. |
| [Credo](https://credo.js.org/guides/next/protocols/didcomm/connections) | An out-of-band link or QR code starts a DID exchange. A [mediator](https://credo.js.org/guides/protocols/didcomm/mediation) can receive messages for a mobile app with no public address. | The app can reconnect behind the same mediator. A change to the advertised mediator or route needs updated routing information. |
| [ACA-Py](https://aca-py.org/1.6.2/demo/ReusingAConnection/) | A partner can accept an [Aries invitation](https://identity.foundation/aries-rfcs/latest/features/0434-outofband/) and reuse a connection with a resolvable peer DID. | A [peer DID](https://identity.foundation/peer-did-method-spec/) of type 2 embeds its service information. Changing embedded information changes that DID. Connection reuse alone does not refresh an endpoint. |
| [A2A private discovery](https://a2a-protocol.org/latest/topics/agent-discovery/) | A partner receives card information directly or through private configuration. No public directory is necessary. | Use a protected location for a current card or redistribute the configuration. The operator chooses how to withdraw a partner’s access. |
| [Tailscale machine sharing](https://tailscale.com/docs/features/sharing) | An invited user can reach a chosen machine under network access rules. | The network manages reachability. The application still has to identify the agent, verify its approval and authorize the task. |

[DIDComm v2](https://identity.foundation/didcomm-messaging/spec/v2.0/) also describes how to tell a peer about a DID rotation. Switching DIDs, keeping a mobile app reachable through a relay and refreshing a service address for one persistent account solve different problems. Ask a supplier to demonstrate the exact transition you need.

A useful test is to invite two regional accounts payable teams. Move the matcher. Let one team look up the new route and withdraw that permission from the other. Give neither team permission to read a test invoice. The first team should find the service and still be refused the invoice. The second should lose lookup access and be refused the invoice even if it remembers the old address.

## How little can the verifier learn?

Imagine Northstar is comparing several invoice processing services before approving one. For this example, an independent assessor gives each service a data protection rating. Northstar’s shortlist requires a rating of at least 2. One candidate holds a signed credential recording a 3. These are illustrative ratings of the service’s data handling practices. Northstar would still need to assess each software deployment.

Can the candidate prove it qualifies without revealing its identity or exact rating?

**Selective disclosure** lets a holder choose which signed fields to reveal. A **zero-knowledge proof** (ZKP) can establish that a condition is true while keeping the underlying value private. If the credential contains only the number three, revealing the number discloses more than proving it is at least two. If the issuer has already signed an eligible-or-ineligible field, disclosing that one field may be sufficient.

| Presentation choice | What procurement could learn | Important limit |
| --- | --- | --- |
| Proof of approval (VC and VP) | The service’s identity, procurement’s approval and a fresh reply | A stable identifier can link separate visits even without a public name. |
| [SD-JWT](https://www.rfc-editor.org/rfc/rfc9901.html) | Selected signed fields, for example the data protection rating | The verifier sees the selected value. Reusing issuer-signed material can link presentations. |
| [BBS derived proof](https://www.w3.org/TR/vc-di-bbs/) | Selected statements with a fresh derived proof | Revealed identifiers can still link visits. The basic disclosure suite cannot infer a numeric threshold from a hidden value. |
| [AnonCreds](https://anoncreds.github.io/anoncreds-spec/) | A supported numeric comparison, possession of the credential and, when configured, proof of non-revocation | The verifier needs the right credential definition and timely revocation evidence. |
| [OpenAC](https://github.com/ethereum/zkID/blob/main/specs/1-openac/README.md) | The result of a supported rule over hidden claims in a compatible credential | The selected proof profile must support the exact rule. Status and repeat-use controls need separate design. |

### AnonCreds and OpenAC take different paths

**AnonCreds** begins with an issuer and a holder’s app that support its credential format. In the classic scheme a holder can prove knowledge of a hidden secret bound to the credential, selectively reveal attributes and prove supported integer comparisons. An accumulator lets a verifier check non-revocation against a shared registry state. A strict private exchange avoids sending a reusable account or an individual status identifier. A scoped exchange may allow the same verifier to recognize a returning holder.

**OpenAC** can start from a compatible P-256 signed SD-JWT. In the **Prepare** step the app does most of the work of proving the credential is authentic. In the **Show** step it answers a verifier’s question, proving the requested comparison and control of the bound device key for this challenge. The verifier can check the result without receiving the original issuer signature or a public account address.

AP has an OpenAC adapter for supported predicates. The verifier must check that the rule actually evaluated to true, recognize the issuer’s key for that rating and consume the challenge. The raw OpenAC profile leaves revocation and single-use enforcement to the surrounding system. A nonce prevents replay of one response. It doesn’t stop someone from requesting a second challenge.

These are distinct issuance and proof choices. Simply hiding an identifier cannot turn an existing credential into an anonymous proof. AP’s privacy layer needs the matching issuer keys, proof software, claim format and status mechanism. Its AnonCreds and BBS profiles need configured proving and verification backends. The presence of an adapter in the SDK tells us little about which proofs Home can produce today. [Federation and anonymous credentials](/architecture/federation-and-anonymous-credentials) describes the AP approach and the limits of its status checks.

Even a valid private proof can identify someone indirectly. A small group of candidates, a rare qualification, a stable status reference or a network address can connect visits. Asking for a persistent account identifier alongside an anonymous screening proof defeats the purpose of the screening step.

## How the evidence becomes an agentic trust context

An **agentic trust context** is the evidence a decision maker accepts for a particular actor, action, resource and moment. Northstar trusts the assessor to rate data protection, procurement to approve the invoice service and the invoice owner to authorize access. Each decision has a different scope.

Passing private screening leaves a question open. Is the service that procurement later approves the same candidate that qualified? If continuity matters, the parties can use a proof format that links both steps to the same application key. That deliberately connects the two events. Otherwise procurement needs to recheck the rating when it approves the service.

Try the two decisions below. First qualify a candidate privately. Then request access to invoice 17. Select **Proof of approval (VP)** and see why procurement approval alone leaves the invoice locked. With the matcher connected, try granting it one read. The decision changes even though the credential stays the same.

```story
scene: agent-trust
```

For a real read, the document service assembles a short-lived trust context.

| Question | Evidence for this request |
| --- | --- |
| Who is calling? | The matcher identifies itself. The document service checks its current delegation to act for Northstar’s Invoice Processing Service. |
| Who approved the agent? | The portal trusts procurement for this claim. Procurement’s signature was valid at issuance and the credential is still current. |
| Is this the right request? | The service agent’s presentation signature is valid now. The reply is fresh, addressed to this verifier and bound to its one-time challenge. |
| What may happen next? | The invoice owner’s grant covers one read of invoice 17 for comparison with order 42. The document service checks the deadline and whether the read has already been used. Payment is outside the grant. |

Record the decision, policy version, evidence references, time and outcome in a receipt. Keep private claims out of the receipt when a proof result suffices. Recheck the relevant facts when the task resumes or the software changes.

The result for Northstar is easy to explain. **The service was allowed to flag two extra chairs. It was never authorized to pay for them.** After Northstar replaces the matcher, Maya can still show who approved the service, which program caught the discrepancy and why that program could read the invoice. The new program must make its own request.
