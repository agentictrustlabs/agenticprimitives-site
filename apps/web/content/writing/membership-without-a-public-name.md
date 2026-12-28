# Can Maya prove membership without a public name?

Maya wants to attend a workshop. The organizer has reserved seats for members of AP1, the community where Maya has her Home. The registration form asks for her agent’s public name. **Maya never registered one.**

She opens Home and sees **Estate Member** in her private vault. How can she have a valid membership credential and still get stuck at the first field on the form?

[How verifiable credentials travel](/writing/how-verifiable-credentials-travel) follows three credentials through AP1. Here we keep just one, Estate Member, and ask two different questions. **How can the organizer check Maya’s membership? What can someone outside the workshop discover about it?**

## What Maya already has

AP1 can issue Estate Member to a nameless person agent today. When Maya signs in, the estate checks that the sign-in credential she used currently controls her agent. AP1 Connect signs a [membership credential](https://ap1.agenticprimitives.net/credentials/EstateMembership/1/definition.json) identifying that agent by its account. Home verifies it and saves it in Maya’s vault. She can skip the step that claims a public name.

Maya can choose **Download credential** and send the file privately. The organizer can check who signed the credential, whom it identifies, whether it has expired and whether the estate has withdrawn it. This signed statement is a **verifiable credential (VC)**.

Now imagine someone forwards that file to a friend. The estate’s signature still checks out. How does the organizer know who is asking for the seat?

A **verifiable presentation (VP)** is a fresh answer from the holder’s agent to this organizer’s one-time request. It proves that someone authorized to act for the agent named in the credential approved this particular reply.

## Where the name enters the picture

The public [Credential Check demonstration](https://credential-check.agenticprimitives.net/) uses a name twice. It looks up a `.me` name to reach the right agent. It then requests **both Estate Member and Name Registered**. Maya cannot use that form. Even if someone privately introduced her agent, she would still lack the second credential.

The workshop has a simpler rule. It needs membership alone. The existing verification software can ask a known agent for one credential. To use that here, we would give the organizer a private way to deliver that request to Maya’s Home. This is a proposed addition to the current demonstration.

| What the organizer tries | What happens for Maya |
| --- | --- |
| Check the file she downloads today | The organizer can check the issued statement. A fresh proof of control is still missing. |
| Use the existing two-credential demonstration | The form needs a name and the policy requires proof of name ownership. |
| Ask only for membership through a private contact | The existing credential can support the request once the private delivery route is connected. |
| Ask using the proposed account-only exchange | Maya would need a separately issued membership credential and an authorized way to present it. No public website is required. |

## Try the same request two ways

Assume Maya and the organizer have made private contact. The organizer recognizes AP1 as an issuer and asks only for membership. Maya has the right credential for each route. Select **No public name**, then **Issuer site down**. Try pausing the software or replaying a reply. Select a symbol to inspect the evidence.

```story
scene: proof-comparison
```

**Cannot verify** means evidence is missing. The organizer can try again later. **Rejected** means a check failed, such as a withdrawn credential or a reply that has already been used. Both outcomes leave the seat unconfirmed.

## What changes for the organizer?

### Using the current AP1 credential

After Maya approves sharing in Home, her agent can answer a signed request through the shared service. The organizer checks the fresh reply and the agent’s current authority. It looks up the estate’s public verification key and signed status lists. Maya needs no personal server, public name or personal website for the credential itself.

If the issuer’s website is down, a verifier that already has the required key and sufficiently fresh status information may still be able to finish. Our simulation gives the organizer an empty cache. Without that evidence it has to wait.

### Using the proposed account credential

AP1 would sign a separate statement of the same membership through its issuer account. Maya’s agent would save that statement together with evidence of when the estate authorized it. Changing the identifier inside her existing file would break its signature.

1. Maya privately introduces her agent to the organizer. An invitation could travel as a protected message or through a QR pairing. It carries no membership credential.
2. The organizer sends a signed, one-time request. Maya checks who is asking, what they want and what they plan to keep.
3. Maya approves a reply. Her agent signs it for this organizer and this request. She can use an independently authorized client if Home is unavailable, provided she already has her credential and supporting evidence.
4. The organizer checks the estate’s authority when it issued the credential, Maya’s agent’s authority now and the current suspension and revocation records. The organizer can do this with shared network records, even when the estate’s website is unavailable.

If the estate changed its signing key last month, the organizer can still check who had authority when it issued Maya’s credential. If the estate revoked her membership this morning, the organizer must refuse it. The signature and the current membership decision answer different questions.

**What has been demonstrated?** Test accounts on AP1’s network have completed an account-only exchange, including a change of issuer key and status checks. A limited Email Verified pilot has also run. The private Estate Member exchange and the new Smart Agent identifier below are proposed work. The interactive example simulates the decisions and uses no personal records.

<details>
<summary>How the identifiers, proof and web address fit together</summary>

The current AP1 membership credential uses a web issuer (`did:web`) and an account holder (`did:pkh`). The issuer signs an Open Badge. Home can use an appointed presentation key for a specific approved request. The web route uses a signed request and an HTTPS reply address.

The existing account proof format uses `did:pkh` throughout. The proposal adds an optional Smart Agent method, `did:sa`, with explicit rules for checking the account, its current control and its history. Each approach requires an agreed proof format. A resolver alone cannot verify a credential.

A partner can also use a [web DID](https://w3c-ccg.github.io/did-method-web/) and an Agent Card to find a service. A card can advertise where to send work. A verifier still needs an authorized signing method and the right evidence. A partner that specifically requires a web subject may need a separate credential.

The proposed checks build on the [W3C credential model](https://www.w3.org/TR/vc-data-model-2.0/) and [account signature verification](https://eips.ethereum.org/EIPS/eip-1271). The first membership exchange uses established accounts. A separate [predeployment signature check](https://eips.ethereum.org/EIPS/eip-6492) would let an agent demonstrate prospective control. That check alone cannot establish membership.

</details>

## Can a stranger discover the relationship?

Imagine a stranger already knows the address of Maya’s agent. They have no invitation, no copy of her credential and no access to either vault.

**The current membership issuer keeps the act of issuing the badge private.** It allocates positions in status lists that the estate has already published. The estate updates those lists on a schedule. A stranger sees the lists, but they contain no index of which agents hold which badges. The estate keeps a private issuance record. Maya keeps her signed copy.

**Home can reveal a separate association.** When Maya signs in by email or a supported social account, AP1 can automatically record which estate hosts her agent so other applications know which Home to contact. Someone who knows the agent’s address may be able to read that public routing information even if Maya has no name. They can infer a connection to AP1. They cannot use that field to prove that she received Estate Member or that it is current.

| Who is looking? | What they could learn |
| --- | --- |
| A stranger | A public Home association if one was recorded. The status lists alone do not identify Maya as a member. |
| The estate | Which agent received the credential and the evidence used to issue it. |
| The workshop organizer after Maya approves | Her agent’s identifier and the membership she shared. Seeing that identifier again can link two visits. |
| Someone who receives a forwarded copy | The fields in the file, including identifiers and status references. They still cannot answer a new challenge as Maya. |

### What the new design must protect

The account-only experiment records a digital fingerprint for each issuance. The fingerprint conceals the contents, but a public record made moments after a new account appeared could help an observer connect the two events.

For private membership, the proposal groups evidence on a fixed schedule, including during quiet periods. Maya would keep the part that proves her credential was included. Someone looking at the shared record would see the same pattern whether the estate issued zero, one or many credentials. For Maya to keep even her connection to AP1 private, Home would need to skip the public routing entry from the start. Her authorized devices could keep a private record of how to reach Home. Removing a public entry later cannot erase its history.

**The test is what a stranger can learn.** Give two test agents the same public settings. Issue one a membership credential. An observer looking at public profiles, directories, status lists and network records should be unable to tell which one received it. This is a release test for the proposed design.

<details>
<summary>What we checked about privacy</summary>

A local test compared the estate’s public lists, revision and network commitments before and after issuing a second membership. They stayed the same, and issuing the credential triggered no request to the independent observer. A separate test confirmed that the scheduled publication does change those public records. The [W3C status list design](https://www.w3.org/TR/vc-bitstring-status-list/) explains how one list can cover many credentials.

The test used an established issuer. An estate with no prior credentials can skip an empty update, so the first scheduled change could reveal that activity has begun. The separate Home routing field, `atl:estate`, can disclose a Home association. The proposal tests both cases. A passing issuance test alone cannot certify the privacy of an entire sign-in.

</details>

### What if the organizer needs only a yes?

For a workshop, “a current member” may be enough. A compatible [anonymous credential proof](/architecture/federation-and-anonymous-credentials) could establish that fact without giving the organizer Maya’s usual account identifier. This requires an issuer, holder and verifier that support the same privacy method. Sending the full membership credential discloses more. Limiting registration to one seat per person also needs a separate check.

## What earns Maya a seat?

The organizer trusts AP1 to confirm membership. Maya authorizes a fresh reply. The organizer checks that the credential is current and applies the workshop’s admission rule. That combination of evidence, purpose and time is the **agentic trust context** for this decision.

The organizer can now reserve a seat. Maya has given it no permission to browse her vault, publish her membership or act on her behalf.

[Follow the three credentials through AP1](/writing/how-verifiable-credentials-travel) · [See what stays with an agent when its software changes](/writing/the-agent-before-the-workload)
