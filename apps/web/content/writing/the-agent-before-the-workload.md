# The agent before the workload

**An agent can have an identity, hold credentials, appear in a directory and receive delegated authority before it has a server.** Once software starts acting for that agent, the receiving service needs to verify one more thing. Is this particular workload allowed to act for this agent on this request?

Imagine a journal appoints Meridian to check citations. Meridian can be a private label known only to the editors. An invited publisher can find the agent without a registered name or public listing. They haven’t chosen a model, a hosting provider or even an agent framework. They can establish Meridian’s identity and authority today, then decide where to run it later.

[Explore the interactive model](#agent-lifecycle) · [Compare private discovery](#who-else-supports-discovery-by-invitation) · [Compare providers](#who-else-connects-web2-and-web3-identity) · [Try a trust decision](#agent-trust)

## One agent, before and after deployment

| What we establish | Before deployment · Web3 account | Once deployed · Web service |
| --- | --- | --- |
| Agent identity | Give Meridian a Smart Agent account, a custodian, recovery rules and a private vault. | Enroll the workload’s key and prove which account it serves. Give the caller a workload identity and expiring credentials. |
| Decentralized identifier (DID) | Use `did:pkh` to name the account by chain and address. | Keep the account DID. Add a stable `did:web` identity for partners who require one. |
| Verifiable credentials and presentations (VCs and VPs) | The journal signs the appointment. A steward can present it from a wallet in response to a challenge. | The agent can exchange evidence over web protocols. A partner can ask for a web issuer or holder. |
| Agent discovery | Share a profile by invitation, or publish it through an AP name or ERC-8004. | An invited peer can resolve a private route. An Agent2Agent (A2A) client can read a public or privately shared Agent Card. |
| Delegation | Authorize an existing delegate to maintain the profile. Set the limits of future work. | Bind a specific workload key to a narrow grant. Enforce the limits on each tool and resource request. |

The proposed account-only path covers everything up to deployment. Going live adds the running software and the controls described by the IETF’s [AI Identity Management System (AIMS) draft](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01). AIMS addresses workload identity and authorization. A2A describes how agents advertise services and exchange messages. AP connects the two through a persistent account.

Choose **Public listing** or **Invitation only** in the model. Select a component to inspect it, then go live and pause the service. Watch what changes in discovery while the account stays the same.

```story
scene: before-workload
```

Meridian is fictional. The walkthrough combines existing Agentic Primitives building blocks with a proposed account-only credential exchange. [How verifiable credentials travel](/writing/how-verifiable-credentials-travel) describes the current AP1 Home flow, which uses web issuers.

[Agent identity](#what-exists-on-the-first-day) · [Private discovery](#how-do-you-find-an-agent-with-no-name) · [Public capabilities](#how-do-you-advertise-a-capability-before-it-can-run) · [VC and VP](#a-credential-exchange-with-no-web-did) · [Delegation](#who-can-act-before-there-is-a-workload) · [AIMS and web protocols](#what-the-workload-adds) · [Competitors](#who-else-connects-web2-and-web3-identity) · [Privacy](#how-little-can-the-verifier-learn) · [Trust decision](#how-the-evidence-becomes-an-agentic-trust-context)

## What exists on the first day

In Agentic Primitives, a **Smart Agent** is a persistent account on a particular chain. The journal gives Meridian its own account, separate from the journal’s account and the editor’s personal account. A steward controls it under rules for custody and recovery. The account can hold assets, authorize signatures and delegate specific rights. A vault holds private records.

To identify Meridian we use a chain and an account address together. A [CAIP-10 identifier](https://chainagnostic.org/CAIPs/caip-10) names that pair. The [did:pkh method](https://github.com/w3c-ccg/did-pkh/blob/main/did-pkh-method-draft.md) lets the same pair appear as a decentralized identifier in a credential. These two example strings describe one account.

```text
eip155:10:0x2222222222222222222222222222222222222222
did:pkh:eip155:10:0x2222222222222222222222222222222222222222
```

Here 10 identifies OP Mainnet. The address is illustrative. The same address on a different chain would identify a different account.

An [ERC-4337 smart account](https://eips.ethereum.org/EIPS/eip-4337) can define its own control and recovery rules. The DID identifies the account. Its contract decides which signatures are acceptable. A separate `did:ethr` profile can use [Ethereum registry records](https://eips.ethereum.org/EIPS/eip-1056) for controller and delegate changes. Our account-only path starts with `did:pkh` and needs no second controller registry.

A **workload** is the software that takes a request, runs a playbook and uses tools. Before Meridian has one, a steward can approve a signature through a wallet or an authorized client. The client runs when needed. Nothing has to listen for requests at a Meridian URL. In our service lifecycle, Meridian is still being provisioned.

## How do you find an agent with no name?

Suppose the journal wants a confidential review. Its editors call the agent Meridian in their own vault, but there is no registered name, public directory entry or public Agent Card. A second publisher knows about Meridian because the journal invited it.

A **nameless agent** has no public label. It still has an account. The owner chooses separately whether to list it, who may resolve its current service address and which incoming requests to admit. A public blockchain address can still link transactions. Keeping an agent out of search results does not make a presentation anonymous.

1. **Before deployment**, the steward can share an approved capability description privately. A signed invitation can identify the target account and intended recipient, include a time-limited discovery grant and tell the recipient where to request updates. That place can be a shared resolver. With no running service, the invitation can omit the initial service record. There is no A2A address to call yet.
2. **When the workload is ready**, an authorized publisher signs a service record with the route, intended audience, expiry, version and key bindings. An invitation sent now can include that record for an immediate first connection. Otherwise the invited party proves control of the recipient account to obtain it from the resolver.
3. **When the service moves**, the publisher signs a newer record for that audience. The resolver can return the record, but cannot rewrite its destination. The recipient checks the signer, target account, audience, sequence, expiry, status and endpoint proof before connecting. A current discovery grant can still work after the move.
4. **When the relationship ends**, withdraw the discovery grant to stop future lookups. A peer might remember the old URL. Revoke access independently and check it at the service on every call.

**Finding Meridian earns the publisher zero manuscript reads.** A valid invitation can lead to an authenticated service that refuses every operation. AP’s [private resolution demonstration](https://agenticprimitives-demo-resolution.pages.dev/) illustrates that boundary on a test network. [How resolution and authority differ](/writing/resolution-is-not-authority) explains the design.

## How do you advertise a capability before it can run?

Suppose a second journal wants to find a candidate for citation checking. We can give it a useful answer long before we can give it an endpoint.

Start with the **agent profile**. It holds the owner’s description of a capability, its stable identifier and the forms of input and output it handles. Here is an illustrative entry from the profile’s `capabilities` array.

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

The journal defines the example identifier. An agreed vocabulary gives other publishers a way to recognize the same task. A search engine can index the public identifier. The private playbook can specify catalog access, instructions and editorial policy that a stranger has no reason to see. The vault keeps the access credentials.

For public discovery, the owner can make that description available in three places. A private reviewer can share the same description directly and skip public registration altogether.

| Where a reader looks | What the owner can publish | What the reader checks |
| --- | --- | --- |
| Smart Agent profile | The public capability IDs and a versioned profile | Which account approved the description and which version is current |
| AP name metadata | A name such as `meridian.svc`, the account, a profile location and a content hash | Current owner, registration epoch and a match between the retrieved profile and the recorded hash |
| An external Web3 registry | A registration pointing to the same approved public description | Registry chain, contract, registration ID, current control and its signed link to Meridian |

In AP, `atl:capabilities` can carry the public IDs. The name’s `metadataUri` and `metadataHash` let a reader locate and check the profile separately from the A2A card. Leave the A2A endpoint, card URI and card digest absent until there is a service to publish. A profile hash lets someone check a copy they obtain. Someone still has to make that copy available.

### Where ERC-8004 fits

The [ERC-8004 proposal](https://eips.ethereum.org/EIPS/eip-8004) gives an agent a registration in an identity registry. Its registration file can be addressed by an IPFS URI or embedded in a data URI. It can describe the agent without listing an A2A or MCP service. The registry also supports extra metadata.

For Meridian, we would publish a reference to the approved profile and its digest through a registry adapter. We would leave the services list empty and mark the listing inactive while there is no workload. A directory can show Meridian under **declared capabilities** and exclude it from **available now**. That filtering rule is our proposed directory policy. Other registries and search engines may interpret the metadata differently.

A registration can change hands. A reader needs to check its current owner and the Smart Agent’s binding to that registration. A matching name, a positive review or a token number alone would be poor evidence that the journal appointed this account. The same check applies if a second registry lists Meridian.

## A claim, an appointment and a live test

Each answers a different question.

| Question | Evidence | What it establishes |
| --- | --- | --- |
| What does Meridian offer? | Owner-approved profile | The owner declares citation checking. |
| Who recognizes Meridian? | Journal-issued verifiable credential | The journal appointed this account under a particular policy. |
| Can it do the work today? | A live interface and a successful test against a known bibliography | The current deployment passed that test. |
| May it read this manuscript? | A current, limited grant checked by the document service | This particular access is allowed. |

The appointment can survive a new deployment. A performance result about a particular model and catalog version needs a new test when either changes.

## A credential exchange with no web DID

A **verifiable credential** (VC) is the journal’s signed statement about Meridian. A **verifiable presentation** (VP) is Meridian’s fresh response to a particular verifier. In the proposed account-only exchange, all three parties use `did:pkh`. None needs to publish a DID document on a website.

1. **The journal issues.** Its account authorizes an Approved Reviewer credential naming Meridian’s account. Meridian saves the signed credential and supporting evidence in its vault. The issuer retains its decision and status record.
2. **A second journal asks.** Its verifier signs a request naming the claim, recipient, one-time challenge and deadline. An editor can carry the request between wallets over an agreed private channel.
3. **Meridian presents.** Its steward reviews what will be shared. A wallet retrieves the credential and obtains a short-lived account signature covering the presentation, verifier, challenge and original request.
4. **The verifier checks.** It verifies the journal’s authority, the original credential, current status and Meridian’s fresh proof of control. It accepts the challenge once. A copied VC cannot answer a new challenge by itself.

The [W3C credential data model](https://www.w3.org/TR/vc-data-model-2.0/) provides the structure. Our proposed profile uses [EIP-712](https://eips.ethereum.org/EIPS/eip-712) to define the exact typed data being signed. For a deployed smart account, [ERC-1271](https://eips.ethereum.org/EIPS/eip-1271) lets the verifier ask the account contract whether it accepts the signature. A wallet that recognizes the DID may still need an adapter to check this proof.

### The journal changes its signing keys

Imagine the journal issues in January, rotates its controller in March and receives a verification request in July. Checking January’s signature only against July’s controller could reject a genuine appointment.

Our design anchors a salted commitment to the signed credential. With historical chain evidence, the verifier can check the issuer’s authority at that finalized block. It checks Meridian’s presentation, issuer trust, suspension and permanent revocation **now**. One candidate uses [Ethereum Attestation Service](https://github.com/ethereum-attestation-service/eas-contracts/blob/master/contracts/EAS.sol) for timestamping and revocation, with separate suspension state. Another groups issuance commitments in a batch. The holder carries an inclusion proof, and a shared publisher commits the latest revocation and suspension lists. These are different status profiles. A verifier must know which one the issuer chose. The credential and manuscript stay off chain.

Take every agent server offline and remove their DNS records. A wallet with a local copy of the credential can still produce a new presentation. A verifier with locally available schemas, trust roots and access to historical and current chain state can still check it. With the batch approach, a wallet can carry fresh status pages. When status evidence gets too old, the answer becomes indeterminate. The verifier must withhold access. This is the acceptance test for the proposed profile.

## Who can act before there is a workload?

Meridian’s custodian signs a delegation to an editor’s existing account. The editor may update the citation-checking profile through March 31. The grant excludes reading manuscripts, changing custody and passing the permission to anyone else. When the editor submits a change, the profile service checks the editor’s signature, Meridian’s grant, its expiry and whether it has been withdrawn. An authorized client can do this on demand.

The journal can also give Meridian a standing assignment to review bibliographies. **The appointment credential records the role. A delegation specifies who may exercise which powers.** Until there is a workload key to enroll, the journal can define limits for a future service and leave that service without access. The editor’s authority to edit a profile never passes automatically to the software.

## What the workload adds

The journal now selects a framework, configures a playbook, connects a catalog and tests a sample bibliography. It grants the workload a narrow right to read the approved catalog. Meridian’s account, name and appointment stay in place.

### Bind the running software to the account

The [AIMS draft on identifiers and credentials](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01#section-6) assigns each participating agent one workload identifier within a trust domain. This is a WIMSE identifier. A SPIFFE ID is one possible form. The workload proves possession of its own key using an expiring credential. The account binding lets the receiver check which Smart Agent that key represents. The key can rotate while the accountable identity stays the same.

These checks answer two separate questions. The workload credential authenticates the caller. The reviewer VC establishes what the journal says about Meridian. Either can expire while the other remains valid.

### Discover the running service

For partners that use conventional web protocols, the journal can publish a stable host. In this example the agent uses **did:web:meridian.example**. Its two discovery resources share that host.

| Resource | What a client learns |
| --- | --- |
| `https://meridian.example/.well-known/did.json` | The exact web DID, authorized public verification methods for the roles offered, and a link to the Agent Card |
| `https://meridian.example/.well-known/agent-card.json` | The advertised operations, input and output formats, security requirements and current interface URLs |
| `https://meridian.example/api/a2a` | One possible message destination, provided the current card advertises it |

The [web DID method](https://w3c-ccg.github.io/did-method-web/) uses the host to resolve the document. The A2A request path can move independently. To link the web DID to the account, check an account-signed binding for the exact host, name ownership, key role, validity and current custody. A discovery document with no authentication key can still point to a card. It cannot verify a holder signature by itself.

The [A2A Agent Card](https://a2a-protocol.org/latest/specification/) describes the service a client can call. Publish the intersection of what the owner approves and what the runtime actually supports. Citation checking appears under `skills[]` on the wire. The card’s `capabilities` object describes protocol features such as streaming. Two agents on the same framework can publish different cards because their approved playbooks and installed tools differ.

### Follow a live request

1. **Discover.** Another editor finds the capability in a registry or through an invitation, verifies the account binding and retrieves the current Agent Card. Its A2A client selects an advertised interface and checks how to authenticate.
2. **Exchange evidence.** A web partner can use [OpenID4VCI](https://openid.net/specs/openid-4-verifiable-credential-issuance-1_0.html) to deliver a credential and [OpenID4VP](https://openid.net/specs/openid-4-verifiable-presentations-1_0.html) to request a fresh presentation. Both parties still need compatible credential formats, proof methods and issuer trust. A2A can carry the task after those checks.
3. **Delegate and enforce.** The custodian authorizes the enrolled workload to act for Meridian on this review. An authorization server can issue a short-lived OAuth token restricted to the catalog. [OAuth token exchange](https://www.rfc-editor.org/rfc/rfc8693.html) can carry the distinction between the party represented and the caller acting for it. Each downstream service must enforce its own audience, action and resource limits.
4. **Use the tool.** The agent framework can reach a catalog tool through the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/specification/latest). Permission to query citations leaves the manuscript locked. The document service requires the owner’s separate grant, records the result and stops accepting withdrawn authority.

This is one integration design. AIMS does not require a blockchain, a web DID, an Agent Card or these particular credential protocols. For the AP implementation and its remaining checks, see [How Agentic Primitives extends the AIMS workload model](/writing/aims-line-by-line) and [Who can read this paper?](/writing/aims-workbench-paper-access).

### Which identifier does the partner require?

| Exchange | Issuer of the VC | Subject and holder | What the verifier needs |
| --- | --- | --- | --- |
| AP1 Home today | A `did:web` issuer for Estate Member, Email Verified or Name Registered | The person’s `did:pkh` account | The issuer’s web keys and status information, a fresh holder proof for sharing and the verifier’s trust policy |
| Proposed account only | Journal’s `did:pkh` | Meridian’s `did:pkh` | Account-aware proof checks, shared chain state and current status. Even the verifier can use `did:pkh`. |
| Proposed web subject | An issuer the partner accepts | Meridian’s `did:web` | A credential naming the web subject, a holder proof authorized by that DID and evidence tying it to the correct account when required |

A partner requiring a web issuer and one requiring a web subject are asking for different things. Reuse a credential whenever both policies accept it. When the signed identifier must change, the issuer must approve a separate credential. Keep the variants together privately so withdrawal of the underlying appointment reaches both.

An account-only choice stays in force even after Meridian publishes an Agent Card. If the partner insists on a web subject, the wallet reports an incompatible request. The steward can then decide whether to share a web credential. This prevents the wallet from revealing a public identity without consent.

## Turn the workload off again

Withdraw the old workload’s authority, stop routing new tasks to it and update the public listing. Keep the account, vault and valid account-level grants. The editor may still update the profile within the original limits. A replacement workload must prove control of its own key and obtain any grants tied to that key. If the journal still recognizes Meridian, the appointment can remain valid. If the journal withdraws the appointment, revocation must reach every applicable credential even if a server is still answering.

That gives the editor a precise answer on the day of a migration. **Meridian is still an approved reviewer. Citation checking is paused.** The journal can bring a new implementation online, test it and publish its new route without creating a new reviewer.

## Who else supports discovery by invitation?

**Credo and ACA-Py are the closest comparisons for introducing two agents privately.** They implement DIDComm connections. For a team already using A2A, direct exchange of a private Agent Card may be enough. The harder test is what happens six months later when the service moves and one of two partners loses access.

| System | How a partner finds an unlisted agent | What happens when the route changes? |
| --- | --- | --- |
| AP private resolution | A signed invitation binds a discovery grant to the recipient. A first service record is optional. | Present the current grant to refresh the signed record. Remove one partner’s lookup rights independently of task rights. AP demonstrates private resolution on testnet. |
| [Credo](https://credo.js.org/guides/next/protocols/didcomm/connections) | An out-of-band link or QR code starts a DID exchange. A [mediator](https://credo.js.org/guides/protocols/didcomm/mediation) can receive messages for a wallet with no public address. | The wallet can reconnect behind the same mediator. A change to the advertised mediator or route needs updated routing information. |
| [ACA-Py](https://aca-py.org/1.6.2/demo/ReusingAConnection/) | A partner can accept an [Aries invitation](https://identity.foundation/aries-rfcs/latest/features/0434-outofband/) and reuse a connection with a resolvable peer DID. | A [peer DID](https://identity.foundation/peer-did-method-spec/) of type 2 embeds its service information. Changing embedded information changes that DID. Connection reuse alone does not refresh an endpoint. |
| [A2A private discovery](https://a2a-protocol.org/latest/topics/agent-discovery/) | A partner receives card information directly or through private configuration. No public directory is necessary. | Use a protected location for a current card or redistribute the configuration. The operator chooses how to withdraw a partner’s access. |
| [Tailscale machine sharing](https://tailscale.com/docs/features/sharing) | An invited user can reach a chosen machine under network access rules. | The network manages reachability. The application still has to identify the agent, verify its appointment and authorize the task. |

[DIDComm v2](https://identity.foundation/didcomm-messaging/spec/v2.0/) also describes how to tell a peer about a DID rotation. Switching DIDs, keeping a wallet reachable through a relay and refreshing a service address for one persistent account solve different problems. Ask a supplier to demonstrate the exact transition you need.

For Meridian the test is concrete. Invite two publishers. Move the service. Let one discover the new route and withdraw the other’s grant. Give neither publisher permission to read the paper. The first must find Meridian and still be refused the manuscript. The second must lose lookup access and be refused even if it has cached the address.

## Who else connects Web2 and Web3 identity?

A useful test for any supplier is to bring three artifacts to the demonstration. Bring a web DID and a working Agent Card. Bring a credential issued to a blockchain account. Then bring a fresh presentation made after the original service has shut down. Ask which of the three the product can independently verify.

**Veramo and SpruceID SSI are the closest starting points for a team that needs both web and Ethereum DID methods in a credential library.** An agent framework has a different job. It discovers a service, dispatches work and enforces access to tools. For A2A exchanges, Agent Commerce Kit is a useful reference. For a web app acting under authority from a wallet, compare Renown. Neither a web API nor an Ethereum integration alone establishes support for both DID methods.

The comparison below reflects public documentation and the linked implementations as of December 27, 2026. Each row describes the scope supported by the source. A library example establishes less than a production interoperability test.

### Credential libraries and wallet platforms

| Project | Web and blockchain identity | What the evidence covers |
| --- | --- | --- |
| [Veramo](https://veramo.io/docs/api/) | Providers for `did:web`, `did:pkh` and `did:ethr` | Its [EIP-712 VC and VP implementation](https://github.com/decentralized-identity/veramo/blob/ac953d9a28db1faa57266636de7c4ed891bf1b0b/packages/credential-eip712/src/agent/CredentialProviderEIP712.ts) recovers a signing address. A contract account with its own approval rules needs an additional check. |
| [SpruceID SSI](https://docs.rs/ssi-dids/latest/ssi_dids/struct.AnyDidMethod.html) | Web, PKH and Ethereum DID methods | [Credential and presentation tests](https://github.com/spruceid/ssi/blob/b97f88d8562c043b9a5e2b6f80aef265f859b119/crates/dids/methods/pkh/src/lib.rs#L838-L977) exercise Ethereum proofs. Check contract-wallet policy and historical state separately. |
| [Affinidi](https://docs.affinidi.com/products/affinidi-elements/wallets/) | Hosted web DID wallets and separate [PKH](https://docs.rs/affinidi-did-pkh/latest/affinidi_did_pkh/) and [Ethereum](https://docs.rs/affinidi-did-ethr/latest/affinidi_did_ethr/) resolvers | Wallet issuance and verification are separate from DID resolution. The cited Ethereum resolver reconstructs the initial document and misses later controller changes. |
| [Crossmint](https://docs.crossmint.com/tokenization/quickstarts/credentials) | Web APIs and blockchain-linked credentials | Its [verification guide](https://docs.crossmint.com/tokenization/verifiable-credentials/integrate/verify-credentials) covers credential checks and associated NFT status. Test a fresh holder VP separately. |

### Agent platforms and trust infrastructure

| Project | What overlaps | A question for the demonstration |
| --- | --- | --- |
| [Microsoft Entra Agent ID](https://learn.microsoft.com/en-us/entra/agent-id/agent-oauth-protocols) | Enterprise agent identities and OAuth flows. [Verified ID](https://learn.microsoft.com/en-us/entra/verified-id/presentation-request-api) separately documents web DID presentation requests. | Can one policy tie the enterprise agent, the presenter and a smart account together? |
| [Agent Commerce Kit](https://github.com/agentcommercekit/ack) | ACK demonstrates service discovery, A2A identity exchange and credentials for agent control and payment receipts. | What ownership proof survives retirement of the endpoint? |
| [Renown](https://www.renown.id/trust) | A wallet-derived `did:pkh` signs an EIP-712 delegation credential for a web app’s key. | Can an independent verifier check an institutional appointment after the issuer rotates keys? |
| [0G Agent DNA](https://docs.0g.ai/products/agent-dna) | Agent ownership, an ERC-8004 listing and an execution environment | Which claims cover the account and which cover a particular runtime? |
| [cheqd](https://docs.cheqd.io/product/getting-started/ai-agents) | Agent accreditation, DID trust registries and MCP integration. Its [Credo integration](https://docs.cheqd.io/product/sdk/credo/credentials/anoncreds) supports AnonCreds. | How does the verifier restrict the issuer to the particular qualification it can certify? |
| [Privado ID](https://docs.privado.id/docs/issuer/on-chain-issuer/on-chain-overview/) | Smart-contract issuance and [zero-knowledge query circuits](https://docs.privado.id/docs/verifier/circuits/) | Which facts can the holder prove privately and how is current status checked? |

For a more focused contract-wallet comparison, [Atum’s quote verifier](https://github.com/Atum-Labs/protocol/blob/d4ead2ea622eecb17e7856a1f5686442885c9266/schemas/declarations/FulfillmentQuote/v1/bindings/typescript/signing/src/verify-vp.ts) checks contract signatures for a specific presentation format. [Ferminux’s agent credential verifier](https://github.com/aliasghar89/ferminux/blob/21e1191cf8bfb084c1471ce7b6f6ed3482f1806a/agents/sdk/src/v3/cv.ts#L1152-L1157) also has an ERC-1271 check. These are examples of a particular verification step. They leave the broader question of interoperability open.

Two drafts sharpen the comparison. [ERC-8419](https://eips.ethereum.org/EIPS/eip-8419) distinguishes assertions about identity, controller and software instance and describes a challenge and presentation exchange. [ERC-8434](https://eips.ethereum.org/EIPS/eip-8434) models a dormant address and defines conditions for considering an agent active. Those conditions matter when a directory wants evidence of liveness. An editor verifying an earlier appointment has a different need.

**The AP design connects the decisions across the lifetime of one account.** The same reviewer can be discoverable before deployment, privately prove a qualification, accept work through a conventional web framework and retain its appointment through a service move. A check against today’s account state answers who can present now. The separate historical check answers who could issue then. Demonstrating that entire sequence across independent implementations is the test we still owe.

## How little can the verifier learn?

Before assigning a paper, an editor asks whether a reviewer has completed at least two levels of training. The training provider has signed a credential recording level three. At this stage the editor has no reason to collect the reviewer’s name, account address or exact level.

**Selective disclosure** lets a holder choose which signed fields to reveal. A **zero-knowledge proof** (ZKP) can establish that a condition is true while keeping the underlying value private. If the credential contains only the number three, revealing the number discloses more than proving it is at least two. If the issuer has already signed an eligible-or-ineligible field, disclosing that one field may be sufficient.

| Presentation choice | What the editor could learn | Important limit |
| --- | --- | --- |
| Named account VC and VP | Meridian’s account, signed claims and control of the account for this request | The stable account can link separate visits. |
| [SD-JWT](https://www.rfc-editor.org/rfc/rfc9901.html) | Selected signed fields, for example the training level | The verifier sees the selected value. Reusing issuer-signed material can link presentations. |
| [BBS derived proof](https://www.w3.org/TR/vc-di-bbs/) | Selected statements with a fresh derived proof | Revealed identifiers can still link visits. The basic disclosure suite cannot infer a numeric threshold from a hidden value. |
| [AnonCreds](https://anoncreds.github.io/anoncreds-spec/) | A supported numeric comparison, possession of the credential and, when configured, proof of non-revocation | The verifier needs the right credential definition and timely revocation evidence. |
| [OpenAC](https://github.com/ethereum/zkID/blob/main/specs/1-openac/README.md) | The result of a supported rule over hidden claims in a compatible credential | The selected proof profile must support the exact rule. Status and repeat-use controls need separate design. |

### AnonCreds and OpenAC take different paths

**AnonCreds** begins with an issuer and wallet that support its credential format. In the classic scheme a holder can prove knowledge of a hidden secret bound to the credential, selectively reveal attributes and prove supported integer comparisons. An accumulator lets a verifier check non-revocation against a shared registry state. A strict private exchange avoids sending a reusable account or an individual status identifier. A scoped exchange may allow the same verifier to recognize a returning holder.

**OpenAC** can start from a compatible P-256 signed SD-JWT. In the **Prepare** step the wallet does most of the work of proving the credential is authentic. In the **Show** step it answers a verifier’s question, proving the requested comparison and control of the bound device key for this challenge. The editor can check the result without receiving the original issuer signature or a public account address.

AP has an OpenAC adapter for supported predicates. The verifier must check that the rule actually evaluated to true, recognize the issuer’s key for that type of training and consume the challenge. The raw OpenAC profile leaves revocation and single-use enforcement to the surrounding system. A nonce prevents replay of one response. It doesn’t stop someone from requesting a second challenge.

These are distinct issuance and proof choices. A wallet cannot turn an arbitrary account-signed VC into an anonymous proof by hiding the address. AP’s privacy layer needs the matching issuer keys, proof software, claim format and status mechanism. Its AnonCreds and BBS profiles need configured proving and verification backends. The presence of an adapter in the SDK tells us little about which proof a particular Home wallet can produce today. [Federation and anonymous credentials](/architecture/federation-and-anonymous-credentials) describes the AP approach and the limits of its status checks.

Even a valid private proof can identify someone indirectly. A tiny reviewer pool, a rare qualification, a stable status reference or a network address can connect visits. Asking for a public wallet address alongside an anonymous screening proof defeats the purpose of the screening step.

## How the evidence becomes an agentic trust context

An **agentic trust context** is the evidence a decision maker accepts for a particular actor, action, resource and moment. An invitation explains how the caller found the service. The journal can trust a training provider to certify qualifications, an editorial board to appoint reviewers, and the manuscript owner to grant access. Each has a different scope.

**The private screening and the named appointment are independent decisions.** A passing anonymous proof does not establish that Meridian was the applicant. If the board needs continuity, it can ask the applicant to prove control of the same one-time application key during both steps, using a proof format that binds that key. That deliberately links the two events. Without that agreement, the board must check the qualification again at appointment.

Try the two decisions below. Screening asks only for a qualification. Reading manuscript 17 requires an identified appointee and a grant for that exact resource. Change one condition and watch which decision changes.

```story
scene: agent-trust
```

For the actual read, the document service assembles a short-lived trust context from several sources.

| Question at the document service | Evidence for this request |
| --- | --- |
| Who is calling and for whom? | The current workload authenticates with its own key. Meridian has delegated this task to that key. |
| Who vouches for the role? | A journal the editor recognizes for reviewer appointments issued the VC. Its signing authority checks out at issuance. |
| What is still true? | The account answered this verifier’s challenge on time. The appointment is current, the workload is approved and the delegation remains valid. |
| What may happen next? | The owner’s grant covers a single read of manuscript 17 for citation checking before the deadline. Sending the paper to another service would require separate authority. |

Record the decision, policy version, evidence references, time and outcome in a receipt. Keep private claims out of the receipt when a proof result suffices. Recheck the relevant facts when the task resumes or the workload changes.

That is how Meridian can qualify for a shortlist without being named, later accept a named appointment, and receive permission to read **one manuscript for one review**. If the workload stops tomorrow, the appointment can survive. The old workload’s permission to read ends with its grant.
