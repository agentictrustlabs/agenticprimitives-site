'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { actorName, AgentLifecycleMap, matcherState, type Actor } from './AgentLifecycleMap';
import s from './AgentLifecycle.module.css';

const phases = [
  {
    name: 'Identity',
    focus: 'agent',
    heading: 'Northstar’s invoice service has an identity and a vault',
    caption:
      'Northstar creates a service agent for processing invoices. Maya signs in to Home as its custodian. She can manage the service before the company chooses any matching software.',
  },
  {
    name: 'Profile',
    focus: 'profile',
    heading: 'Describe the job',
    caption:
      'Maya lists the planned service in a directory. It will compare the quantities and prices on an invoice with the purchase order and flag differences.',
  },
  {
    name: 'Proof',
    focus: 'verifier',
    heading: 'Prove who approved the service',
    caption:
      'Procurement signs a credential for the service. With Maya’s consent, the service agent signs a fresh presentation for accounts payable. Both signatures can be checked before Northstar picks a matcher.',
  },
  {
    name: 'Delegate',
    focus: 'profile',
    heading: 'Let Jules update the profile',
    caption:
      'Maya lets Jules edit the public profile through March 31. This gives Jules no permission to read invoices or pay suppliers.',
  },
  {
    name: 'Connect',
    focus: 'service',
    heading: 'Connect the invoice matcher',
    caption:
      'Maya delegates matching to this program. Purchasing lets it look up order 42. Reading invoice 17 also requires a one-time grant from the invoice owner.',
  },
  {
    name: 'Pause',
    focus: 'agent',
    heading: 'Pause invoice matching',
    caption:
      'The matcher loses access. The service keeps its identity and vault. Maya can still present its credential, and Jules can still edit the profile until March 31.',
  },
  {
    name: 'Replace',
    focus: 'service',
    heading: 'New software, same invoice service',
    caption:
      'Northstar tests the replacement, grants it a fresh lookup of order 42 and updates the listing. Procurement’s approval stays with the agent. The new matcher still needs permission to read invoice 17.',
  },
] as const;

const invitedStages: Record<number, { heading: string; caption: string }> = {
  0: {
    heading: 'Keep the service agent private',
    caption:
      'Maya manages Northstar’s Invoice Processing Service in Home. The agent has its own identity and vault without a public name, directory listing or website.',
  },
  1: {
    heading: 'Invite accounts payable',
    caption:
      'Maya shares the profile with Northstar’s accounts payable team and lets them look up the matcher’s address when it becomes available.',
  },
  3: {
    heading: 'Let Jules update the private profile',
    caption:
      'Maya authorizes Jules to edit the description through March 31. The invitation sent to accounts payable gives that team no editing rights.',
  },
  4: {
    heading: 'Find the invoice matcher privately',
    caption:
      'Accounts payable can now look up the matcher’s address. The matcher can check purchase order 42. Reading invoice 17 once requires a separate grant from its owner.',
  },
  5: {
    heading: 'Withdraw the private route',
    caption:
      'Northstar withdraws the route and revokes the old matcher’s access. A saved address gives no permission to read invoices. The invitation still lets the team look up a replacement.',
  },
  6: {
    heading: 'Same invitation, new matcher',
    caption:
      'Accounts payable uses its existing invitation to find the replacement. Northstar has tested the new program and authorized a fresh lookup of order 42. Reading invoice 17 still needs the owner’s permission.',
  },
};

function detail(key: Actor, step: number, invited: boolean) {
  const listed = step >= 1,
    approved = step >= 2,
    delegated = step >= 3;
  const { live, paused, replacement } = matcherState(step);
  switch (key) {
    case 'agent':
      return {
        title: 'Invoice Processing Service',
        subtitle: 'Service agent',
        value: 'Managed by Maya in Home',
        description: replacement
          ? 'The service keeps its approval and decision history. Maya can share a new proof of that same approval. The previous program’s access remains withdrawn.'
          : paused
            ? 'The matcher has stopped. The shared vault service still runs, so Maya can present the saved approval to accounts payable.'
            : 'Northstar’s organization agent, Maya’s person agent and the invoice service each have their own identity. The service holds its credentials in its own vault.',
        check: 'Home verifies Maya’s sign-in and checks that she can manage this service as its custodian.',
        rows: [
          ['Custodian', 'Maya'],
          ['Private vault', 'Available'],
          ['Approval', approved ? 'In the vault' : 'None yet'],
          ['Jules’s access', delegated ? 'Profile only' : 'None'],
          ['Matcher access', replacement ? 'New · order 42 only' : live ? 'Order 42 only' : paused ? 'Withdrawn' : 'None'],
        ],
      };
    case 'profile':
      return {
        title: 'Match invoices to orders',
        subtitle: 'Service profile',
        value: 'Flag quantity and price differences',
        description: delegated
          ? 'Jules may update this description. The grant excludes changing the custodian, reading invoices or passing the permission to someone else.'
          : listed
            ? 'The profile describes how the service will compare invoices with purchase orders. It can circulate before the matcher has an address.'
            : 'Maya can specify what the service should check and what it should report before choosing the software.',
        check: delegated
          ? 'Before accepting an edit, check who submitted it, what Maya allowed and when the permission expires.'
          : 'Verify that Northstar approved this version. Test the actual matcher separately.',
        rows: [
          ['Profile', listed ? (invited ? 'Private' : 'Public') : 'Draft'],
          ['Inputs', 'Invoice and order'],
          ['Jules', delegated ? 'Until March 31' : 'No permission'],
        ],
      };
    case 'registry':
      if (invited)
        return {
          title: live
            ? 'Private service record'
            : paused
              ? 'Route withdrawn'
              : listed
                ? 'Private invitation'
                : 'No public name',
          subtitle: 'Invitation only',
          value: listed ? 'Accounts payable · discovery only' : 'Unlisted agent',
          description: live
            ? 'The resolver returns a signed service record for accounts payable. The team can refresh it after a move while the invitation’s lookup permission remains valid.'
            : paused
              ? 'The matcher has stopped and lost access. A saved address grants no permission to read an invoice.'
              : listed
                ? 'The invitation identifies the service agent and the intended recipient. It tells accounts payable where to check for the matcher’s address later.'
                : 'The invoice service already exists. Maya can let selected teams find it privately.',
          check: live
            ? 'Check the agent, signer, recipient, version, expiry and service address. Check permission to use the service separately.'
            : 'Verify who received the invitation and whether the lookup permission is still current.',
          rows: [
            ['Public listing', 'None'],
            ['Lookup rights', listed ? 'Accounts payable' : 'None'],
            ['Service route', replacement ? 'New private route' : live ? 'Privately resolved' : paused ? 'Withdrawn' : 'None yet'],
            ['Invoice access', 'None'],
          ],
        };
      return {
        title: 'Public listing',
        subtitle: 'Public discovery',
        value: listed ? 'invoices.svc' : 'No registration yet',
        description: listed
          ? 'The name points to the service profile. Other directories can list the same capability. The listing reveals no invoice details.'
          : 'Registration is optional. The invoice service can already hold credentials in its vault.',
        check:
          'Verify that Northstar’s invoice service still controls this listing. A registration can change hands.',
        rows: [
          ['Profile', listed ? 'Published' : 'Absent'],
          ['Matcher route', replacement ? 'Updated' : live ? 'Listed' : 'Absent'],
          ['Directory', live ? 'Available' : listed ? 'Declared only' : 'Unlisted'],
        ],
      };
    case 'issuer':
      return {
        title: 'Northstar procurement',
        subtitle: 'Credential issuer',
        value: 'Approved Invoice Processor',
        description: approved
          ? 'Procurement signed a credential identifying the invoice service. The original stays in the service’s vault. Procurement keeps the approval record.'
          : 'Procurement can approve the service agent before anyone connects a matcher. The credential records which agent the company trusts for this role.',
        check:
          'Verify procurement’s signature at issuance. Check that procurement is trusted to approve this service and check the dates, suspension and revocation status.',
        rows: [
          ['Issuer', 'Procurement'],
          ['Subject', 'Invoice service'],
          ['Approval', approved ? 'Current' : 'Pending'],
        ],
      };
    case 'verifier':
      return {
        title: 'Accounts payable portal',
        subtitle: 'Presentation verifier',
        value: approved ? 'Approval and fresh proof' : 'Request pending',
        description: approved
          ? 'Maya consents to sharing. The portal verifies procurement’s credential and the service agent’s fresh presentation. The proof gives the portal no access to the vault.'
          : 'The portal asks whether procurement approved this agent to process invoices. A profile describes what the service offers but cannot establish approval.',
        check:
          'Check the holder’s signature, intended recipient, deadline and one-time challenge. Refuse a reused reply.',
        rows: [
          ['Approval', approved ? 'Verified' : 'No evidence'],
          ['Challenge', approved ? 'Consumed' : 'Not sent'],
          ['Matcher required', 'No'],
        ],
      };
    case 'service':
      return {
        title: replacement ? 'Replacement matcher' : live ? 'Invoice matcher' : paused ? 'Matcher paused' : 'No matcher yet',
        subtitle: 'Matching software',
        value: live
          ? invited
            ? 'Private A2A · no public DID document'
            : 'Public A2A · optional web identity'
          : 'Vault still available',
        description: replacement
          ? 'The new program caught the two extra chairs in a sample test. It can look up order 42 under its own grant. It cannot reuse an earlier invoice permission.'
          : live
            ? 'Purchase order 42 lists 10 chairs. If the owner allows one read of invoice 17, the matcher can flag that the supplier billed for 12. It cannot pay the invoice.'
            : paused
              ? 'The old matcher has lost access. A replacement must prove it serves the same agent and obtain its own permissions.'
              : 'The service agent’s identity and vault already work. The matcher will need permission to compare invoices with orders.',
        check: live
          ? 'Check the program’s delegation to act for the service. Then check the purchase order and invoice grants separately.'
          : 'Stopping the matcher leaves the agent’s credentials and vault available.',
        rows: [
          ...(replacement ? [['Old matcher', 'Access withdrawn']] : []),
          ['Order 42', replacement ? 'New grant' : live ? 'Read allowed' : paused ? 'Withdrawn' : 'No access'],
          ['Invoice 17', live ? 'Grant needed' : 'No access'],
          ['Payment', 'Never authorized'],
          ['Agent Card', live ? (invited ? 'Shared privately' : 'Published') : paused ? 'Withdrawn' : 'Absent'],
        ],
      };
  }
}

export function AgentLifecycle() {
  const [phase, setPhase] = useState(0);
  const [invited, setInvited] = useState(false);
  const [focus, setFocus] = useState<Actor>('agent');
  const [playing, setPlaying] = useState(false);
  const [small, setSmall] = useState(false);
  const [open, setOpen] = useState(true);
  const [dialog, setDialog] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const current = (invited && invitedStages[phase]) || phases[phase]!;
  const item = detail(focus, phase, invited);
  const { live, paused, replacement } = matcherState(phase);

  function select(n: number) {
    setDialog(false);
    setPhase(n);
    setFocus(invited && n === 1 ? 'registry' : phases[n]!.focus);
    setOpen(true);
  }
  function navigate(n: number) {
    setPlaying(false);
    select(n);
  }
  function inspect(key: Actor) {
    setPlaying(false);
    setFocus(key);
    setOpen(true);
    if (window.matchMedia('(max-width: 1000px)').matches) setDialog(true);
  }
  function dismiss() {
    if (dialog) setDialog(false);
    else setOpen(false);
    map.current?.querySelector<SVGGElement>('[aria-pressed=true]')?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const query = window.matchMedia('(max-width: 620px)');
    const resize = () => setSmall(query.matches);
    resize();
    query.addEventListener('change', resize);
    return () => query.removeEventListener('change', resize);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      if (phase === phases.length - 1) setPlaying(false);
      else select(phase + 1);
    }, 7000);
    return () => window.clearTimeout(id);
  }, [phase, playing]);
  useEffect(() => {
    if (dialog) {
      panel.current?.querySelector('button')?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [dialog]);
  return (
    <figure
      id="agent-lifecycle"
      className={s.figure}
      aria-label="Northstar invoice service lifecycle simulation"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) dismiss();
      }}
    >
      <div className={s.top}>
        <span className={s.eyebrow}>
          <i />
          <span>
            Agent active
            <span className={s.matcherStatus}>
              {replacement ? 'New matcher' : live ? 'Matcher connected' : paused ? 'Matcher paused' : 'No matcher yet'}
            </span>
          </span>
        </span>
        <div className={s.transport}>
          <button
            type="button"
            disabled={phase === 0}
            onClick={() => navigate(phase - 1)}
            aria-label="Previous stage"
          >
            <ArrowLeft size={17} />
          </button>
          <button
            type="button"
            aria-label={playing ? 'Pause playback' : undefined}
            onClick={() => {
              if (!playing && phase === phases.length - 1) select(0);
              setPlaying(!playing);
            }}
          >
            {playing ? (
              <Pause size={15} />
            ) : phase === phases.length - 1 ? (
              <RotateCcw size={15} />
            ) : (
              <Play size={15} />
            )}
            {playing ? 'Pause' : phase === phases.length - 1 ? 'Replay' : 'Play'}
          </button>
          <button
            type="button"
            disabled={phase === phases.length - 1}
            onClick={() => navigate(phase + 1)}
            aria-label="Next stage"
          >
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
      <div className={s.discovery} role="group" aria-label="Discovery method">
        {[false, true].map((mode) => (
          <button
            key={String(mode)}
            type="button"
            aria-pressed={mode === invited}
            onClick={() => {
              setPlaying(false);
              setInvited(mode);
              setDialog(false);
              setFocus('registry');
              setOpen(true);
            }}
          >
            {mode ? 'Invitation only' : 'Public listing'}
          </button>
        ))}
      </div>
      <div className={s.stages} aria-label="Lifecycle stages">
        {phases.map((p, i) => (
          <button key={p.name} type="button" onClick={() => navigate(i)} aria-pressed={phase === i}>
            <span>0{i + 1}</span>
            {p.name}
          </button>
        ))}
      </div>
      <div aria-live="polite" className={s.summary}>
        <strong>{current.heading}</strong>
        <span>{current.caption}</span>
      </div>
      <div className={s.content}>
        <div className={s.diagram} ref={map}>
          <AgentLifecycleMap invited={invited} phase={phase} focus={focus} inspect={inspect} small={small} />
          <div className={s.legend}>
            <span>Identity</span>
            <span>Discovery</span>
            <span>Evidence</span>
            <span>Execution</span>
          </div>
        </div>
        {dialog && (
          <button
            className={s.scrim}
            type="button"
            tabIndex={-1}
            onClick={dismiss}
            aria-label="Return to diagram"
          />
        )}
        {open && (
          <div
            ref={panel}
            className={dialog ? s.dialog : s.panel}
            role={dialog ? 'dialog' : 'region'}
            aria-label={actorName(focus, invited)}
            aria-live="polite"
          >
            <div key={focus + phase + String(invited)} className={s.details}>
              <div className={s.row}>
                <span className={s.eyebrow}>{item.subtitle}</span>
                <button type="button" onClick={dismiss} aria-label="Close details">
                  <X size={18} />
                </button>
              </div>
              <div className={s.title}>{item.title}</div>
              <code>{item.value}</code>
              <div>{item.description}</div>
              <dl>
                {item.rows.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <div className={s.check}>
                <strong>What to check</strong>
                {item.check}
              </div>
            </div>
          </div>
        )}
      </div>
      <figcaption>
        Select a building to inspect it. In this simulation, the invoice service keeps its identity and vault
        through all seven stages. Each matcher needs a separate grant.
      </figcaption>
    </figure>
  );
}
