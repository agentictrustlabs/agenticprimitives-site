'use client';

import { useState } from 'react';
import { Check, CircleHelp, X, Church, Landmark, UserRound, TicketCheck, ChevronRight } from 'lucide-react';
import s from './ProofComparison.module.css';

const scenarios = [
  {
    name: 'Wrong church',
    question: 'Can a genuine credential fail?',
    explanation: 'Yes. Harbor issued this credential for Riverside Church. The workshop needs Grace Church. Both churches use Harbor, so checking the signature alone would admit the wrong person.',
    web: 'reject',
    account: 'reject',
  },
  {
    name: 'Wrong issuer',
    question: 'Can any estate sign for Grace Church?',
    explanation: 'This credential names Grace Church, but a different estate signed it. The organizer does not trust that estate to confirm Grace Church membership. Both routes refuse it.',
    web: 'reject',
    account: 'reject',
  },
  {
    name: 'No public name',
    question: 'Can both proofs pass without a name?',
    explanation: 'Yes. Maya can show control of her agent without a name. The organizer verifies Harbor’s claim and her fresh reply. If all ten seats are taken, Maya still has to wait.',
    web: 'pass',
    account: 'pass',
  },
  {
    name: 'Workload paused',
    question: 'Does Maya need a personal server?',
    explanation: 'Maya’s dedicated software is paused. Shared Home services and the requester’s reply address still work. For the account route, Maya can sign through her account and has a private copy of the evidence.',
    web: 'pass',
    account: 'pass',
  },
  {
    name: 'Issuer site down',
    question: 'Why do the results differ?',
    explanation: 'This verifier has no cached issuer keys or fresh status lists. It cannot reach the estate website. For the account credential it can check the original signature and current status using shared chain data and Maya’s private evidence.',
    web: 'unknown',
    account: 'pass',
  },
  {
    name: 'Chain unavailable',
    question: 'What do both routes need?',
    explanation: 'The verifier cannot confirm who controls Maya’s agent now. The account route also needs chain evidence for the issuer and credential status. Missing evidence leaves the result open.',
    web: 'unknown',
    account: 'unknown',
  },
  {
    name: 'Revoked',
    question: 'What if the estate withdraws approval?',
    explanation: 'Grace Church ended the membership. Harbor revoked the credential in each example. Their signatures remain genuine, but their current status prevents the organizer from accepting either one.',
    web: 'reject',
    account: 'reject',
  },
  {
    name: 'Replayed',
    question: 'Can someone reuse Maya’s reply?',
    explanation: 'The organizer already accepted this presentation once. Its challenge was consumed. The verifier refuses a second use even if the credential is current. Maya can answer a new request.',
    web: 'reject',
    account: 'reject',
  },
] as const;

const outcomes = {
  pass: { label: 'Verified', Icon: Check },
  unknown: { label: 'Cannot verify', Icon: CircleHelp },
  reject: { label: 'Rejected', Icon: X },
};

const parts = {
  church: {
    label: 'Grace Church',
    question: 'Who decides who belongs?',
    explanation: 'The church records Maya’s acceptance and its admission decision privately. The credential identifies this organization by its own stable agent identifier, even if another church shares its name.',
  },
  estate: {
    label: 'Harbor Estate',
    question: 'Who signs for the church?',
    explanation: 'Harbor governs Grace Church. It checks the active membership record, issues the credential to Maya and maintains its status. The organizer independently checks that Harbor may issue for this church.',
  },
  organizer: {
    label: 'Organizer',
    question: 'Who decides about the seat?',
    explanation: 'The organizer verifies the membership claim and Maya’s one-time reply. Then it checks whether any seats remain. The organizer never needs access to the church’s full membership roll.',
  },
  maya: {
    label: 'Maya’s agent',
    question: 'Who is presenting?',
    explanation: 'Maya holds Harbor’s signed statement of membership in Grace Church in her vault. She can present it without a public name. She approves the request before her agent signs a reply for this organizer.',
  },
  issuer: {
    label: 'Issuer website',
    question: 'What does the estate publish?',
    explanation: 'Resolving Harbor’s web DID returns its verification keys. The organizer uses the matching key to check Harbor’s signature. It also checks issuer trust and fresh suspension and revocation lists.',
  },
  chain: {
    label: 'Chain record',
    question: 'Where is the credential?',
    explanation: 'Harbor publishes a scheduled batch digest. Maya holds the credential and its private inclusion evidence. The organizer checks Harbor’s signature against its account at issuance and checks the latest signed status update.',
  },
};
type Part = keyof typeof parts;
const participants = [
  ['church', Church, 'Admits Maya'],
  ['estate', Landmark, 'Issues proof'],
  ['maya', UserRound, 'Presents proof'],
  ['organizer', TicketCheck, 'Checks proof'],
] as const;

function Illustration({ part }: { part: Part }) {
  return (
    <svg viewBox="-81 -104 162 156" aria-hidden="true">
      <ellipse cy="21" rx="72" ry="26" fill="#020d1d" opacity=".55" />
      {[10, 0].map((y) => (
        <g key={y} transform={`translate(0 ${y})`} stroke="currentColor" strokeWidth=".85">
          <path d="M-71 0 0 35 71 0V7L0 42-71 7Z" fill="#122a43" />
          <path d="M-71 0 0-35 71 0 0 35Z" fill="#16314b" />
          <path d="M-56 0 0-28 56 0 0 28Z" fill="currentColor" fillOpacity=".12" />
        </g>
      ))}
      {part === 'maya' && (
        <>
          <path d="M-38-6 5 15 38-1V-57L-5-78-38-62Z" fill="#bd762f" />
          <path d="M-38-62 5-41 38-57-5-78Z" fill="#ffdc92" />
          <path d="M5-41 38-57V-1L5 15Z" fill="#915224" />
          <g transform="matrix(1 .49 0 1 -39 -61)">
            <rect width="45" height="55" rx="4" stroke="#ffe9b7" fill="#f7b652" />
            <rect x="6" y="6" width="33" height="43" rx="3" fill="#a45d22" stroke="#ffeec9" />
            <circle cx="22.5" cy="27" r="10" stroke="#ffecc5" strokeWidth="3" />
            <path d="M23 20V34M16 27H30" stroke="white" strokeWidth="2" />
          </g>
          <g transform="matrix(1 -.48 0 1 -4 -73)">
            <rect width="56" height="34" rx="4" fill="#bf893c" />
            <rect y="-3" width="56" height="34" rx="4" fill="#fff0cf" />
            <path d="M8 8H46M8 15H32M8 22H21" stroke="#a26730" strokeWidth="3" />
            <circle cx="45" cy="23" r="7" fill="#bf782b" />
            <path d="M41 23l3 3 5-6" fill="none" stroke="white" strokeWidth="2" />
          </g>
        </>
      )}
      {part === 'issuer' && (
        <g transform="matrix(1 .48 0 1 -42 -93)">
          <path d="M23 74H69L53 88H7Z" fill="#9cbfe9" />
          <path d="M33 60H50V80H33Z" fill="#548eca" />
          <rect x="4" y="-2" width="87" height="67" rx="5" fill="#5785b0" />
          <rect width="87" height="67" rx="5" fill="#dcecff" stroke="#fff" />
          <rect x="4" y="5" width="79" height="57" rx="3" fill="#204575" />
          {[10, 16, 22].map((x) => <circle key={x} cx={x} cy="11" r="1.9" fill="currentColor" />)}
          <path d="M4 17H83M48 29H76M48 38H71M48 47H62" stroke="currentColor" strokeWidth="2.5" />
          <g stroke="#aedcff" strokeWidth="1.8" fill="none">
            <circle cx="26" cy="39" r="15" />
            <ellipse cx="26" cy="39" rx="7" ry="15" />
            <path d="M11 39H41M13 32H39M13 46H39" />
          </g>
        </g>
      )}
      {part === 'chain' && (
        <>
          {[-12, -34, -56].map((y) => (
            <g key={y} transform={`translate(0 ${y})`} stroke="#b6f9ef" strokeWidth="1">
              <path d="M-50 0 0 24 50 0V13L0 37-50 13Z" fill="#226d70" />
              <path d="M-50 0 0-24 50 0 0 24Z" fill="#75dace" />
              <path d="M0 24V37" />
              <path d="M-40 10-22 19M40 10 35 12M30 15 25 17" strokeWidth="3" />
            </g>
          ))}
          <path d="M-18-59 -2-51 20-62" fill="none" stroke="#185657" strokeWidth="5" />
        </>
      )}
    </svg>
  );
}

export function ProofComparison() {
  const [scenario, select] = useState(0);
  const [part, inspect] = useState<Part | null>(null);
  const current = scenarios[scenario]!;
  const detail = part ? parts[part] : current;
  const route = (kind: 'web' | 'account') => {
    const { label, Icon } = outcomes[current[kind]];
    return (
      <button
        type="button"
        className={s[kind]}
        data-result={current[kind]}
        onClick={() => inspect(null)}
        aria-controls="proof-explanation"
      >
        <span>{kind === 'web' ? 'Web route' : 'Account route'}</span>
        <b>{kind === 'web' ? 'Web issuer' : 'Account only'}</b>
        <strong><Icon size={17} strokeWidth={2.5} />{label}</strong>
      </button>
    );
  };

  return (
    <figure id="proof-comparison" className={s.figure} aria-label="Church membership verification simulation">
      <div className={s.title}>
        <span>Church membership · Simulation</span>
        <strong>Can Maya prove she belongs to Grace Church?</strong>
      </div>
      <div className={s.people} role="group" aria-label="How the credential travels">
        {participants.map(([key, Icon, action], index) => (
          <button key={key} type="button" aria-label={parts[key].label} aria-pressed={part === key}
            onClick={() => inspect(part === key ? null : key)} aria-controls="proof-explanation">
            <Icon size={23} aria-hidden="true" />
            <span><b>{parts[key].label}</b>{action}</span>
            {index < 3 && <ChevronRight aria-hidden="true" size={18} />}
          </button>
        ))}
      </div>
      <div className={s.choices} role="group" aria-label="Change the scenario">
        {scenarios.map(({ name }, i) => (
          <button key={name} type="button" aria-pressed={scenario === i} onClick={() => { select(i); inspect(null); }}>
            {name}
          </button>
        ))}
      </div>
      <div className={s.body}>
        <div className={s.map}>
          <svg viewBox="0 0 900 420" preserveAspectRatio="none" aria-hidden="true" className={s.paths}>
            {(['web', 'account'] as const).map((key, i) => {
              const y = i === 0 ? 105 : 315;
              return (
                <g key={key} data-result={current[key]}>
                  <path d={`M145 210H192L310 ${y}H728`} />
                  <path d={`M145 210H192L310 ${y}H728`} className={s.pulse} />
                </g>
              );
            })}
          </svg>
          {(['maya', 'issuer', 'chain'] as const).map((key) => (
            <button key={key} type="button" className={s[key]} aria-pressed={part === key}
              onClick={() => inspect(part === key ? null : key)} aria-controls="proof-explanation">
              <Illustration part={key} />
              <b>{parts[key].label}</b>
            </button>
          ))}
          {route('web')}
          {route('account')}
        </div>
        <div id="proof-explanation" className={s.detail} role="region" aria-live="polite" aria-atomic="true" aria-label="Explanation">
          <span>{part ? parts[part].label : 'Proof check'}</span>
          <strong>{detail.question}</strong>
          <div>{detail.explanation}</div>
          {part && <button type="button" onClick={() => inspect(null)}>Back to results</button>}
          <div className={s.sr}>
            Web issuer · {outcomes[current.web].label}. Account only · {outcomes[current.account].label}.
          </div>
        </div>
      </div>
      <figcaption>Both routes ask about Grace Church. Select a participant, symbol or result to explore the check. This simulation uses fictional records.</figcaption>
    </figure>
  );
}
