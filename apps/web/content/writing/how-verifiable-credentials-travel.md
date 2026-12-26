# How verifiable credentials travel

Maya signs in to AP1 Home with an address she already uses. She opens her usual inbox and types a six-digit code into Home. When she opens Credentials, she sees three cards. Which ones can she expect to be ready?

**Home automatically requests Estate Member and Email Verified together.** AP1’s Connect service can issue both, and each can finish at a different time. **Name Registered** has a separate issuer, AP Commons naming. That card needs a .me registration.

A verifiable credential (VC) is a signed statement that someone else can check. Press Play to follow Maya’s first 14 steps from sign-in to saving the two estate credentials in her vault. The last four follow the separate request for a name she owns.

```story
scene: credentials
```

[Open the full-size credential map](/writing/credential-journey.png). On a phone the animation focuses on the two parties in each exchange. The timing is illustrative. The simulation uses no real account or wallet.

## How one sign-in starts two credentials

**Maya can use any email provider that can receive the code.** Her inbox might be with Gmail, Outlook or her employer. AP1 runs the email verification service. Her provider hosts the inbox.

1. Maya enters her address in Home. Home passes it to AP1’s verification service.
2. The service generates a six-digit code and sends it to that address. Maya’s provider delivers the message.
3. Maya reads the email and types the code into Home. AP1 never needs to read her inbox.
4. Home passes her answer to the verification service, which checks the code against that specific address and its time limit.

On a first visit, the check can succeed before Maya has a personal Smart Agent. Home keeps a single-use confirmation until AP1’s verification service can bind the result to her agent. The signed receipt identifies the agent, the time of the check and a private commitment to the address. Home keeps it on the server.

**The session and receipt answer different questions.** The session identifies who is signed in to Home. The receipt proves a recent mailbox check. A later sign-in with a passkey can establish control of the agent without saying anything new about the mailbox.

As soon as vault access is ready, Home sends one request to `/connect/estate-credentials`. The Home server attaches the mailbox receipt when available. Maya’s agent checks what it already holds and asks Connect for the credentials it needs. Opening Credentials can join the request already in progress or reuse a recent result.

- **Estate Member** depends on control of the personal agent. Connect checks the town chain to confirm that the sign-in credential controls Maya’s Smart Agent. A linked sign-in address alone is insufficient.
- **Email Verified** depends on the signed receipt. Connect checks the agent, estate, intended service and time window. The receipt can start an issuance for five minutes. If that window closes first, Maya can still get Estate Member and choose **Verify my email** on the email card.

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

When Connect delivers a credential, Maya’s agent checks it before saving it in her encrypted [personal vault](/writing/vault-is-the-record).

1. **Who signed it?** The agent resolves the expected issuer’s public key and verifies the signature. It checks that the estate still authorizes Connect to issue this credential under this definition.
2. **Who and what is it about?** The holder must match Maya’s agent. The type, claim, definition and policy must match what the agent requested. For membership it also checks the exact achievement.
3. **Can it be used now?** The dates must be valid and the credential must pass both the suspension and revocation checks.

Home receives the result for each card. **Issued** means the agent holds a copy that passed verification on the latest read. The vault can still hold a signed copy after it expires or is revoked. If the agent cannot establish current status, Home reports **Could not be checked**.

When Maya chooses **Download credential** on Estate Member, the agent checks the saved credential again before returning the signed file. The other credentials stay in her vault.

## How a .me name becomes a credential

Maya can claim a new .me name in Home or select one her agent already owns. After a successful claim, Home asks for **Name Registered**. For an existing name, Maya can start from its card. This exchange uses registration evidence and proof from her agent.

AP Commons naming matches the original town action to the finalized registration on Commons. The [naming policy](https://names.agenticprimitives.net/credentials/NameRegistered/1/policy.json) requires a link to the holder on the chain, the current owner and the registration epoch. The epoch identifies this particular period of ownership.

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

Try **No fresh receipt** and **Name unconfirmed** in the [card comparison](#credential-outcomes). Each changes a different card. The other two credentials can remain valid because each has its own evidence, signature and status.

## Further reading

The [W3C credential model](https://www.w3.org/TR/vc-data-model-2.0/) describes issuers, holders and verifiers. [VC JOSE and COSE](https://www.w3.org/TR/vc-jose-cose/) describes the signed format, and [Bitstring Status List](https://www.w3.org/TR/vc-bitstring-status-list/) explains how to check entries in a shared list.
