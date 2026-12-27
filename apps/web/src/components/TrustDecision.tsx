'use client';

import { useState } from 'react';
import { CheckCircle2, LockKeyhole } from 'lucide-react';
import s from './TrustDecision.module.css';

const presentations = {
  account: [
    'Proof of appointment (VP)',
    'Meridian’s identity, the journal’s appointment and a response signed for this request.',
  ],
  sd: ['SD-JWT disclosure', 'The signed training level of 3. The issuer’s signature can link repeated visits.'],
  bbs: [
    'BBS derived proof',
    'The disclosed training level of 3 in a fresh proof. The reviewer’s identity stays hidden.',
  ],
  anon: ['AnonCreds', 'A proof that training is at least level 2, bound to the holder’s secret.'],
  open: ['OpenAC', 'A proof that the training rule passed, bound to this request and a compatible device key.'],
} as const;
type Proof = keyof typeof presentations;

const states = {
  current: ['Current', ''],
  suspended: ['Suspended', 'The issuer has paused this credential. Check again after reinstatement.'],
  revoked: ['Revoked', 'The issuer has withdrawn this credential. A new credential is needed.'],
  stale: [
    'Missing or stale',
    'There is no fresh status evidence. The verifier cannot assume the credential is current.',
  ],
} as const;
type Status = keyof typeof states;

export function TrustDecision() {
  const [read, setRead] = useState(false);
  const [proof, setProof] = useState<Proof>('anon');
  const [status, setStatus] = useState<Status>('current');
  const [trusted, setTrusted] = useState(true);
  const [fresh, setFresh] = useState(true);
  const [running, setRunning] = useState(true);
  const [grant, setGrant] = useState(false);

  function evaluate() {
    if (!trusted) return 'The journal does not recognize this issuer for the claim presented.';
    if (!fresh) return 'The response is expired, reused or intended for another verifier. Request a fresh proof.';
    if (status !== 'current') return states[status][1];
    if (!read) {
      if (proof === 'account')
        return 'The appointment identifies Meridian and gives no training evidence. Ask for a private qualification proof.';
      if (proof === 'sd' || proof === 'bbs')
        return 'This disclosure reveals the exact level. The screening policy allows only the threshold result.';
    } else {
      if (proof !== 'account')
        return 'Training evidence alone cannot identify the appointed reviewer. Request proof of appointment (VP).';
      if (!running) return 'Citation checking is paused. The appointment can still be valid.';
      if (!grant)
        return 'The appointment checks out. The owner must also authorize this checker to read manuscript 17.';
    }
    return null;
  }

  const reason = evaluate();
  const result = reason
    ? read
      ? 'Withhold access'
      : 'Withhold approval'
    : read
      ? 'Allow one read'
      : 'Eligible for the shortlist';
  const ResultIcon = reason ? LockKeyhole : CheckCircle2;
  return (
    <figure id="agent-trust" className={s.figure} aria-label="Manuscript 17 policy simulator">
      <div className={s.caption}>Journal policy simulator</div>
      <div className={s.modes}>
        <button type="button" aria-pressed={!read} onClick={() => setRead(false)}>
          Private screening
        </button>
        <button type="button" aria-pressed={read} onClick={() => setRead(true)}>
          Read manuscript 17
        </button>
      </div>
      <div className={s.controls}>
        <label>
          Presentation
          <select value={proof} onChange={(e) => setProof(e.target.value as Proof)}>
            {Object.entries(presentations).map(([id, [name]]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Credential status
          <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            {Object.entries(states).map(([id, [name]]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={s.checks}>
        <label>
          <input type="checkbox" checked={trusted} onChange={(e) => setTrusted(e.target.checked)} />
          Issuer trusted for this claim
        </label>
        <label>
          <input type="checkbox" checked={fresh} onChange={(e) => setFresh(e.target.checked)} />
          Fresh proof for this verifier
        </label>
        {read && (
          <>
            <label>
              <input type="checkbox" checked={running} onChange={(e) => setRunning(e.target.checked)} />
              Citation checker connected
            </label>
            <label>
              <input type="checkbox" checked={grant} onChange={(e) => setGrant(e.target.checked)} />
              Owner grants this checker one read
            </label>
          </>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={s.disclosure}>
          <b>What the editor receives</b> {presentations[proof][1]}
        </div>
        <div className={s.result} data-blocked={!!reason}>
          <ResultIcon size={24} aria-hidden="true" />
          <div>
            <strong>{result}</strong>
            {reason ??
              (read
                ? 'Release manuscript 17 for this review. Record the decision and consume the grant.'
                : 'The reviewer meets the training requirement. The manuscript remains private.')}
          </div>
        </div>
      </div>
      <figcaption>
        Illustrative policy only. It assumes compatible proof software, valid cryptography and a separate source of
        status evidence. No personal records are accessed.
      </figcaption>
    </figure>
  );
}
