'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { actorName, AgentLifecycleMap, type Actor } from './AgentLifecycleMap';
import s from './AgentLifecycle.module.css';

const phases = [
  {
    name: 'Account',
    focus: 'agent',
    heading: 'Give Meridian a stable identity',
    caption: 'The steward can use a wallet to act for the account. Meridian has no public endpoint.',
  },
  {
    name: 'Capabilities',
    focus: 'profile',
    heading: 'Publish the intended work',
    caption: 'Directories can find Meridian by its declared capability. They cannot send it a live task yet.',
  },
  {
    name: 'VC and VP',
    focus: 'verifier',
    heading: 'Prove an appointment',
    caption: 'The journal issues a VC. A second journal checks a fresh VP, with no agent servers running.',
  },
  {
    name: 'Delegate',
    focus: 'profile',
    heading: 'Authorize an editor before deployment',
    caption:
      'Meridian lets an editor update the public profile. The grant expires March 31 and excludes manuscript access.',
  },
  {
    name: 'Go live',
    focus: 'service',
    heading: 'Connect a running service',
    caption:
      'Enroll the workload’s key and publish the A2A card. The service may query the catalog. It still needs a separate grant to read a manuscript.',
  },
  {
    name: 'Pause',
    focus: 'agent',
    heading: 'Take the service offline',
    caption: 'The workload loses its grant. Meridian keeps its account and can still prove a current appointment.',
  },
] as const;

const invitedStages: Record<number, { heading: string; caption: string }> = {
  0: {
    heading: 'Keep the agent unlisted',
    caption:
      'Meridian is a label in the editors’ private records. The account needs no public name, directory entry or web DID.',
  },
  1: {
    heading: 'Invite a second journal',
    caption:
      'Share a private profile and a recipient-bound discovery grant. There is no service route to return yet.',
  },
  3: {
    heading: 'Delegate one task to an editor',
    caption:
      'The editor can update the private profile through March 31. The other journal’s invitation gives it no editing rights.',
  },
  4: {
    heading: 'Resolve a private route',
    caption:
      'The invited journal proves control of its account and checks the signed service record. It can find the A2A route. It still needs permission to act.',
  },
  5: {
    heading: 'Withdraw the private route',
    caption:
      'A cached URL gives no access. The agent keeps its credentials, and an authorized peer can look up a replacement when available.',
  },
};

function detail(key: Actor, step: number, invited: boolean) {
  const listed = step >= 1,
    appointed = step >= 2,
    delegated = step >= 3,
    live = step === 4,
    paused = step === 5;
  const id = 'did:pkh:eip155:10:0x2222222222222222222222222222222222222222';
  switch (key) {
    case 'agent':
      return {
        title: 'Meridian',
        subtitle: 'Identity and custody',
        value: id,
        description: paused
          ? 'The old workload can no longer act. A steward can still present the saved appointment from an authorized wallet.'
          : 'The journal creates a separate Smart Agent for its reviewer. Custody rules decide who can sign. The vault keeps its records through a change of server.',
        check: 'Check the full chain and address, then verify control under the account’s current rules.',
        rows: [
          ['Account', 'OP Mainnet · 0x22…22'],
          ['Reviewer VC', appointed ? 'In the vault' : 'None yet'],
          ['Editor grant', delegated ? 'Profile only' : 'None'],
          ['Workload grant', live ? 'Catalog only' : paused ? 'Withdrawn' : 'None'],
        ],
      };
    case 'profile':
      return {
        title: 'Check citations',
        subtitle: 'Owner declaration',
        value: 'journal:checkCitations',
        description: delegated
          ? 'An editor may change the description from an authorized wallet. The editor cannot transfer custody, read papers or pass the permission to another agent.'
          : listed
            ? 'The approved profile says Meridian can match references against the journal catalog. The profile can travel independently of an A2A card.'
            : 'The editors are drafting the job description. They can define inputs, outputs and scope before choosing any software.',
        check: delegated
          ? 'Check the delegate’s signature, action, scope, expiry and current authority before each edit.'
          : 'Match the profile digest to the owner’s approved version. A listing alone gives no assurance about accuracy.',
        rows: [
          ['Profile', listed ? (invited ? 'Private' : 'Public') : 'Draft'],
          ['Input', 'Reference list'],
          ['Editor', delegated ? 'Until March 31' : 'No delegate'],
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
          value: listed ? 'Second journal · discovery only' : 'Unlisted account',
          description: live
            ? 'The resolver selects a signed record for this recipient. The invited journal can refresh it after a move while its discovery grant remains valid.'
            : paused
              ? 'The service has stopped and the old key has lost authority. A remembered address confers no permission.'
              : listed
                ? 'The invitation identifies Meridian’s account, the recipient and where to check for updates. The profile is shared directly. There is no live A2A address yet.'
                : 'The account exists without a public name. The editors can give selected partners a private way to locate it later.',
          check: live
            ? 'Check the target account, publisher, audience, sequence, expiry and endpoint proof. Check task permission separately.'
            : 'Check the recipient and signed grant before returning any record. Finding a route never grants a task.',
          rows: [
            ['Public listing', 'None'],
            ['Discovery grant', listed ? 'Second journal' : 'None'],
            ['Service route', live ? 'Privately resolved' : paused ? 'Withdrawn' : 'None yet'],
            ['Manuscript access', 'None'],
          ],
        };
      return {
        title: 'Public listing',
        subtitle: 'AP name and ERC-8004',
        value: listed ? 'meridian.svc' : 'No registration yet',
        description: listed
          ? 'The AP name points to the approved profile. An external adapter can publish its digest in an ERC-8004 registration. Each directory has its own record.'
          : 'Registration is optional. The account already exists and can hold credentials without a listing.',
        check: 'Verify the owner, name epoch and current account binding. A registration can change hands.',
        rows: [
          ['Profile hash', listed ? 'Published' : 'Absent'],
          ['A2A service', live ? 'Listed' : 'Absent'],
          ['Directory', live ? 'Available' : listed ? 'Declared only' : 'Unlisted'],
        ],
      };
    case 'issuer':
      return {
        title: 'Editorial board',
        subtitle: 'Credential issuer',
        value: 'ApprovedReviewerCredential',
        description: appointed
          ? 'The journal’s own account signed an appointment naming Meridian. Meridian holds the original VC. The board keeps the evidence behind its decision.'
          : 'The board can appoint the account before testing a deployment. Its statement concerns the reviewer’s standing with the journal.',
        check: 'Verify historical issuer authority and current trust, suspension and revocation.',
        rows: [
          ['Issuer', 'Journal account'],
          ['Subject', 'Meridian'],
          ['Appointment', appointed ? 'Current' : 'Pending'],
        ],
      };
    case 'verifier':
      return {
        title: 'Second journal',
        subtitle: 'Presentation verifier',
        value: appointed ? 'VC + fresh VP' : 'Request pending',
        description: appointed
          ? 'The verifier sends a one-use challenge. Meridian’s wallet signs a presentation for this audience. The verifier checks both proofs using shared chain state.'
          : 'A second editor wants evidence of Meridian’s appointment. The profile alone can only tell the editor what the owner claims.',
        check:
          'Match the nonce, audience, expiry and holder. Reject a replay. A valid presentation gives no manuscript access.',
        rows: [
          ['Appointment', appointed ? 'Verified' : 'No evidence'],
          ['Challenge', appointed ? 'Consumed' : 'Not sent'],
          ['Agent server', 'Unneeded'],
        ],
      };
    case 'service':
      return {
        title: live ? 'A2A service' : paused ? 'Service paused' : 'No workload yet',
        subtitle: 'Optional execution',
        value: live
          ? invited
            ? 'Private A2A · no public DID document'
            : 'did:web:meridian.example'
          : 'No active interface',
        description: live
          ? 'The AIMS model gives the caller a workload identity. A binding connects its key to Meridian. The Agent Card advertises A2A and the framework can reach the catalog via MCP.'
          : paused
            ? 'The old route is withdrawn and its delegate has lost access. A replacement must pass testing and receive its own grant.'
            : 'There is no process listening for tasks. The future service can use an approved subset of the profile once its tools and permissions are tested.',
        check: live
          ? 'Check the account binding, signed card and live route. Enforce the actual grant at the document service.'
          : 'A missing route prevents dispatch. It says nothing about ownership or credential validity.',
        rows: [
          ['Workload key', live ? 'Enrolled' : paused ? 'Withdrawn' : 'Unassigned'],
          ['Agent Card', live ? (invited ? 'Shared privately' : 'Published') : paused ? 'Withdrawn' : 'Absent'],
          ['Send a task', live ? 'With permission' : 'Unavailable'],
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
      aria-label="Meridian agent lifecycle simulation"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) dismiss();
      }}
    >
      <div className={s.top}>
        <span className={s.eyebrow}>
          <i />
          {phase < 4 ? 'Before deployment' : phase === 4 ? 'Workload live' : 'Workload offline'}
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
            <span>Account</span>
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
        Illustrative account and discovery records. Select a building to inspect it. The account-only proof flow is
        a proposal.
      </figcaption>
    </figure>
  );
}
