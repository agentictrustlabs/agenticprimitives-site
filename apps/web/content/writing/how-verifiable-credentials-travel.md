# How verifiable credentials travel

Maya types a six-digit code from her usual inbox into AP1 Home. **Two credentials can start automatically.** Estate Member proves that her agent belongs to AP1. Email Verified records a successful mailbox check without disclosing her address. **Name Registered takes another step.** Her agent needs to own a .me name.

A verifiable credential (VC) is a signed statement another party can check. In two recent AP1 tests, Home became usable in about 10 seconds after code entry. The whole first visit, from opening the page to holding all three credentials, took about 40 seconds. [See where the time goes](#where-the-time-goes).

**Select a building** to inspect its inputs, checks and outputs. Follow a single issuer, switch to **Claim a name** for the payment and registration, or try **Request & verify** to share two credentials with one app. The simulation uses fictional accounts. Its animation speed is independent of the measured times.

```story
scene: credentials
```

Open an issuer’s panel and choose **Test this verifier** for a single-credential example. On a phone, tap either party or choose **Map** and swipe across the town.

[Watch the silent video tour](/writing/credential-journey.mp4) or open a full-size map of [issuance and storage](/writing/credential-journey.png), [a first name claim](/writing/credential-claim.png) or [third-party verification](/writing/credential-verification.png).

## Three issuer roles, two signing identities

The map separates the work for each claim so you can trace it independently. In AP1 Connect, the Member issuer and Email issuer use the same issuing service, private issuer vault and signing key. They share a process for approvals and status publication. Each credential has its own evidence, signature, status entries and personal vault record.

The Name issuer uses the AP Commons naming identity and its own signing key. The Commons registry supplies ownership evidence. The registry and the issuer perform different jobs.

## How one sign-in starts two credentials

**Maya can use any email provider that can receive the code.** Her inbox might be with Gmail, Outlook or her employer. AP1 runs the email verification service. Her provider hosts the inbox.

1. Maya enters her address in Home. Home passes it to AP1’s verification service.
2. The service generates a six-digit code and sends it to that address. Maya’s provider delivers the message.
3. Maya reads the email and types the code into Home. AP1 never needs to read her inbox.
4. Home passes her answer to the verification service, which checks the code against that specific address and its time limit.

On a first visit, the check can succeed before Maya has a personal Smart Agent. Home keeps a single-use confirmation until AP1’s verification service can bind the result to her agent. The signed receipt identifies the agent, the time of the check and a private commitment to the address. Home keeps it on the server.

**The session and receipt answer different questions.** The session identifies who is signed in to Home. The receipt proves a recent mailbox check. A later sign-in with a passkey can establish control of the agent without saying anything new about the mailbox.

On a first visit, Home can start both requests as soon as Maya’s agent exists, while it finishes setting up her vault. Home attaches the signed receipt on the server. Once vault access is ready, Home can pick up the work already in progress. A returning agent can check both records in one vault read and request only what it needs.

The two issuer roles work in parallel. Home collects both outcomes in one response. Opening Credentials can join that work or reuse a recent result. Maya does not have to open the tab to trigger issuance.

- The **Member issuer** creates Estate Member. It checks the town chain to confirm that the sign-in credential controls Maya’s Smart Agent. A linked sign-in address alone is insufficient.
- The **Email issuer** creates Email Verified from the signed receipt. It checks the agent, estate, intended service and time window. The receipt can start an issuance for five minutes. If that window closes first, Maya can still get Estate Member and choose **Verify my email** on the email card.

The [email credential](https://ap1.agenticprimitives.net/credentials/EmailVerified/1/definition.json) says `mailboxVerified: true`. The address and private commitment stay out of it. If Maya later signs in with a university address, a valid credential from her earlier sign-in can remain in her vault. It cannot establish that she controls a particular university mailbox.

## How AP1 signs each credential

[AP1’s Connect service agent](https://ap1.agenticprimitives.net/a/0x9b3dee9f4efef3f0e3710afb9c1994990e5a9799/did.json) is the issuer of both estate credentials. Resolving its decentralized identifier (DID) tells a verifier which public keys to use. The verifier checks a signature with the matching key and decides separately whether to trust Connect for this claim. The private signing key stays with the estate.

1. **Reserve.** Connect records the evidence in its private issuer vault and reserves entries in the suspension and revocation lists. A retry can find work already under way.
2. **Build.** Connect constructs a document with its issuer, holder, claim, validity dates and status references. Fingerprints identify the exact definition and policy used.
3. **Approve.** An approver checks the evidence against the estate’s rules and signs a short-lived approval for that exact document. A separate service verifies that approval and checks the estate’s delegation to Connect.
4. **Sign.** The estate signer checks the order. The key service checks the required signing evidence and signs with Connect’s issuing key. Each credential has its own signature and travels as a `vc+jwt`.

## Why a signed credential can still say “Being issued”

A signature tells Maya’s agent who signed the statement and whether it changed. The agent also needs a way to check suspension and revocation. Asking AP1 about Maya by name each time she uses a credential would reveal some of her activity.

AP1 publishes signed status lists on a schedule. The lists include unused positions that Connect can assign privately. The town chain records a commitment to each published version. The **federation observer** reads the public documents, checks them against the finalized commitment and signs a confirmation. The observer sees no email address, code or private receipt.

One confirmation can cover many residents. If a recent confirmation already covers the positions Connect assigned, it can deliver the credential immediately. With stale confirmation, the signed document waits in the issuer vault. Home shows **Being issued…** and checks again automatically while the page is visible.

A receipt kept for a pending request can help finish that same issuance for up to a day. It cannot start a new one after its five-minute window.

## What the personal agent verifies

When Connect delivers a credential, the **holder verifier** inside Maya’s agent checks it before saving it in her encrypted [personal vault](/writing/vault-is-the-record).

1. **Who signed it?** The agent resolves the issuer’s DID, verifies the signature and checks that the estate still recognizes Connect as the issuer for this credential definition.
2. **Who and what is it about?** The holder must match Maya’s agent. The type, claim, definition and policy must match what the agent requested. For membership it also checks the exact achievement.
3. **Can it be used now?** The dates must be valid and the credential must pass both the suspension and revocation checks.

A successful check establishes what the issuer signed. To save the credential, Maya’s agent also needs a grant to write that record in her vault.

Home receives the result for each card. **Issued** means the agent holds a copy that passed verification on the latest read. The vault can still hold a signed copy after it expires or is revoked. If the agent cannot establish current status, Home reports **Could not be checked**.

## How a .me name becomes a credential

Follow [Claim a name](/writing/how-verifiable-credentials-travel?view=claim#credential-journey) for Maya’s first .me registration. If her agent already owns the name, she can skip the payment and start with the credential request.

1. **Check availability and price.** A preview reserves nothing. When Maya presses Claim, the naming gate checks her agent and the proposed name, then signs a ticket. The payment gate checks the ticket, price and who will pay. Each gate can make independent checks in parallel.
2. **Declare and pay.** If Maya’s agent has yet to declare its type, it can declare itself a Person and pay for its own first .me name in a single town transaction with one signature. The exception is specific to this case. A conflicting type still fails.
3. **Register on AP Commons.** A relay checks the town message and carries the paid claim to Commons. Home can make one request that waits up to six seconds for the result and returns the registered owner. Maya can now own a name while the VC is still missing.
4. **Prove the registration.** Her agent locates the original action and the finalized Commons registration. It prepares two proofs in parallel, one to enroll the registration and one to request the credential. The **Name issuer** checks the link between the chains, the current owner and the registration epoch, which identifies this period of ownership.
5. **Deliver and save.** When the checks pass, the issuer can return the signed credential in the first reply. If delivery needs more time, the agent can resume using an offer reference. Before saving, the agent checks that it trusts this issuer for name registrations. It verifies the signature, holder, dates, status and current ownership.

The [naming policy](https://names.agenticprimitives.net/credentials/NameRegistered/1/policy.json) ties the credential to the registration. A transfer can change a later ownership check before the VC expires. If registration succeeded but the issuer could not confirm the evidence, Maya should retry the credential for the name she owns. She has no reason to pay twice.

## What is stored in the vault

Connect keeps its private issuance records so it can resume delivery and manage status. Maya’s personal vault holds the signed credentials. All three use the base type `VerifiableCredential`.

| Credential | Issuer | Maximum life |
| --- | --- | --- |
| [Estate Member](https://ap1.agenticprimitives.net/credentials/EstateMembership/1/definition.json) | AP1 Connect | 365 days |
| [Email Verified](https://ap1.agenticprimitives.net/credentials/EmailVerified/1/definition.json) | AP1 Connect | 30 days |
| [Name Registered](https://names.agenticprimitives.net/credentials/NameRegistered/1) | AP Commons naming | 24 hours |

- **Estate Member** adds `OpenBadgeCredential` with the achievement ID `urn:ap:EstateMembership`. The token lives in `held.credential` under `credential.membership:home`.
- **Email Verified** adds `urn:ap:EstateEmailVerified`. The token lives in `held.credential` under `credential.estate-email:home`.
- **Name Registered** uses the [Name Registered definition URL](https://names.agenticprimitives.net/credentials/NameRegistered/1) as its additional type. The token lives in `NameRegistered.held.credential` under `credential.federated:home`.

In **Issue & store**, open **Compare the three Home cards** and compare **No fresh receipt**, **Name unconfirmed** and **Name status unavailable**. The last two distinguish a missing name credential from a saved one whose status the agent cannot check.

## How a third party asks for proof

[Credential Check](https://credential-check.agenticprimitives.net) asks for **Estate Member and Name Registered** together. Maya’s Email Verified credential stays private. Try [Request & verify](/writing/how-verifiable-credentials-travel?view=verify#credential-journey) with **Member + name** to step through the exchange.

1. **Ask.** The app looks up Maya’s .me name to find her agent. This lookup gives the app a destination. It sends a signed OpenID4VP request from one agent to the other. The query identifies both required credentials. The request specifies the recipient, return destination, expiry and a fresh one-time challenge.
2. **Review.** Maya’s agent checks the request and looks up both unexpired credentials. Home shows the requester and the documents for review. Maya approves the exact pair for this request and confirms which key her agent will use to sign the reply. Declining discloses neither credential.
3. **Present.** A verifiable presentation (VP) binds a credential to the holder and this exchange. Maya’s agent posts one response directly to the app. Its `vp_token` contains two signed `vp+jwt` presentations, one for each original VC. They share a holder, audience and challenge. Neither issuer has to issue a new VC.
4. **Verify the holder.** The app consumes the open request once, matches its state and checks expiry, audience, challenge, the exact set of responses and holder signatures. Both presentations must come from the agent the app asked, under its current control.
5. **Verify both VCs.** The app trusts AP1 Connect for the specific membership achievement and AP Commons naming for the Name Registered type. It resolves each issuer’s published key and checks the issuer signature, subject, dates, claim and suspension and revocation status. Both credentials must pass. A missing, expired or unverifiable name leaves the request unsatisfied even when membership passes.
6. **Return the result.** Credential Check reports whether the evidence satisfies the request. A service that protects a resource makes its own access decision. For example, even after both credentials pass, Maya’s vault refuses to let an app read a record without a grant.

### What another requester can learn

Maya can also choose **Download credential** on Estate Member in Home. A requester can check the issuer’s signature on the downloaded file. Anyone with a copy could send it, so the file alone leaves open who presented it. A fresh VP answers that question. Sharing a whole VC reveals the fields it contains and can let recipients recognize the holder across uses.

The single-credential examples in the map illustrate other policies. A university cannot learn Maya’s email domain from Email Verified. An app that needs to know who owns a name right now could check the owner and epoch on Commons again. Credential Check relies on the trusted name issuer and its status lists for this exchange.

Try **Replayed VP**, **Revoked** and **Status unavailable**. All three block the two-credential request for different reasons. An unavailable list means the verifier cannot establish current status. It says nothing about whether the issuer revoked the credential.

## Where the time goes

**The largest improvement came after pressing Claim.** In the AP1 first-visit study on December 26–27, 2026, the earlier visit took 53.5 seconds. The two latest visits took 39.7 and 40.7 seconds, about a quarter faster. The wait from Claim to a saved name credential fell by more than half. The time before Claim actually grew by 1.3 to 3.2 seconds.

```story
scene: credential-timing
```

Each bar represents one new person claiming a new name. The three interim visits show the changes along the way, including a slower 63.5-second visit. The split is the instant the person pressed Claim. Time before Claim includes opening Home, sign-in and checking the name. The Home and estate milestones both start at code entry, so adding them would count part of the visit twice. The totals end when the agent holds all three credentials. They exclude a later presentation to a third party. Two recent samples cannot establish typical or worst-case performance.

### Estate Member and Email Verified

**Estate Member** depends on a current custody check. The town chain must confirm control of the new agent. Moving the services that ask the chain questions closer to it reduced measured account creation time from 4.9 to 1.3 seconds. Account creation is shared setup. The study did not time the membership signature on its own.

**Email Verified** depends on the signed mailbox receipt. The timing starts when Maya enters the code, so email delivery is already over. An expired or missing receipt can stall this card independently. Both issuers still need approval, signing, status coverage and a verified vault save.

**Both cards were saved 16.4 and 18.4 seconds after code entry**, compared with 17.1 seconds earlier. That is 6.0 and 8.1 seconds after Home became usable. The agent waits for both branches to finish. Within each branch it saves the credential and checks the record for display in parallel, then waits for both operations. The combined result hides which card finished first and how much time each spent waiting on shared work. These runs show no consistent improvement for the pair.

### Name Registered

**Claim to saved fell from 29.2 seconds to 14.1 and 13.2 seconds.** A separate name and price check before Claim took 5.8 and 6.6 seconds, up from 3.8. That earlier wait deserves its own measurement.

- **About 6 seconds went to registration.** This covered permission checks, a signature, the town transaction and the relay. In the underlying measurements, payment submission fell from 2.7 to 1.0 seconds and the relay from 4.2 to 1.1 seconds.
- **About 7.6 seconds went to getting and saving the VC.** The agent read the vault once, made four saves at 0.6 to 1.5 seconds each and prepared two proofs in parallel. The proof work took about 2.3 seconds. The name issuer itself took about 2.3 seconds, including its checks. Some of these operations overlap.

The signing operation alone was never timed. Even eliminating the entire 2.3-second issuer step would leave most of the 40-second visit intact. One source of delay was distance. A chain that answered in 15 to 25 milliseconds could cost the caller 150 to 250 milliseconds per question. Moving callers closer and grouping budget checks brought that down to 20 to 50 milliseconds. A payment asks about a dozen questions in sequence.

### Can a verifier get an answer?

On December 27, 2026, we made ten public requests per resource from one location, five around 12:33 UTC and five around 12:43 UTC. These are median times for individual HTTP requests using fresh connections. The two estate credentials share the same public key document and lists. Their repeated values below refer to the same sample.

| Credential | Definition | Policy | Issuer key document |
| --- | --- | --- | --- |
| Estate Member | 102 ms | 100 ms | 1.42 s |
| Email Verified | 107 ms | 92 ms | 1.42 s |
| Name Registered | 91 ms | 95 ms | 1.47 s |

**Status was the main availability problem in this sample.** AP1 Connect’s suspension and revocation lists loaded on every attempt, with median times of 117 and 125 milliseconds. For AP Commons naming, both lists and the status revision returned HTTP 503 on every attempt. The median wait for those errors was 2.83 seconds for suspension, 3.46 seconds for revocation and 3.62 seconds for the revision.

A verifier relying on those reads could not confirm name status. These observations leave the cause and the effect on issuance open. They measure public access from one network, separately from the earlier first visits. Adding them to the issuance times would misstate what Maya waited for. [Download the public read measurements (CSV)](/writing/credential-public-reads.csv).

### What to measure next

About two thirds of the latest visits elapsed before Claim. Even an instant name issuer would leave that time untouched. First, confirm that a verifier can retrieve fresh status from both issuers and measure failures separately from successful checks. For each estate card, time evidence, signing, status coverage, delivery, local verification, the vault write and the moment the card appears. Compare those times with the combined response to see whether one finished card is waiting for the other.

For names, time the preview separately and compare a new registration with an existing owner requesting only the VC. Measure how much of each proof and save is spent waiting on a distant service. Reducing those round trips while keeping the ownership, custody and status checks is the next test. Letting Maya use Home while work continues can shorten her wait to get started. The clock for a usable credential should still run until her agent has verified and saved it.

## Further reading

The [W3C credential model](https://www.w3.org/TR/vc-data-model-2.0/) describes issuers, holders and verifiers. [VC JOSE and COSE](https://www.w3.org/TR/vc-jose-cose/) describes the signed format, and [Bitstring Status List](https://www.w3.org/TR/vc-bitstring-status-list/) explains how to check entries in a shared list. [OpenID for Verifiable Presentations](https://openid.net/specs/openid-4-verifiable-presentations-1_0-final.html) describes a standard way to request and return presentations.
