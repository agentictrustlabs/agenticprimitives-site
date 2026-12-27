'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { actorName, AgentLifecycleMap, type Actor } from './AgentLifecycleMap';
import s from './AgentLifecycle.module.css';

const phases = [
  {
    name: 'Identity',
    focus: 'agent',
    heading: 'Meridian already has an identity and a vault',
    caption:
      'Maya signs in to Home by email or a supported social account. As Meridian’s custodian, she can manage its profile before anyone connects a citation checker.',
  },
  {
    name: 'Profile',
    focus: 'profile',
    heading: 'Publish the intended work',
    caption: 'A publisher can find Meridian in a directory. Its listing says citation checking is planned.',
  },
  {
    name: 'Proof',
    focus: 'verifier',
    heading: 'Prove an appointment',
    caption:
      'The journal issues an appointment credential (VC). Maya approves a fresh presentation (VP) for a second journal. The checker is still disconnected.',
  },
  {
    name: 'Delegate',
    focus: 'profile',
    heading: 'Let Jules update the profile',
    caption:
      'Maya gives Jules permission to edit the public profile. The permission expires March 31 and excludes manuscript access.',
  },
  {
    name: 'Connect',
    focus: 'service',
    heading: 'Connect the citation checker',
    caption:
      'Citation checking is now available. Maya lets the new service query the catalog. Reading a manuscript still requires permission from its owner.',
  },
  {
    name: 'Pause',
    focus: 'agent',
    heading: 'Pause citation checking',
    caption:
      'The checker loses its permission. Meridian keeps its identity and vault. Maya can still present its appointment, and Jules can still maintain the profile.',
  },
] as const;

const invitedStages: Record<number, { heading: string; caption: string }> = {
  0: {
    heading: 'Keep the agent unlisted',
    caption:
      'Maya manages Meridian in Home. Its records stay in its vault and its name stays private. It needs no public directory entry or website.',
  },
  1: {
    heading: 'Invite a second journal',
    caption:
      'Maya shares the profile and gives one publisher permission to look up a future service address. Citation checking is still unavailable.',
  },
  3: {
    heading: 'Delegate one task to an editor',
    caption:
      'Jules can update the private profile through March 31. The other journal’s invitation gives it no editing rights.',
  },
  4: {
    heading: 'Resolve a private route',
    caption:
      'An invited journal can now find the citation checker using a signed service record. The service checks permission separately for every request.',
  },
  5: {
    heading: 'Withdraw the private route',
    caption:
      'A saved address gives no access. Meridian’s vault stays available, and invited partners can look up the replacement when it is ready.',
  },
};

function detail(key: Actor, step: number, invited: boolean) {
  const listed = step >= 1,
    appointed = step >= 2,
    delegated = step >= 3,
    live = step === 4,
    paused = step === 5;
  switch (key) {
    case 'agent':
      return {
        title: 'Meridian',
        subtitle: 'Identity and custody',
        value: 'Managed by Maya in Home',
        description: paused
          ? 'Maya can still present Meridian’s appointment. Only the citation checker lost its permission. The shared vault service keeps running.'
          : 'Maya manages Meridian and her own person agent. Each has its own identity and private vault. The journal’s appointment belongs to Meridian.',
        check: 'Home checks who signed in, then verifies that this sign-in is authorized to manage Meridian.',
        rows: [
          ['Custodian', 'Maya'],
          ['Private vault', 'Available'],
          ['Appointment', appointed ? 'In the vault' : 'None yet'],
          ['Editor grant', delegated ? 'Profile only' : 'None'],
          ['Checker access', live ? 'Catalog only' : paused ? 'Withdrawn' : 'None'],
        ],
      };
    case 'profile':
      return {
        title: 'Check citations',
        subtitle: 'Owner declaration',
        value: 'journal:checkCitations',
        description: delegated
          ? 'Jules can update the description after signing in. This permission excludes changing who manages Meridian, reading manuscripts or giving another editor access.'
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
          value: listed ? 'Second journal · discovery only' : 'Unlisted agent',
          description: live
            ? 'The resolver selects a signed record for this recipient. The invited journal can refresh it after a move while its discovery grant remains valid.'
            : paused
              ? 'The service has stopped and the old key has lost authority. A remembered address confers no permission.'
              : listed
                ? 'The invitation identifies Meridian and its intended recipient. It tells the recipient where to check for a citation service later.'
                : 'Meridian exists without a public name. The editors can give selected partners a private way to locate it later.',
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
        subtitle: 'Public discovery',
        value: listed ? 'meridian.svc' : 'No registration yet',
        description: listed
          ? 'The public name points to the approved profile. Another directory can list the same capability. Each directory keeps its own record.'
          : 'Registration is optional. Meridian can already hold credentials in its vault without a listing.',
        check: 'Check that Meridian still controls this listing. A registration can change hands.',
        rows: [
          ['Profile', listed ? 'Published' : 'Absent'],
          ['Checker route', live ? 'Listed' : 'Absent'],
          ['Directory', live ? 'Available' : listed ? 'Declared only' : 'Unlisted'],
        ],
      };
    case 'issuer':
      return {
        title: 'Editorial board',
        subtitle: 'Credential issuer',
        value: 'ApprovedReviewerCredential',
        description: appointed
          ? 'The journal signed an appointment identifying Meridian. The original credential stays in Meridian’s vault. The board keeps the evidence behind its decision.'
          : 'The board can appoint Meridian before the citation checker is connected. The appointment confirms Meridian’s role with this journal.',
        check: 'Verify historical issuer authority and current trust, suspension and revocation.',
        rows: [
          ['Issuer', 'Journal'],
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
          ? 'Maya reviews who is asking and approves sharing. The publisher checks the journal’s credential and Meridian’s fresh reply. It gets no access to the vault.'
          : 'A second editor wants evidence of Meridian’s appointment. The profile alone can only tell the editor what the owner claims.',
        check:
          'Check who replied, who the reply was intended for and whether it is fresh. Refuse a used reply.',
        rows: [
          ['Appointment', appointed ? 'Verified' : 'No evidence'],
          ['Challenge', appointed ? 'Consumed' : 'Not sent'],
          ['Checker required', 'No'],
        ],
      };
    case 'service':
      return {
        title: live ? 'Citation checking' : paused ? 'Checker paused' : 'No checker yet',
        subtitle: 'Execution resource',
        value: live
          ? invited
            ? 'Private A2A · no public DID document'
            : 'Public A2A · optional web identity'
          : 'Vault still available',
        description: live
          ? 'The checker proves it serves Meridian and can query the catalog. An Agent Card tells partners how to reach the service. The vault runs separately.'
          : paused
            ? 'The old route is withdrawn and its delegate has lost access. A replacement must pass testing and receive its own grant.'
            : 'Meridian’s identity and vault already work. A future citation checker will need its own permission to reach the catalog.',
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
          {phase < 4 ? 'Agent active' : phase === 4 ? 'Checker connected' : 'Checker paused'}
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
        Select a building to inspect it. Meridian and its vault stay active at every step. The credential exchange
        without a web issuer is a proposal.
      </figcaption>
    </figure>
  );
}
