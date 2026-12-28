'use client';

import { useState } from 'react';
import { Check, CircleHelp, X } from 'lucide-react';
import s from './ProofComparison.module.css';

const scenarios = [
  {
    name: 'No public name',
    question: 'Can both proofs pass without a name?',
    explanation: 'Yes, once they are in contact. AP1 can already issue and store the badge without a name. For this comparison the organizer asks only for membership. The public demo also asks for proof of name ownership.',
    web: 'pass',
    account: 'pass',
  },
  {
    name: 'Workload paused',
    question: 'Does Maya need a personal server?',
    explanation: 'Maya’s dedicated software is paused. Shared Home services and the requester’s reply address still work. For the account route, Maya has an authorized signer and a private copy of the evidence.',
    web: 'pass',
    account: 'pass',
  },
  {
    name: 'Issuer site down',
    question: 'Why do the results differ?',
    explanation: 'This verifier has no cached issuer keys or fresh status lists. It cannot reach the estate website. For the separately issued account credential it can still check the original approval and current status on the chain.',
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
    explanation: 'The estate has revoked both versions. Each original signature may still check out. The website’s status list and the shared chain record now both show that the estate withdrew its approval.',
    web: 'reject',
    account: 'reject',
  },
  {
    name: 'Replayed',
    question: 'Can someone reuse Maya’s reply?',
    explanation: 'The organization already accepted this presentation once. Its challenge was consumed. The verifier refuses a second use even if the credential is current. Maya can answer a new request.',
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
  maya: {
    label: 'Maya’s agent',
    question: 'Who is presenting?',
    explanation: 'AP1 can issue Estate Member to Maya’s agent and save it in her vault without a public name. The live two-credential demo uses a name to find her. Here the organization is already in contact and asks only for membership. Both routes check current control of her agent.',
  },
  issuer: {
    label: 'Issuer website',
    question: 'What does the estate publish?',
    explanation: 'The estate publishes its verification keys and signed lists of suspensions and revocations. The organization checks Maya’s saved credential against that public evidence. The estate can do this without hosting a personal website for Maya.',
  },
  chain: {
    label: 'Chain record',
    question: 'Where is the credential?',
    explanation: 'Maya keeps the credential privately. Along with it she shares the evidence needed to match it to a dated record. The verifier checks the issuer’s authority at that time and reads current status from the chain.',
  },
};
type Part = keyof typeof parts;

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
  const [scenario, select] = useState(2);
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
        <span>{kind === 'web' ? 'AP1 credential' : 'Proposed'}</span>
        <b>{kind === 'web' ? 'Web issuer' : 'Account only'}</b>
        <strong><Icon size={17} strokeWidth={2.5} />{label}</strong>
      </button>
    );
  };

  return (
    <figure id="proof-comparison" className={s.figure} aria-label="Estate Member verification simulation">
      <div className={s.title}>
        <span>Estate Member · Simulation</span>
        <strong>Can Maya prove her membership?</strong>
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
          <span>{part ? parts[part].label : 'Organization’s decision'}</span>
          <strong>{detail.question}</strong>
          <div>{detail.explanation}</div>
          {part && <button type="button" onClick={() => inspect(null)}>Back to results</button>}
          <div className={s.sr}>
            Web issuer · {outcomes[current.web].label}. Account only · {outcomes[current.account].label}.
          </div>
        </div>
      </div>
      <figcaption>Maya has no public name. Assume private contact and two separately issued credentials. Both routes check current control of her account. Select a symbol or result for details.</figcaption>
    </figure>
  );
}
