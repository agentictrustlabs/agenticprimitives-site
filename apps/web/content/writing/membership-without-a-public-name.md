# Can Maya prove church membership without a public name?

Grace Church has paid for ten places at a community first-aid workshop. The organizer needs to know which applicants qualify. Maya wants a place. She would rather show proof of her own membership than have the church send the organizer its entire roster.

Maya has never registered a public name for her agent. She signs in to Home with her email and opens her private vault. Inside is a credential that says she belongs to **Grace Church**. The signature on it belongs to **Harbor Estate**.

How can the workshop organizer tell whether Harbor can speak for Grace Church?

## The church decides who belongs

In this example, Grace Church is an independent organization with its own agent and a private membership roll. Harbor Estate governs the church’s agent. Grace Church has chosen Harbor to issue credentials confirming who belongs to the church. The estate also serves other organizations. A signature from Harbor alone would leave the organizer with an important question. **Which organization did Maya join?**

| Participant | Responsibility |
| --- | --- |
| Grace Church | Approves Maya’s membership, records her acceptance and keeps the membership current. |
| Harbor Estate | Checks the church’s decision and confirms that Grace Church selected Harbor as its issuer. Signs the credential and maintains its status. |
| Maya’s personal agent | Holds the credential in her private vault and presents it when she approves a request. |
| Workshop organizer | Asks for proof of Grace Church membership, verifies the reply and decides whether to reserve a seat. |

These are four distinct agents. Home verifies Maya’s sign-in and checks whether her agent’s account recognizes the key used for that session. Her Home could even be hosted elsewhere. The evidence that she belongs to Grace Church comes from the church’s approved membership record.

Grace Church and Harbor Estate are fictional. The comparison below is a simulation of a credential design under development. It uses no personal records.

## From an approved membership to a private credential

1. **Grace Church admits Maya.** She accepts the invitation. The church records the decision against her agent’s identifier. It can do this without publishing her name or putting her on a public member list.
2. **Harbor checks the relationship.** It checks that Grace Church approved this particular person, that the membership is active and that Harbor may issue this kind of credential for this church. An invitation still awaiting approval would fail here.
3. **Harbor issues a verifiable credential (VC).** The signed statement identifies Maya’s agent, the specific church and the fact of membership. It also identifies the issuer, validity period and how to check for suspension or revocation. The church’s internal decision and the rest of its roll stay private.
4. **Maya’s agent verifies and saves it.** It verifies Harbor’s signature, checks that Grace Church designated Harbor as its issuer, and checks the church identifier, dates and status. The vault checks a separate grant before accepting the record. The workshop has learned nothing about Maya yet.

The credential uses Grace Church’s stable agent identifier. Two churches can have the same display name. If Harbor also governs a second Grace Church in another town, the two organizations still have distinct identifiers.

## The organizer asks for one fact

Maya opens a private registration invitation. The organizer’s agent asks, “Can you prove you are a current member of this Grace Church?” Maya sees who is asking, what they will receive, why they need it and how long they intend to keep it.

She approves. Her agent creates a **verifiable presentation (VP)**, a fresh reply for this organizer’s one-time challenge. Copying Maya’s credential into another application would leave the organizer without proof that Maya’s agent approved that application.

The organizer checks two signatures for different reasons.

- **On the VC**, Harbor’s signature covers the membership claim. The organizer checks the exact church identifier, the dates, whether it trusts Harbor to speak for that church, and whether Harbor has suspended or revoked the credential.
- **On the VP**, the holder’s signature shows that Maya’s agent answered this organizer’s challenge. The organizer checks current control of the holder account, the intended recipient and the time limit. It accepts the challenge only once.

## Try the same membership two ways

Start with **Wrong church**. Harbor’s signature is genuine, Maya controls the agent, and the membership is current. See why both routes refuse the request. Next try **No public name** and **Issuer site down**. Select a participant or symbol to see its part in the decision.

```story
scene: proof-comparison
```

**Verified** means the organizer accepted Maya’s evidence. **Cannot verify** means required evidence is missing. **Rejected** means a check failed. The organizer makes a separate booking decision. Even with verified membership, Maya might have to wait if all ten seats are taken.

## What changes between the two routes?

### Using the existing web architecture

[How verifiable credentials travel](/writing/how-verifiable-credentials-travel) explains the web-based exchange. To use that architecture here, Harbor would issue a distinct organization membership credential. Maya could receive and store it without registering a public name because the credential can identify her by her agent account.

The organizer cannot find Maya by a public name she never registered. With her permission, the organizer could send a signed request through a private contact instead. Home could present the approved credential through its shared service and deliver the reply to the organizer’s secure web address. Maya would need no personal server.

Resolving Harbor’s web identifier would give the organizer its published verification key. The organizer would use it to check Harbor’s signature, consult its own list of trusted issuers for Grace Church and check Harbor’s signed status lists. In our outage simulation, the organizer has no cached key or fresh status lists, so it has to wait. A verifier with sufficient current evidence could finish.

### Using the account-only architecture

Harbor would issue a separate credential signed through its agent account. Maya and the organizer could pair privately, exchange a signed request and return a fresh presentation through a protected message. No participant needs a public name, a website or a dedicated agent workload for this exchange.

The organizer checks that Harbor’s account accepted the issuer signature at the recorded time of issuance. It checks the holder signature against Maya’s account today and requires fresh evidence of credential status. An ordinary change of Harbor’s signing key can leave the original credential valid. If the church ends Maya’s membership and Harbor revokes the credential, a fresh check will refuse it.

This route still requires signing software, private evidence and access to shared network records. Maya can use Home or another client that can retrieve her evidence and sign through her account. Changing software leaves the underlying church membership intact.

<details>
<summary>What the identifiers and signatures mean</summary>

The claim in both examples is `OrganizationMember`. The subject contains Maya’s agent identifier, the chain-qualified identifier of Grace Church in `organization`, and `member: true`. The issuer is Harbor. The church identifier and the approved issuer must match the organizer’s own trusted information. Accepting an issuer simply because a credential names it would let any issuer make the claim.

A decentralized identifier (DID) tells a verifier how to look up verification information. A successful lookup alone proves neither control of the account nor church membership.

The web route can use a `did:web` issuer, a `did:pkh` holder, a signed web request and an HTTPS reply. The account route can use `did:pkh` throughout or the proposed Smart Agent method, `did:sa`, by explicit agreement. Both account approaches use [account signature verification](https://eips.ethereum.org/EIPS/eip-1271). A change of identifier inside a signed credential would invalidate the signature.

A web DID and Agent Card can help a partner find a service later. The organizer still verifies who may issue for this church. The [W3C credential model](https://www.w3.org/TR/vc-data-model-2.0/) separates the issuer, the credential subject and the person or agent presenting evidence.

</details>

## What we tested

In a local prototype, we gave the workshop a genuine signature from Harbor on a credential for **Riverside Church**. Harbor serves both churches. The workshop refused the credential because its agreement specified Grace Church. It also refused a credential naming Grace Church when the wrong estate signed it.

Then we changed Maya’s passkey. A reply she had signed just before the change was still in transit. The organizer refused it. Maya approved a fresh reply with her new passkey and the organizer accepted it. **Grace Church did nothing, and Harbor issued nothing new.** Maya’s membership had stayed the same.

In a separate test we added a web address for Maya’s agent, moved the software twice and withdrew the address. The same signed church credential worked throughout. These tests used fictional participants, local records of account control and issuer approval, and simulated routing. Issuing private church credentials to real people still requires the privacy checks below.

## Can Grace Church issue the credential itself?

Yes. A separate local pilot uses **Grace Church as both the organization and the issuer**. A church steward approves the request under a delegation from the church. The church’s agent signs the membership VC with its own account. Maya’s agent receives one account-based credential by default. Adding an Agent2Agent (A2A) service gives the church a way to exchange that credential. The signature still belongs to the church.

The workshop must agree to accept Grace Church as the issuer and verify the church’s signature. A policy that accepts only Harbor’s signature would reject this version. Both routes in the comparison above use Harbor so you can compare how the organizer checks proof from the same issuer.

## Can a stranger discover the relationship?

Imagine a stranger already knows Maya’s agent identifier. Can they look up whether she belongs to Grace Church? **The design requires that this relationship stay private unless Maya chooses to disclose it.** A missing public name alone cannot provide that protection.

| Who is looking? | What they could learn |
| --- | --- |
| A stranger | Harbor may publicly serve Grace Church. That fact says nothing about Maya’s membership. A public Home routing entry could reveal where her agent is hosted. |
| Grace Church | Its own membership decision and the information Maya gave it. |
| Harbor Estate | The evidence needed to issue, maintain and withdraw Maya’s credential for this church. |
| The organizer, after approval | The disclosed claim and Maya’s agent identifier. A stable identifier can link separate visits. |
| Someone who receives a forwarded copy | The details in that file. They still cannot answer a new challenge as Maya. |

The design keeps individual membership records, invitations and receipts out of public profiles, directories and Agent Cards. It also addresses timing. A public transaction immediately after every admission could give a curious observer a clue, even if the contents were hidden.

For private issuance, Harbor would publish a fixed-size update on a schedule, including when nobody joined. Maya keeps the evidence that her credential was included. The organizer checks shared updates without asking Harbor about Maya on each visit.

<details>
<summary>How to test whether the relationship stays private</summary>

Give two test agents the same public settings. Admit just one to Grace Church. An outsider who knows both identifiers should be unable to tell which one was admitted from public records, status updates or lookup responses. Repeat with the very first member, during a busy period and after a suspension. Test public Home routing separately. A routing field such as `atl:estate` can expose an association with a host. It cannot establish membership in Grace Church.

This is a release requirement. Testing the individual components does not establish that a live installation protects the whole relationship. An issuer and a recipient who share their private records could reveal it.

</details>

For some workshops, a simple “yes” is enough. A compatible [anonymous credential proof](/architecture/federation-and-anonymous-credentials) could establish current membership in this specific church without disclosing Maya’s usual identifier. That requires support from all three parties to the proof. The full credential shown here discloses more. Enforcing one seat per person would require a separate check.

## What earns Maya a seat?

The organizer trusts Harbor to attest to membership **in Grace Church**. The church admitted Maya, her credential is current and she approved a fresh reply for this workshop. Together those facts, the purpose and the time form the **agentic trust context** for the decision.

If a place is available, the organizer can reserve it under the workshop’s rules. Maya’s consent covers this presentation. It gives the organizer no permission to browse her vault, read the church roll or act on her behalf.

[Follow the credential exchange](/writing/how-verifiable-credentials-travel) · [See how an agent keeps its identity when its software changes](/writing/the-agent-before-the-workload)
