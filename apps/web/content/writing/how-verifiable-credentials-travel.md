# How verifiable credentials travel

Maya opens AP1 Home for the first time. She types her email address, checks her inbox and enters six digits. A little later she opens Credentials. There are two cards, **Estate Member** and **Email Verified**. She answered one question. How did she get two credentials?

A **verifiable credential**, or VC, is a signed statement someone else can check. The code establishes one fact. The town chain establishes another. AP1’s Connect agent can sign both statements, and Maya’s personal Smart Agent can keep them in her vault. If she later registers a .me name, a different issuer has to speak for that fact.

Press Play or pick a step. The first eleven steps follow the AP1 design, including two optional trips. The last four use an imaginary research library to show how another party could check a membership credential. The simulation uses no real account or wallet.

```story
scene: credentials
```

[Open the full-size credential map](/writing/credential-journey.png). On a phone, each step brings the two parties in that exchange into view. The timing is illustrative. Actual issuance can take minutes.

## What the code proves

Imagine someone asks Maya to prove she can read a message sent to her inbox. The estate’s mailbox service generates the code, arranges delivery and checks the digits she enters. Home relays her answer. The service keeps the expected code on its side of that conversation.

A first visit has a small ordering problem. The service can check the code before Maya has a Smart Agent. It keeps a single-use confirmation long enough to bind that check to her agent as soon as the agent exists. The resulting signed receipt identifies the agent, the time of the check and a private commitment to the address. Home keeps the receipt on the server.

**The sign-in session and the mailbox receipt do different jobs.** The session identifies the person using Home. The receipt is evidence that a particular mailbox was checked recently. The email sign-in uses the same identity model as Home’s OpenID Connect sessions. The credential issuer still requires that signed receipt. Signing in tomorrow with a passkey can prove control of the agent, but it tells the issuer nothing new about the inbox.

The receipt can open an issuance for five minutes. If Home cannot bind it in time, Maya can finish signing up and get Estate Member on its own. The Email Verified card lets her check the address again.

## What happens before Maya opens Credentials

Once the personal agent exists and Home has finished preparing access to its vault, Home automatically asks for both credential types. Opening the Credentials page makes the same request. If one is in progress the page joins it. If it just finished, the page can reuse the result.

The agent checks what it already holds. A valid credential stays in place. An expired credential needs fresh evidence. A suspended or revoked credential keeps that status. An unavailable check leaves the answer unknown. Refreshing the page cannot turn a refusal into a new badge.

The request carries two names. Connect handles each separately.

- **Estate Member.** AP1 checks the town chain to establish that the credential used for this session currently controls Maya’s Smart Agent. A linked address can allow sign-in without giving that control. Membership belongs to the agent on this estate. It says nothing about Maya’s job, her membership in another organization or her authority to spend its money.
- **Email Verified.** AP1 checks the receipt against the agent, the estate, the intended service and the time window. The credential’s entire mailbox claim is `mailboxVerified: true`. Neither the address nor the private commitment goes into the portable credential.

Here is a practical limit. If Maya later signs in with her university address while her first email credential is still valid, the existing credential can remain in her vault. A library cannot use that credential to establish that she controls a university address. It would need separate evidence for that question.

## Who actually signs

The issuer on both documents is [AP1’s Connect service agent](https://ap1.agenticprimitives.net/a/0x9b3dee9f4efef3f0e3710afb9c1994990e5a9799/did.json). Its public identifier leads to the keys a verifier can use. The browser and the personal agent have no access to the estate’s issuing key.

1. **Reserve.** The issuer’s private vault records the evidence for this request and reserves positions in the issuer’s status lists. A retry of the same operation can find the work already under way.
2. **Build.** Connect constructs the credential with its issuer, holder, claim, validity dates and status references. It includes fingerprints of the definition and policy so a verifier can tell which versions governed this issuance.
3. **Approve.** The estate has delegated a narrow permission to an approver. It names the allowed credential types, policies, evidence rules and key. The approver checks the evidence and signs a short-lived approval tied to the exact document. An authority service checks the delegation and approval.
4. **Sign.** A private estate signer checks the order. A separate service on the operator’s machine signs the evidence required by the key service. The key service uses the Connect issuing key assigned to this estate. The result is a signed credential in the `vc+jwt` format.

Each document has its own approval and signature. If email evidence is missing, the membership decision still has a way to finish.

## Why a signed credential can still say “Being issued”

A signature answers who signed the statement and whether it changed. Maya’s agent also needs to know whether the issuer has suspended or revoked it. Calling the issuer to ask about Maya every time she uses a credential would reveal something about her activity.

AP1 instead publishes signed lists of status entries on a schedule. Unassigned positions are ready in advance. The issuer can assign one privately without sending a public transaction every time someone joins. The town chain records a commitment to a published version. An observer on the federation side reads the public documents, checks the finalized commitment and signs what it observed.

**One observation can cover many residents.** The observer checks publication. It sees no sign-in code or mailbox address through this process. The estate remains responsible for the truth of the mailbox claim.

When a confirmed publication is fresh and covers the reserved position, the issuer can deliver the credential. If that confirmation has gone stale, a signed document can wait in the issuer vault. Home can retain the pending receipt for up to a day. An old receipt can help collect an issuance already opened, but cannot start another one.

This is also a tradeoff for revocation. An ordinary change becomes visible with the next scheduled publication. An urgent publication can happen sooner. A verifier has to decide how fresh its evidence needs to be for the decision at hand.

## Two vaults and three records

The issuer keeps its private issuance history, evidence and delivery state. Maya’s personal agent checks a delivered credential before saving it in her encrypted vault. The issuer’s history helps it resume delivery and manage status. Maya’s copy is the one she can use.

| Credential | Issuer | Maximum life |
| --- | --- | --- |
| [Estate Member](https://ap1.agenticprimitives.net/credentials/EstateMembership/1/definition.json) | AP1 Connect | 365 days |
| [Email Verified](https://ap1.agenticprimitives.net/credentials/EmailVerified/1/definition.json) | AP1 Connect | 30 days |
| [Name Registered](https://names.agenticprimitives.net/credentials/NameRegistered/1) | AP Commons naming | 24 hours |
| [Independent email check](https://email.agenticprimitives.net/credentials/EmailVerified/1) | Federation email service | 24 hours |

For someone implementing a reader, the labels on the cards are only the beginning. All four use the W3C base type `VerifiableCredential`. The holder records differ.

- **Membership** is an Open Badge. The VC adds `OpenBadgeCredential` and its achievement ID is `urn:ap:EstateMembership`. The signed token lives in `held.credential` under `credential.membership:home`.
- **Estate email** adds the type `urn:ap:EstateEmailVerified`. The token lives in `held.credential` under `credential.estate-email:home`.
- **Name and independent email** use their respective linked definition URLs as types. They share a collection at `credential.federated:home`. Each has its own entry, `NameRegistered` or `EmailVerified`, containing its own signed token.

Home shows **Issued** when the personal agent holds the credential and its current checks succeed. A saved copy can later expire, be suspended or become impossible to check. Home can keep that copy while withholding a positive result.

## Two optional trips beyond AP1

### A name registered on Commons

Maya chooses a .me name. The purchase or claim and the credential are separate operations. The naming service links the original action by her Smart Agent on the town chain to its result on AP Commons. It checks the current owner and the registration epoch, a number that identifies this period of ownership.

The [naming policy](https://names.agenticprimitives.net/credentials/NameRegistered/1/policy.json) requires finalized ownership, the holder’s link to the chain and the registration epoch. The credential carries the name and epoch. When Home checks it later, it checks the owner again. A transfer can therefore change the answer even before the credential expires.

This explains a puzzling screen. Maya can own the name while the naming issuer is still confirming the evidence for the VC. A missing badge by itself is a poor reason to pay for the name a second time.

### An independent mailbox check

A verifier might accept the [estate’s own observation](https://ap1.agenticprimitives.net/credentials/EmailVerified/1/policy.json). Another might require [independent mailbox control](https://email.agenticprimitives.net/credentials/EmailVerified/1/policy.json). In the second case Maya can ask the federation email service to run its own eight-digit challenge. That service handles her address for this separate check and issues a different credential.

The federation’s two jobs are easy to confuse. Observing a public status list does not mean the federation checked Maya’s email. It only makes that claim after conducting its own challenge.

## How a library could verify membership

Suppose a research library offers a reading room to AP1 members. This is a worked exchange. The AP1 walkthrough establishes issuance and storage. The library example adds the checks a receiving application would need.

1. **Ask for the smallest useful claim.** The library identifies itself, states why it needs membership and supplies a fresh challenge. Maya can decide whether to share that credential. The library has no reason to request her mailbox or name.
2. **Bind the answer to this visit.** Maya’s agent supplies the credential and a proof that the presenting agent controls the holder account, bound to the library and this challenge. Someone forwarding a downloaded JWT can reproduce the issuer’s signature. They still have to answer the new challenge.
3. **Verify the document.** The library resolves the issuer’s public key, verifies the signature, matches the holder and checks the type, achievement, policy, validity dates and current status. Checking the generic Open Badge type alone would accept badges for entirely different achievements.
4. **Decide whether to trust the issuer.** The library chooses the root it accepts. For AP1 membership it can check the path from that root through the town and estate to Connect. At each step it asks whether the grant remains current and covers this exact credential definition. The AP1 pilot root and town share an operator. An outside library would need to take that into account.
5. **Make the access decision.** Even with a valid membership credential, the library decides which papers a member may read. A missing status check can defer the decision. A revoked membership can end it.

Try the four outcomes in the [simulation](#credential-journey). The signed file can be identical in all four. What changes is the evidence about the presenter and the credential’s standing today.

Maya can leave the other credentials in her vault. Reusing the same signed membership credential can still let two recipients recognize the same agent. Keeping the email address private solves a different problem from making repeated presentations unlinkable.

## Further reading

The [W3C credential model](https://www.w3.org/TR/vc-data-model-2.0/) describes issuers, holders and verifiers. [VC JOSE and COSE](https://www.w3.org/TR/vc-jose-cose/) describes the signed format, and [Bitstring Status List](https://www.w3.org/TR/vc-bitstring-status-list/) describes how a verifier can check entries in a shared list.

The same division of responsibility appears in [the vault architecture](/writing/vault-is-the-record) and [the scientific publishing walkthrough](/writing/aims-workbench-paper-access). For two other animated examples, follow the harness through [Bible translation](/writing/translating-the-bible-with-an-ontology) and [radar design](/writing/designing-a-radar-with-an-ontology).
