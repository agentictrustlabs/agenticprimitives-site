# How a workspace gets its agent and authorizes its A2A endpoint

Suppose your research group wants a shared notebook. You want colleagues to come back to the same workspace next year, even if someone replaces the server that answers their requests. In Faithnet you make two decisions. **Create the workspace** establishes the agent that will keep the notebook and the organization that will govern it. **Authorize the endpoint** gives a particular service permission to act for that agent.

Ryan Pedersen built those two controls into the workspace Setup screen. We’ll follow them through the Faithnet notes pilot. The **custodian** is the person who can approve an action as the workspace. **Home** is where that person signs in and exercises custody. **A2A** means agent-to-agent. Its endpoint is the address where software can reach the workspace agent. [Open the pilot’s Setup screen](https://ws-pilot-web-faithnet.richardpedersen3.workers.dev/) · [Ryan’s Faithnet Home integration](https://github.com/agentictrustlabs/ap-home/pull/157)

![The Faithnet pilot’s actual Setup screen. Sign in at your Home is at the top. Under Setup, the name field and Create the workspace come first. Authorize the endpoint is a second action.](/writing/creating-a-workspace/setup.png)

## The first button creates a governed workspace

Sign in at your Home, return to the workspace app, enter a name, and choose **Create the workspace**. The app sends you to Faithnet Home with a request called `workspace-create`. Say you entered `field-notes`. On the named creation path, Home uses that one label to create two smart accounts on Faithchain. Each has its own address and vault.

- **field-notes.org** is the governing organization. It keeps the membership roster. Home records the founder’s membership and the person’s authority to steward the organization.
- **field-notes.workspace** is the agent that coordinates the notebook. Home charters it under the organization, records the person as its steward, and enables its vault.

Home records the relationship on both sides. In the **organization’s vault**, a record keyed by the workspace address identifies the workspace the organization governs. In the **workspace’s vault**, the record named `workspace.governor` points back to that organization. Open either vault with the appropriate authority and you can answer “whose workspace is this?” [Home’s workspace creation procedure](https://github.com/agentictrustlabs/ap-home/blob/a3538eae7682faeafda37c5c675981d0aae99974/apps/home/src/home/onboarding.ts#L950-L1108)

The charter also asks for two permissions. The **organization grants the workspace** permission to maintain its own description in the organization’s vault and read the roster. The **workspace grants the organization** permission to read specified workspace content, so an eligible member can use their organization membership to read through it. Each agent signs the grant it issues. Home records the issued grants on the workspace’s governor record. If one approval was missed, the steward can use **Repair governance** on the workspace card to issue the missing grant. [The two grants and their storage](https://github.com/agentictrustlabs/ap-home/blob/a3538eae7682faeafda37c5c675981d0aae99974/apps/home/src/lib/workspace-governor.ts#L65-L182)

[![Read the arrows from left to right. The top two grants govern the workspace. The bottom grant, created by the second button, authorizes the endpoint’s key. The last column identifies where each signed grant is kept.](/writing/creating-a-workspace/authority.svg)](/writing/creating-a-workspace/authority.svg)

## Between the buttons, the operator connects the software

The pilot returns you to the app with the workspace and governor addresses. There is an operator handoff here. The operator configures the A2A Worker and its private data service with the accounts they serve. The pilot screen names the two settings, `WORKSPACE_AGENT` and `WORKSPACE_GOVERNOR`. In a newly generated project, the `pnpm estate workspace` command takes those addresses and redeploys the two services. [Pilot app’s creation result](https://ws-pilot-web-faithnet.richardpedersen3.workers.dev/app.js)

The endpoint also needs a **delegate key**. The town operator can prepare it before anyone opens Setup. The workspace project’s `pnpm estate key` procedure asks the **Agentic Key Custody Service (AKCS)** to create a signing key for this endpoint in the estate’s tenant. The operator binds a service caller for the permitted key operations, records the key identifier and public address, and configures the endpoint with that address. The private key stays in AKCS.

This explains what “a key inside the A2A” means in practice. The Cloudflare Worker can tell Home **which key represents this endpoint**. AKCS holds the private key. The workspace custodian still decides **which agent that key may represent, for what work, and for how long**. [How the shared key service provisions an estate](https://github.com/agentictrustlabs/ap-federation/blob/43b621731918c93e30b7e13e306c9dfec14f7392/docs/runbooks/kms-tenant-for-an-estate.md)

## The second button authorizes the endpoint

Choose **Authorize the endpoint**. The app opens Home’s `service-agent-wire` ceremony for the workspace you just created. A **wire** is the signed delegation in a form the endpoint can store and present. Four things happen during this visit to Home.

1. **Home asks the registered A2A Worker which key it uses.** It calls `GET /admin/signer-address` with the signed-in person’s Home credential. The pilot checks that the caller is a steward. It returns the workspace account, the endpoint’s public delegate address, and the requested operation, `workspace.serve`.
2. **The custodian approves as the workspace.** Home checks that the returned workspace matches the one the app asked about. It uses the custodian’s signing method for that workspace account. The signed terms name the workspace as issuer and allowed target, the key as delegate, the permitted method, and an expiry. Home’s default for this grant is 90 days. [The terms Home signs](https://github.com/agentictrustlabs/ap-home/blob/a3538eae7682faeafda37c5c675981d0aae99974/apps/home/src/lib/delegation.ts#L863-L893)
3. **Home delivers the signed grant.** It sends the wire to `POST /admin/service-wire`. The deployed Faithnet pilot checks the accounts, scope, time window, signature and revocation state. It stores the accepted wire in the A2A Worker’s **Cloudflare KV** namespace, bound as `GRANTS`, under `service-wire`.
4. **The app can show the result.** A steward can return to Setup. The app reads `GET /admin/service-wire` and displays **Endpoint authorized** with the workspace and delegate addresses when the stored grant passes the endpoint’s checks. [Home’s endpoint ceremony](https://github.com/agentictrustlabs/ap-home/blob/a3538eae7682faeafda37c5c675981d0aae99974/apps/home/src/home/onboarding.ts#L1457-L1503)

[![Physical sequence in the Faithnet pilot. The custodian approves at Home. Home talks to the public A2A Worker, which stores the signed grant in KV and later presents it to the private MCP Worker. AKCS has already provisioned the delegate key.](/writing/creating-a-workspace/ceremony.svg)](/writing/creating-a-workspace/ceremony.svg)

## Who runs each part?

| Part | What it contributes to this workspace |
| --- | --- |
| Home | The custodian’s sign-in and approval screens. The registered app has a known return address and a configured A2A destination. Home arranges the charter and the signatures under the custodian’s authority. [Faithnet’s registered workspace client](https://github.com/agentictrustlabs/ap-home/blob/a3538eae7682faeafda37c5c675981d0aae99974/apps/home/src/whitelabel/config.ts#L627-L655) |
| Faithnet Estate | Operates Home, its agent runtime and its vault services. The organization and workspace each have private records. The workspace deployment adds a web Worker, a public A2A Worker, and a private MCP Worker for application data. |
| Faithnet Town | Supplies the Faithchain network, shared naming and chain access. The smart accounts live on Faithchain. The pilot checks signed grants against its delegation manager. A readable name helps people find the agent. [Services the town provides to estates](https://github.com/agentictrustlabs/ap-town/blob/e6626082218c506144292dbb074d2c041566473c/README.md) |
| Federation and AKCS | The federation records the shared key-service operator. Faithnet Town references that service, and Faithnet Estate has its own tenant in it. The operator can provision the endpoint’s key in that tenant. Workspace approval stays with the custodian at Home. [Federation’s shared custody arrangement](https://github.com/agentictrustlabs/ap-federation/blob/43b621731918c93e30b7e13e306c9dfec14f7392/specs/440-shared-kms-federation-site-and-universal-naming.md) |

## What happens when a colleague opens Notes?

The web app sends the colleague’s request and Home identity token to A2A. The Worker verifies the identity, checks the person’s current member or steward grant, and reads the workspace’s assigned playbook through Home. It checks that this playbook is approved for the deployment and offers the requested operation. In this pilot, a member can list notes. Adding a note requires stewardship.

To retrieve the notes, A2A loads the **workspace’s service wire** from KV and calls the private **Model Context Protocol (MCP) Worker** over a Cloudflare service binding. It passes the wire with the requested tool, actor and role. MCP checks the grant against Faithchain, checks the role required for that tool, and reads the notes from its D1 database. For a note read, the signature MCP verifies is the one the custodian gave at Setup. The private binding carries it on each call. The pilot also records access decisions. In a deployed check, a signed-in nonmember was refused, and an estate operator matched the refusal to its D1 record and recovered it from the private archive. [Pilot agent card](https://ws-pilot-a2a-faithnet.richardpedersen3.workers.dev/.well-known/agent-card.json) · [Faithnet pilot verification](https://github.com/agentictrustlabs/ap-home/blob/414e4cd1b5374a72292f9ccd15a7b75d93427546/docs/aims/faithnet-authority-2026-12-04/README.md)

Now imagine moving the notebook service to a Worker with a new delegate key. The organization still has its members, the workspace still has its account and vault, and the old wire still names the old key. The custodian can revoke the old wire. Once the operator configures the replacement, the custodian repeats **Authorize the endpoint** for its key. Colleagues keep the same workspace. The human decision that changes is precisely which workload may serve it.
