# The agent before the workload

**Your agent can hold credentials in its vault, share proof with a partner and delegate authority before you deploy a dedicated workload.** It uses shared services for those tasks. You can connect other resources as you need them.

Maya signs in to AP1 Home with an email code. Her **person agent** can receive an Email Verified credential and store it in its encrypted vault. AP1 already provides the services that make this possible. Maya needs no personal server, public name or website.

Maya also works for a journal. The journal appoints her as **custodian** of a different agent, Meridian. She can manage Meridian’s profile, share proof of its appointment and let an editor maintain the profile. The journal has yet to choose its citation-checking software.

**“Go live” applies to a specific capability.** Citation checking goes live when an authorized editor can send Meridian a bibliography and get results. Meridian’s identity, vault and permissions were already in use.

[Follow a credential into the vault](#how-ap1-saves-a-credential-today) · [Explore the interactive model](#agent-lifecycle) · [Compare private discovery](#who-else-supports-discovery-by-invitation) · [Compare providers](#who-else-connects-web2-and-web3-identity) · [Try a trust decision](#agent-trust)

## How AP1 saves a credential today

Maya can sign in with an email code or a supported social account. For **Email Verified**, the issuer specifically needs evidence that she completed a recent check of that mailbox. A social sign-in by itself gives no such assurance.

```story
scene: person-vault
```

There are three separate questions here.

| Question | How AP1 answers it |
| --- | --- |
| Who holds the credential? | Maya’s person agent. The signed credential resides in that agent’s private vault. |
| What software saves it? | Home reaches AP1’s shared agent runtime. It verifies the credential and accesses the vault under a grant limited to the permitted records and operations. |
| Must Maya publish a personal web identity? | No. Home already knows where to send the request. AP1 Connect uses its own web identity as issuer. Maya’s agent can hold the credential without publishing one. |

**An A2A endpoint is an address for sending requests.** A web DID (`did:web`) identifies a party through a web domain. An Agent Card describes a service, what it offers and where to reach it. Maya can use AP1’s shared service without publishing a personal web DID, Agent Card or A2A endpoint.

<details>
<summary>Which parts of AP1 use A2A and MCP?</summary>

For Estate Member and Email Verified, Home sends a request to `/connect/estate-credentials`. Home forwards it to `/session/estate-membership` on the same shared runtime that serves Home’s `/a2a/` routes. The runtime handles the request for the signed-in person’s agent. It uses a scoped grant to reach the vault through the Model Context Protocol (MCP).

These are AP1 session routes. Their location alone does not make every call a standard Agent2Agent (A2A) protocol message. The vault operation needs an authorized route and running infrastructure. It does not look up a personal DID document or Agent Card to locate the vault.

Today the issuer has a `did:web` identity. The person’s agent can use an account-based identifier for the holder proof. If the shared runtime is unavailable, Home cannot fetch the stored copy through this path. The credential can remain in the vault.

</details>

## What changes when you connect a resource?

A **resource** is something an agent can be authorized to use, such as storage, a catalog or a hosted service. A **workload** is the software running to perform a task. A shared workload already handles vault access. A separate workload can check citations. Either can serve many agents.

Here is what changes for Meridian when the journal adds the citation checker.

| Question | Already available | With the citation checker connected |
| --- | --- | --- |
| Who manages Meridian? | Maya signs in. Home checks her authority as custodian. | Maya retains that role. The software has its own identity and limited permissions. |
| What can Meridian prove? | A publisher can verify that the journal appointed Meridian. | The software must also prove it is authorized to act for Meridian. |
| What can it use? | Its vault holds the appointment. | The citation checker can also query the catalog. Reading a manuscript requires separate permission. |
| How does a partner find it? | An invitation or a directory describes the intended work. | The partner can find a current route for submitting a bibliography. |
| Who can do what? | Maya lets an editor maintain the profile through March 31. | She authorizes the checker to use the catalog. The editor’s permission stays the same. |

This fictional example combines features available in Agentic Primitives (AP) with a proposed way to exchange credentials without a dedicated agent service. [How verifiable credentials travel](/writing/how-verifiable-credentials-travel) describes what AP1 Home does today.

Choose **Public listing** or **Invitation only** in the model. Select a component to inspect it, then connect the citation checker and pause it. Meridian keeps its identity, its vault and its appointment.

```story
scene: before-workload
```

[Agent identity](#what-exists-on-the-first-day) · [Private discovery](#how-do-you-find-an-agent-with-no-name) · [Public capabilities](#how-do-you-advertise-a-capability-before-it-can-run) · [VC and VP](#a-credential-exchange-with-no-web-did) · [Delegation](#who-can-act-before-the-checker-is-connected) · [AIMS and web protocols](#what-the-workload-adds) · [Competitors](#who-else-connects-web2-and-web3-identity) · [Privacy](#how-little-can-the-verifier-learn) · [Trust decision](#how-the-evidence-becomes-an-agentic-trust-context)

## What exists on the first day

**Maya’s sign-in answers “Who is here?”** Her email code verifies access to her inbox. A supported social sign-in verifies her through that provider. Home then checks whether the sign-in is authorized to manage Meridian. An email linked only for access to Home gives her no power to approve changes for the agent.

**Meridian’s identity answers “Who is this about?”** The credential names Meridian as the reviewer. The journal issued it. Maya can approve sharing it. Those are three different roles. The publisher can verify the appointment without learning the email Maya used to sign in.

**The workload answers “What is doing this particular job?”** When the journal connects a citation checker, it gives that software limited authority to act for Meridian. If the journal changes providers, the replacement must establish its own authority.

That is what **persistent agent identity** means here. If Maya goes on leave, the journal can appoint a new custodian through its custody process. The new custodian signs in with their own credentials. Meridian keeps its identifier, private records and any appointments that are still valid.

Maya’s personal credentials stay with her person agent. Meridian’s appointment stays in Meridian’s vault. A change of custodian does not move those records into someone else’s personal vault.

<details>
<summary>How AP keeps the agent’s identity separate from sign-in</summary>

AP gives each Smart Agent an [ERC-4337 smart account](https://eips.ethereum.org/EIPS/eip-4337). For an enrolled email or social sign-in, a shared custody service manages a signing key. Home checks that the agent’s account recognizes the key before accepting a custodian action. Maya can approve a change without handling keys, entering an account address or choosing a network.

The agent’s permanent reference combines a network and an account address. [CAIP-10](https://chainagnostic.org/CAIPs/caip-10) identifies that pair. The [did:pkh method](https://github.com/w3c-ccg/did-pkh/blob/main/did-pkh-method-draft.md) expresses it as a decentralized identifier (DID) for a credential. These two illustrative strings refer to the same agent on OP Mainnet.

```text
eip155:10:0x2222222222222222222222222222222222222222
did:pkh:eip155:10:0x2222222222222222222222222222222222222222
```

The account defines who can authorize an action and how custody can change. The identifier stays the same through an authorized handover. In the proposed exchange, each party uses `did:pkh` without a separate controller registry. Other systems may use `did:ethr` and record controller or delegate changes in an [Ethereum registry](https://eips.ethereum.org/EIPS/eip-1056).

</details>

## How do you find an agent with no name?

Suppose the journal wants a confidential review. Its editors call the agent Meridian in their own vault, but there is no registered name, public directory entry or public Agent Card. A second publisher knows about Meridian because the journal invited it.

A **nameless agent** has no public label. Meridian still has a verifiable identity. The owner chooses separately whether to list it, who may resolve its current service address and which incoming requests to admit. A stable identifier can still link separate visits. Keeping an agent out of search results does not make a presentation anonymous.

1. **Before the checker is connected**, Maya can share an approved capability description privately. A signed invitation identifies Meridian and the intended recipient. It can include a time-limited discovery grant and direct the recipient to a shared resolver for updates. With no running service, the invitation can omit the initial service record. There is no route for submitting a bibliography yet.
2. **When the checker is ready**, an authorized publisher signs a service record with the route, intended audience, expiry, version and key bindings. An invitation sent now can include that record for an immediate first connection. Otherwise the invited party proves it is the intended recipient to get the record from the resolver.
3. **When the service moves**, the publisher signs a newer record for that audience. The resolver can return the record, but cannot rewrite its destination. The recipient checks the signer, target account, audience, sequence, expiry, status and endpoint proof before connecting. A current discovery grant can still work after the move.
4. **When the relationship ends**, withdraw the discovery grant to stop future lookups. A peer might remember the old URL. Revoke access independently and check it at the service on every call.

**The invitation lets the publisher find Meridian. Reading a manuscript requires separate permission.** A valid invitation can lead to an authenticated service that refuses every operation. AP’s [private resolution demonstration](https://agenticprimitives-demo-resolution.pages.dev/) illustrates that boundary on a test network. [How resolution and authority differ](/writing/resolution-is-not-authority) explains the design.

## How do you advertise a capability before it can run?

Suppose a second journal wants to find a candidate for citation checking. We can give it a useful answer long before we can give it an endpoint.

Maya approves a short **agent profile**. “Meridian checks citations against the journal catalog. Send a list of references and expect a list of matching records.” She marks it as planned. Other editors can find Meridian and ask about its appointment. They can see that it is too early to send a job.

The same description can travel privately with an invitation or appear in a searchable directory. The journal can keep its instructions, access credentials and editorial policy private either way.

<details>
<summary>How a directory can list capabilities before an endpoint exists</summary>

A stable capability identifier helps other publishers find the same type of work. This example shows one entry in the profile’s `capabilities` array.

```json
{
  "id": "journal:checkCitations",
  "name": "Check citations",
  "description": "Match references against the journal catalog.",
  "tags": ["citations", "catalog"],
  "inputModes": ["application/json"],
  "outputModes": ["application/json"]
}
```

AP can publish the capability IDs in `atl:capabilities`. For a registered name such as `meridian.svc`, the fields `metadataUri` and `metadataHash` locate and authenticate a copy of the approved profile. Verify the owner, registration period and matching content hash. Leave the endpoint and Agent Card fields absent until there is a real service to describe.

The [ERC-8004 proposal](https://eips.ethereum.org/EIPS/eip-8004) also supports a registration file with no A2A or MCP service. An external registry adapter could publish a reference to the approved profile and its digest. We would mark the listing inactive until launch. Showing a planned capability separately from an available service is our proposed directory policy.

A registration can change hands. Verify the registry, registration ID, current owner and the signed link to Meridian. A name or token number alone cannot establish that the journal appointed this agent.

</details>

## A claim, an appointment and a live test

Each answers a different question.

| Question | Evidence | What it establishes |
| --- | --- | --- |
| What does Meridian offer? | Owner-approved profile | The owner declares citation checking. |
| Who recognizes Meridian? | Journal-issued verifiable credential | The journal appointed Meridian under a particular policy. |
| Can it do the work today? | A live interface and a successful test against a known bibliography | The current deployment passed that test. |
| May it read this manuscript? | A current, limited grant checked by the document service | This particular access is allowed. |

The appointment can survive a new deployment. A performance result about a particular model and catalog version needs a new test when either changes.

## A credential exchange with no web DID

A publisher asks Maya, “Can you show us that your journal appointed Meridian?” Maya can answer without starting a citation checker. In this proposed exchange, the publisher can verify the answer even if Meridian has never had a website.

1. **The journal issues a credential.** It signs a statement appointing Meridian as a reviewer. That statement is a verifiable credential (VC). It stays in Meridian’s private vault.
2. **The publisher asks for evidence.** It sends a request that identifies the publisher, the fact it needs, a deadline and a one-time challenge. Maya receives it through an agreed private channel.
3. **Maya approves sharing.** She checks the recipient and the information requested. With her approval, the app uses Meridian’s credential to prepare a reply signed for that request. This fresh response is a verifiable presentation (VP).
4. **The publisher verifies the reply.** It checks whether it trusts the journal to appoint reviewers, whether the appointment is still valid and whether the reply was authorized for Meridian. It accepts the challenge once.

The publisher now has evidence about Meridian. It has no need for Maya’s sign-in code, and it still has no permission to read a manuscript.

### The journal changes its signing keys

Imagine the journal issues the appointment in January and replaces its signing key in March. In July the publisher needs to check two different moments. Did the journal authorize the appointment in January? Can Meridian present it today, and has the journal suspended or revoked it since then?

<details>
<summary>How to verify a presentation with no agent website</summary>

In the proposed account-only exchange the issuer, holder and verifier all use `did:pkh`. The [W3C credential data model](https://www.w3.org/TR/vc-data-model-2.0/) supplies the structure. [EIP-712](https://eips.ethereum.org/EIPS/eip-712) specifies the typed data to sign. For a deployed smart account, [ERC-1271](https://eips.ethereum.org/EIPS/eip-1271) lets the verifier check whether the account accepts a signature. Resolving the DID alone cannot establish that authority.

A timestamped commitment to the signed credential can establish when it existed. The verifier uses historical chain evidence to check the issuer at that finalized block. It checks the holder’s authority, issuer trust, suspension and permanent revocation today. The credential and manuscript stay private.

One candidate uses [Ethereum Attestation Service](https://github.com/ethereum-attestation-service/eas-contracts/blob/master/contracts/EAS.sol) for timestamping and revocation, with separate suspension records. Another batches issuance commitments. The holder carries an inclusion proof and fresh status pages that can be checked against published revocation and suspension lists. The verifier needs to support the issuer’s chosen approach. When status evidence gets too old, it must withhold access.

The strict acceptance test goes beyond ordinary Home sign-in. Remove all agent-specific servers and DNS records, generate a fresh presentation and verify it. This requires an independently available authorized signer, a local copy of the credential, preloaded schemas and trust roots, and current and historical chain state. Email sign-in alone cannot meet that test if its shared services are offline.

</details>

## Who can act before the checker is connected?

Maya authorizes another editor, Jules, to maintain Meridian’s profile. This limited permission is a **delegation**. The editor may update the citation-checking profile through March 31. The grant excludes reading manuscripts, changing custody and passing the permission to anyone else. When Jules submits a change, the profile service checks who is asking, what Maya allowed and whether the permission is still current.

The journal can also give Meridian a standing assignment to review bibliographies. **The appointment credential records the role. A delegation specifies who may exercise which powers.** Until there is a workload key to enroll, the journal can define limits for a future service and leave that service without access. The editor’s authority to edit a profile never passes automatically to the software.

## What the workload adds

The journal selects a citation checker, Maya approves catalog access and the team tests a sample bibliography. For the first time, another publisher can send Meridian a task and receive results. The journal’s original appointment still applies.

The IETF’s [AI Identity Management System (AIMS) draft](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01) addresses how the running software identifies itself and what it may do. The Agent2Agent (A2A) protocol describes how a client finds a service and exchanges messages with it. AP ties those interactions back to Meridian’s persistent identity.

### Bind the running software to the account

The [AIMS draft on identifiers and credentials](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01#section-6) assigns each participating agent one workload identifier within a trust domain. This is a WIMSE identifier. A SPIFFE ID is one possible form. The workload proves possession of its own key using an expiring credential. The account binding lets the receiver check which Smart Agent that key represents. The key can rotate while the accountable identity stays the same.

These checks answer two separate questions. The workload credential authenticates the caller. The reviewer VC establishes what the journal says about Meridian. Either can expire while the other remains valid.

### Discover the running service

Meridian can use the shared runtime without publishing a web DID. A partner might still require a web identity for Meridian itself. In that case the journal can publish a stable host. In this example the agent uses **did:web:meridian.example**. Its two discovery resources share that host.

| Resource | What a client learns |
| --- | --- |
| `https://meridian.example/.well-known/did.json` | The exact web DID, authorized public verification methods for the roles offered, and a link to the Agent Card |
| `https://meridian.example/.well-known/agent-card.json` | The advertised operations, input and output formats, security requirements and current interface URLs |
| `https://meridian.example/api/a2a` | One possible message destination, provided the current card advertises it |

The [web DID method](https://w3c-ccg.github.io/did-method-web/) uses the host to resolve the document. The A2A request path can move independently. The DID document identifies Meridian, the card advertises the route and the workload handles the task. To link the web DID to the account, check an account-signed binding for the exact host, name ownership, key role, validity and current custody. A discovery document with no authentication key can still point to a card. It cannot verify a holder signature by itself.

The [A2A Agent Card](https://a2a-protocol.org/latest/specification/) describes the service a client can call. Publish the intersection of what the owner approves and what the runtime actually supports. Citation checking appears under `skills[]` on the wire. The card’s `capabilities` object describes protocol features such as streaming. Two agents on the same framework can publish different cards because their approved playbooks and installed tools differ.

### Follow a live request

1. **Discover.** Another editor finds the capability in a registry or through an invitation, verifies the account binding and retrieves the current Agent Card. Its A2A client selects an advertised interface and checks how to authenticate.
2. **Exchange evidence.** A web partner can use [OpenID4VCI](https://openid.net/specs/openid-4-verifiable-credential-issuance-1_0.html) to deliver a credential and [OpenID4VP](https://openid.net/specs/openid-4-verifiable-presentations-1_0.html) to request a fresh presentation. Both parties still need compatible credential formats, proof methods and issuer trust. A2A can carry the task after those checks.
3. **Delegate and enforce.** Maya authorizes the enrolled workload to act for Meridian on this review. An authorization server can issue a short-lived OAuth token restricted to the catalog. [OAuth token exchange](https://www.rfc-editor.org/rfc/rfc8693.html) can carry the distinction between the party represented and the caller acting for it. Each downstream service must enforce its own audience, action and resource limits.
4. **Use the tool.** The agent framework can reach a catalog tool through the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/specification/latest). Permission to query citations leaves the manuscript locked. The document service requires the owner’s separate grant, records the result and stops accepting withdrawn authority.

This is one integration design. AIMS does not require a blockchain, a web DID, an Agent Card or these particular credential protocols. For the AP implementation and its remaining checks, see [How Agentic Primitives extends the AIMS workload model](/writing/aims-line-by-line) and [Who can read this paper?](/writing/aims-workbench-paper-access).

### Which identifier does the partner require?

| Exchange | Issuer of the VC | Subject and holder | What the verifier needs |
| --- | --- | --- | --- |
| AP1 Home today | A `did:web` issuer for Estate Member, Email Verified or Name Registered | The person’s agent, with a `did:pkh` holder proof when sharing | The issuer’s web keys and status information, a fresh holder proof for sharing and the verifier’s trust policy |
| Proposed account only | Journal’s `did:pkh` | Meridian’s `did:pkh` | Account-aware proof checks, shared chain state and current status. Even the verifier can use `did:pkh`. |
| Proposed web subject | An issuer the partner accepts | Meridian’s `did:web` | A credential naming the web subject, a holder proof authorized by that DID and evidence tying it to the correct account when required |

A partner requiring a web issuer and one requiring a web subject are asking for different things. Reuse a credential whenever both policies accept it. When the signed identifier must change, the issuer must approve a separate credential. Keep the variants together privately so withdrawal of the underlying appointment reaches both.

Publishing an Agent Card does not change which credential Maya has agreed to share. When a partner insists on a web identifier, the app explains why the existing credential cannot meet the request. Maya decides whether to share another credential.

## Pause the citation checker

Withdraw the checker’s authority, stop routing citation requests to it and update its listing or private service record. The shared vault service can keep running. Meridian keeps its identity, records and any permissions that are still valid. Jules may still update the profile within the original limits. A replacement workload must prove control of its own key and obtain any grants tied to that key. If the journal still recognizes Meridian, the appointment can remain valid. If the journal withdraws the appointment, revocation must reach every applicable credential even if a server is still answering.

That gives the editor a precise answer on the day of a migration. **Meridian is still an approved reviewer. Its vault is available. Citation checking is paused.** The journal can bring a new implementation online, test it and publish its new route without creating a new reviewer.

## Who else supports discovery by invitation?

**Credo and ACA-Py are the closest comparisons for introducing two agents privately.** They implement DIDComm connections. For a team already using A2A, direct exchange of a private Agent Card may be enough. The harder test is what happens six months later when the service moves and one of two partners loses access.

| System | How a partner finds an unlisted agent | What happens when the route changes? |
| --- | --- | --- |
| AP private resolution | A signed invitation binds a discovery grant to the recipient. A first service record is optional. | Present the current grant to refresh the signed record. Remove one partner’s lookup rights independently of task rights. AP demonstrates private resolution on testnet. |
| [Credo](https://credo.js.org/guides/next/protocols/didcomm/connections) | An out-of-band link or QR code starts a DID exchange. A [mediator](https://credo.js.org/guides/protocols/didcomm/mediation) can receive messages for a mobile app with no public address. | The app can reconnect behind the same mediator. A change to the advertised mediator or route needs updated routing information. |
| [ACA-Py](https://aca-py.org/1.6.2/demo/ReusingAConnection/) | A partner can accept an [Aries invitation](https://identity.foundation/aries-rfcs/latest/features/0434-outofband/) and reuse a connection with a resolvable peer DID. | A [peer DID](https://identity.foundation/peer-did-method-spec/) of type 2 embeds its service information. Changing embedded information changes that DID. Connection reuse alone does not refresh an endpoint. |
| [A2A private discovery](https://a2a-protocol.org/latest/topics/agent-discovery/) | A partner receives card information directly or through private configuration. No public directory is necessary. | Use a protected location for a current card or redistribute the configuration. The operator chooses how to withdraw a partner’s access. |
| [Tailscale machine sharing](https://tailscale.com/docs/features/sharing) | An invited user can reach a chosen machine under network access rules. | The network manages reachability. The application still has to identify the agent, verify its appointment and authorize the task. |

[DIDComm v2](https://identity.foundation/didcomm-messaging/spec/v2.0/) also describes how to tell a peer about a DID rotation. Switching DIDs, keeping a mobile app reachable through a relay and refreshing a service address for one persistent account solve different problems. Ask a supplier to demonstrate the exact transition you need.

For Meridian the test is concrete. Invite two publishers. Move the service. Let one discover the new route and withdraw the other’s grant. Give neither publisher permission to read the paper. The first must find Meridian and still be refused the manuscript. The second must lose lookup access and be refused even if it has cached the address.

## Who else connects Web2 and Web3 identity?

A useful test for any supplier is to bring three artifacts to the demonstration. Bring a web DID and a working Agent Card. Bring a credential issued to a blockchain account. Then bring a fresh presentation made after the original service has shut down. Ask which of the three the product can independently verify.

**Veramo and SpruceID SSI are the closest starting points for a team that needs both web and Ethereum DID methods in a credential library.** An agent framework has a different job. It discovers a service, dispatches work and enforces access to tools. For A2A exchanges, Agent Commerce Kit is a useful reference. For a web app with delegated authority, compare Renown. Neither a web API nor an Ethereum integration alone establishes support for both DID methods.

The comparison below reflects public documentation and the linked implementations as of December 27, 2026. Each row describes the scope supported by the source. A library example establishes less than a production interoperability test.

### Credential libraries and identity platforms

| Project | Web and blockchain identity | What the evidence covers |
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
| [Renown](https://www.renown.id/trust) | An account identified by `did:pkh` authorizes a web app’s key with an EIP-712 delegation credential. | Can an independent verifier check an institutional appointment after the issuer rotates keys? |
| [0G Agent DNA](https://docs.0g.ai/products/agent-dna) | Agent ownership, an ERC-8004 listing and an execution environment | Which claims cover the account and which cover a particular runtime? |
| [cheqd](https://docs.cheqd.io/product/getting-started/ai-agents) | Agent accreditation, DID trust registries and MCP integration. Its [Credo integration](https://docs.cheqd.io/product/sdk/credo/credentials/anoncreds) supports AnonCreds. | How does the verifier restrict the issuer to the particular qualification it can certify? |
| [Privado ID](https://docs.privado.id/docs/issuer/on-chain-issuer/on-chain-overview/) | Smart-contract issuance and [zero-knowledge query circuits](https://docs.privado.id/docs/verifier/circuits/) | Which facts can the holder prove privately and how is current status checked? |

For a more focused comparison of smart account verification, [Atum’s quote verifier](https://github.com/Atum-Labs/protocol/blob/d4ead2ea622eecb17e7856a1f5686442885c9266/schemas/declarations/FulfillmentQuote/v1/bindings/typescript/signing/src/verify-vp.ts) checks contract signatures for a specific presentation format. [Ferminux’s agent credential verifier](https://github.com/aliasghar89/ferminux/blob/21e1191cf8bfb084c1471ce7b6f6ed3482f1806a/agents/sdk/src/v3/cv.ts#L1152-L1157) also has an ERC-1271 check. These are examples of a particular verification step. They leave the broader question of interoperability open.

Two drafts sharpen the comparison. [ERC-8419](https://eips.ethereum.org/EIPS/eip-8419) distinguishes assertions about identity, controller and software instance and describes a challenge and presentation exchange. [ERC-8434](https://eips.ethereum.org/EIPS/eip-8434) models a dormant address and defines conditions for considering an agent active. Those conditions matter when a directory wants evidence of liveness. An editor verifying an earlier appointment has a different need.

**AP connects these decisions across the lifetime of one agent.** The same reviewer can be discoverable before the checker is connected, privately prove a qualification, accept work through a conventional web framework and retain its appointment through a service move. A check against today’s account state answers who can present now. The separate historical check answers who could issue then. Demonstrating that entire sequence across independent implementations is the test we still owe.

## How little can the verifier learn?

Before assigning a paper, an editor asks whether a reviewer has completed at least two levels of training. The training provider has signed a credential recording level three. At this stage the editor has no reason to collect the reviewer’s name, account address or exact level.

**Selective disclosure** lets a holder choose which signed fields to reveal. A **zero-knowledge proof** (ZKP) can establish that a condition is true while keeping the underlying value private. If the credential contains only the number three, revealing the number discloses more than proving it is at least two. If the issuer has already signed an eligible-or-ineligible field, disclosing that one field may be sufficient.

| Presentation choice | What the editor could learn | Important limit |
| --- | --- | --- |
| Proof of appointment (VC and VP) | Meridian’s identity, the journal’s signed claims and a fresh response | A stable identifier can link separate visits even without a public name. |
| [SD-JWT](https://www.rfc-editor.org/rfc/rfc9901.html) | Selected signed fields, for example the training level | The verifier sees the selected value. Reusing issuer-signed material can link presentations. |
| [BBS derived proof](https://www.w3.org/TR/vc-di-bbs/) | Selected statements with a fresh derived proof | Revealed identifiers can still link visits. The basic disclosure suite cannot infer a numeric threshold from a hidden value. |
| [AnonCreds](https://anoncreds.github.io/anoncreds-spec/) | A supported numeric comparison, possession of the credential and, when configured, proof of non-revocation | The verifier needs the right credential definition and timely revocation evidence. |
| [OpenAC](https://github.com/ethereum/zkID/blob/main/specs/1-openac/README.md) | The result of a supported rule over hidden claims in a compatible credential | The selected proof profile must support the exact rule. Status and repeat-use controls need separate design. |

### AnonCreds and OpenAC take different paths

**AnonCreds** begins with an issuer and a holder’s app that support its credential format. In the classic scheme a holder can prove knowledge of a hidden secret bound to the credential, selectively reveal attributes and prove supported integer comparisons. An accumulator lets a verifier check non-revocation against a shared registry state. A strict private exchange avoids sending a reusable account or an individual status identifier. A scoped exchange may allow the same verifier to recognize a returning holder.

**OpenAC** can start from a compatible P-256 signed SD-JWT. In the **Prepare** step the app does most of the work of proving the credential is authentic. In the **Show** step it answers a verifier’s question, proving the requested comparison and control of the bound device key for this challenge. The editor can check the result without receiving the original issuer signature or a public account address.

AP has an OpenAC adapter for supported predicates. The verifier must check that the rule actually evaluated to true, recognize the issuer’s key for that type of training and consume the challenge. The raw OpenAC profile leaves revocation and single-use enforcement to the surrounding system. A nonce prevents replay of one response. It doesn’t stop someone from requesting a second challenge.

These are distinct issuance and proof choices. Simply hiding an identifier cannot turn an existing credential into an anonymous proof. AP’s privacy layer needs the matching issuer keys, proof software, claim format and status mechanism. Its AnonCreds and BBS profiles need configured proving and verification backends. The presence of an adapter in the SDK tells us little about which proofs Home can produce today. [Federation and anonymous credentials](/architecture/federation-and-anonymous-credentials) describes the AP approach and the limits of its status checks.

Even a valid private proof can identify someone indirectly. A tiny reviewer pool, a rare qualification, a stable status reference or a network address can connect visits. Asking for a persistent account identifier alongside an anonymous screening proof defeats the purpose of the screening step.

## How the evidence becomes an agentic trust context

An **agentic trust context** is the evidence a decision maker accepts for a particular actor, action, resource and moment. An invitation explains how the caller found the service. The journal can trust a training provider to certify qualifications, an editorial board to appoint reviewers, and the manuscript owner to grant access. Each has a different scope.

**Private screening and appointment are independent decisions.** A passing anonymous proof does not establish that Meridian was the applicant. If the board needs continuity, it can ask the applicant to prove control of the same one-time application key during both steps, using a proof format that binds that key. That deliberately links the two events. Without that agreement, the board must check the qualification again at appointment.

Try the two decisions below. Screening asks only for a qualification. Reading manuscript 17 requires an identified appointee and a grant for that exact resource. Change one condition and watch which decision changes.

```story
scene: agent-trust
```

For the actual read, the document service assembles a short-lived trust context from several sources.

| Question at the document service | Evidence for this request |
| --- | --- |
| Who is calling and for whom? | The current workload authenticates with its own key. Meridian has delegated this task to that key. |
| Who vouches for the role? | A journal the editor recognizes for reviewer appointments issued the VC. Its signing authority checks out at issuance. |
| What is still true? | Meridian’s reply answered this verifier’s challenge on time. The appointment is current, the workload is approved and the delegation remains valid. |
| What may happen next? | The owner’s grant covers a single read of manuscript 17 for citation checking before the deadline. Sending the paper to another service would require separate authority. |

Record the decision, policy version, evidence references, time and outcome in a receipt. Keep private claims out of the receipt when a proof result suffices. Recheck the relevant facts when the task resumes or the workload changes.

Maya’s sign-in established who could approve the work. Meridian’s credential established which reviewer the journal appointed. The owner’s grant lets a particular service read **one manuscript for one review**.

If Maya signs out, Meridian still exists. If the journal retires the software and withdraws its permission, the old service loses access. A replacement can serve the same agent once authorized.
