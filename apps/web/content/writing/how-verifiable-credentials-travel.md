# How verifiable credentials travel

Maya signs in to AP1 Home with an address she already uses. She opens her usual inbox and types a six-digit code into Home. When she opens Credentials, she sees three cards. Which ones can she expect to be ready?

**Home automatically requests Estate Member and Email Verified together** once Maya’s vault is ready. Each can succeed even if the other needs more evidence. The Member issuer and Email issuer are two roles inside AP1 Connect. Each checks different evidence. The Name issuer runs under AP Commons naming and needs a .me registration.

A verifiable credential (VC) is a signed statement that someone else can check. **Select a building** to open a panel on the right that shows what it receives, what it returns and which checks matter. Follow one credential or switch to **Request & verify** to see how a third party could check a VC or ask for a verifiable presentation (VP).

```story
scene: credentials
```

Open an issuer’s panel and choose **Test this verifier** to follow the same credential into a third-party request. On a phone, tap either party or choose **Map** and swipe across the town. The simulation uses no real account or wallet.

[Watch the silent video tour (2 min 12 sec)](/writing/credential-journey.mp4) or open a full-size map of [issuance and storage](/writing/credential-journey.png) or [third-party verification](/writing/credential-verification.png).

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

As soon as vault access is ready, Home sends one request to `/connect/estate-credentials`. The Home server attaches the mailbox receipt when available. Maya’s agent checks what it already holds and asks Connect for the credentials it needs. Opening Credentials can join the request already in progress or reuse a recent result.

- The **Member issuer** creates Estate Member. It checks the town chain to confirm that the sign-in credential controls Maya’s Smart Agent. A linked sign-in address alone is insufficient.
- The **Email issuer** creates Email Verified from the signed receipt. It checks the agent, estate, intended service and time window. The receipt can start an issuance for five minutes. If that window closes first, Maya can still get Estate Member and choose **Verify my email** on the email card.

The [email credential](https://ap1.agenticprimitives.net/credentials/EmailVerified/1/definition.json) says `mailboxVerified: true`. The address and private commitment stay out of it. If Maya later signs in with a university address, a valid credential from her earlier sign-in can remain in her vault. It cannot establish that she controls a particular university mailbox.

## How AP1 signs each credential

[AP1’s Connect service agent](https://ap1.agenticprimitives.net/a/0x9b3dee9f4efef3f0e3710afb9c1994990e5a9799/did.json) is the issuer of both estate credentials. Its public identifier leads to the verification keys. The issuing key stays with the estate’s signing service.

1. **Reserve.** Connect records the evidence in its private issuer vault and reserves entries in the suspension and revocation lists. A retry can find work already under way.
2. **Build.** Connect constructs a document with its issuer, holder, claim, validity dates and status references. Fingerprints identify the exact definition and policy used.
3. **Approve.** An approver checks the evidence against the estate’s rules and signs a short-lived approval for that exact document. An authority service checks the approval and the estate’s delegation.
4. **Sign.** The estate signer checks the order. The key service checks the required signing evidence and signs with Connect’s issuing key. Each credential has its own signature and travels as a `vc+jwt`.

## Why a signed credential can still say “Being issued”

A signature tells Maya’s agent who signed the statement and whether it changed. The agent also needs a way to check suspension and revocation. Asking AP1 about Maya by name each time she uses a credential would reveal some of her activity.

AP1 publishes signed status lists on a schedule. The lists include unused positions that Connect can assign privately. The town chain records a commitment to each published version. The **federation observer** reads the public documents, checks them against the finalized commitment and signs a confirmation. The observer sees no email address, code or private receipt.

One confirmation can cover many residents. If a recent confirmation already covers the positions Connect assigned, it can deliver the credential immediately. With stale confirmation, the signed document waits in the issuer vault. Home shows **Being issued…** and checks again automatically while the page is visible.

A receipt kept for a pending request can help finish that same issuance for up to a day. It cannot start a new one after its five-minute window.

## What the personal agent verifies

When Connect delivers a credential, the **holder verifier** inside Maya’s agent checks it before saving it in her encrypted [personal vault](/writing/vault-is-the-record).

1. **Who signed it?** The agent resolves the expected issuer’s public key and verifies the signature. It checks that the estate still authorizes Connect to issue this credential under this definition.
2. **Who and what is it about?** The holder must match Maya’s agent. The type, claim, definition and policy must match what the agent requested. For membership it also checks the exact achievement.
3. **Can it be used now?** The dates must be valid and the credential must pass both the suspension and revocation checks.

Home receives the result for each card. **Issued** means the agent holds a copy that passed verification on the latest read. The vault can still hold a signed copy after it expires or is revoked. If the agent cannot establish current status, Home reports **Could not be checked**.

## How a .me name becomes a credential

Maya can claim a new .me name in Home or select one her agent already owns. After a successful claim, Home asks for **Name Registered**. For an existing name, Maya can start from its card. This exchange uses registration evidence and proof from her agent.

The **Name issuer** at AP Commons naming matches the original town action to the finalized registration on Commons. The [naming policy](https://names.agenticprimitives.net/credentials/NameRegistered/1/policy.json) requires a link to the holder on the chain, the current owner and the registration epoch. The epoch identifies this particular period of ownership.

If the evidence matches, AP Commons naming offers a signed credential containing the name and epoch. Maya’s agent retrieves it, checks the issuer’s authority, signature, holder, dates and status, and verifies ownership before saving it. Later checks revisit the owner and epoch. A transfer can change the result before the credential expires.

**A name can be registered while its credential is missing.** The claim itself can fail, or the claim can succeed and the issuer can still be unable to confirm the registration evidence. In the second case, Maya can check the name she already owns without buying it again.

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

In **Issue & store**, open **Compare the three Home cards** and try **No fresh receipt** and **Name unconfirmed**. Each changes a different card. The other two credentials can remain valid because each has its own evidence, signature and status.

## How a third party asks for proof

Imagine a research workspace that limits enrollment to AP1 members. The application needs to know two things. Did AP1 issue a current membership credential, and does the person applying now control the agent that holds it?

In Home today, Maya can choose **Download credential** on Estate Member. Her agent verifies it again and returns the signed `vc+jwt` file. She can decide whether to give that file to a requester. The requester can check AP1’s statement. A copied file can pass the same document checks.

Switch to [Request & verify](/writing/how-verifiable-credentials-travel?view=verify#credential-journey) to try an example third-party application. The interactive example models both file sharing and a holder-bound verifiable presentation (VP). AP1 Home currently has no general third-party VP request screen for these three cards. The email and name examples illustrate how the checks would work with a compatible holder and verifier.

### Asking for a VC or a VP

1. **The app states its need.** For a document check it asks Maya to share Estate Member. For proof of control it asks her agent for a VP, identifying the verifier, the exact credential and accepted issuers, purpose, return destination, retention terms and deadline. It creates a fresh one-time challenge, or nonce, and associates it with this session.
2. **Maya reviews the request.** Her agent checks the requester’s identity, return destination and permission to ask for the claim. Maya can decline. If she approves, the agent retrieves the selected credential from her vault and rechecks it. The requester never gets vault access.
3. **The holder responds.** In the file example Maya shares the issuer-signed VC. In the VP example her agent also signs a proof covering the credential’s digest, the intended recipient, nonce and expiry. That ties this exact credential to this particular exchange. The issuer does not need to sign again.
4. **The VP verifier checks the presenter.** It compares the response with the saved request. It checks the holder key against the credential, verifies the holder signature and checks the digest, audience, challenge and time window. A successful challenge can be used only once.
5. **The VC verifier checks the document.** On both paths it resolves the expected issuer’s authorized key, verifies the signature, matches the holder, type, definition and policy, and checks dates. It verifies issuer authority under a trust root the app accepts. For AP1 Connect the path runs through the town and estate. The issuer’s signed status lists must be current and show no suspension or revocation.
6. **The claim verifier checks the requested fact.** A valid signature on a different claim cannot satisfy the request. Each of the three credential types has a different check.
7. **The app makes the decision.** A positive result supplies evidence for the app’s policy. The app still decides whether Maya may enroll. In this example a signed file leaves the holder question open, so the app asks for a fresh presentation.

### Three claim verifiers

- **Member verifier.** Check AP1 Connect, the exact estate and the membership achievement. Another Open Badge cannot substitute for Estate Member.
- **Email verifier.** Check AP1 Connect’s `estate-observed-mailbox` assurance and `mailboxVerified: true`. A service that requires a particular university domain needs additional evidence. A VP cannot add an address that the VC omits.
- **Name verifier.** Check AP Commons naming, the exact name, and the current owner and registration epoch on Commons. An old credential may still have a valid signature after a transfer.

Try **VP proof** with **Replayed VP**, then switch to **VC file** with **Current**. The first response fails because the challenge was already used. The second can pass the issuer checks while leaving the presenter unconfirmed. **Status unavailable** defers the decision. **Revoked** refuses the credential.

The VP example shares one whole VC. This lets Maya keep her other credentials private, but the recipient can still see the fields in the selected VC. Reusing that VC may let recipients recognize the same holder.

## Further reading

The [W3C credential model](https://www.w3.org/TR/vc-data-model-2.0/) describes issuers, holders and verifiers. [VC JOSE and COSE](https://www.w3.org/TR/vc-jose-cose/) describes the signed format, and [Bitstring Status List](https://www.w3.org/TR/vc-bitstring-status-list/) explains how to check entries in a shared list. [OpenID for Verifiable Presentations](https://openid.net/specs/openid-4-verifiable-presentations-1_0-final.html) describes a standard way to request and return presentations.
