'use client';

import { useState } from 'react';
import { CheckCircle2, LockKeyhole } from 'lucide-react';
import s from './TrustDecision.module.css';

const presentations = {
  account: [
    'Proof of approval (VP)',
    'The Invoice Processing Service’s identity, its Approved Invoice Processor credential from Northstar’s procurement team and a signed response to this request.',
  ],
  sd: [
    'SD-JWT disclosure',
    'The independent assessor’s signed data protection rating of 3. The issuer’s signature can link repeated visits.',
  ],
  bbs: ['BBS derived proof', 'A fresh proof of the exact rating of 3. The service’s identity stays hidden.'],
  anon: [
    'AnonCreds',
    'Proof that the service’s data protection rating is at least 2. Its identity and exact rating stay private.',
  ],
  open: [
    'OpenAC',
    'Proof that the rating is at least 2, bound to this request and a device key. The service’s identity and exact rating stay private.',
  ],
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
    if (!trusted) return 'Northstar does not recognize this issuer for the claim presented.';
    if (!fresh) return 'The response is expired, reused or intended for another verifier. Request a fresh proof.';
    if (status !== 'current') return states[status][1];
    if (!read) {
      if (proof === 'account')
        return 'The approval identifies the service. Ask for private proof that the data protection rating is at least 2.';
      if (proof === 'sd' || proof === 'bbs')
        return 'This disclosure reveals the exact rating. Screening allows only proof that the rating is at least 2.';
    } else {
      if (proof !== 'account')
        return 'A rating cannot establish which service Northstar approved. Request proof of approval (VP).';
      if (!running) return 'The invoice matcher is paused. The service can keep its approval.';
      if (!grant)
        return 'The service’s approval checks out. The invoice owner must also authorize this matcher to read invoice 17.';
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
    <figure id="agent-trust" className={s.figure} aria-label="Invoice 17 policy simulator">
      <div className={s.caption}>Northstar · Accounts payable simulator</div>
      <div className={s.modes}>
        <button type="button" aria-pressed={!read} onClick={() => setRead(false)}>
          Private screening
        </button>
        <button type="button" aria-pressed={read} onClick={() => setRead(true)}>
          Read invoice 17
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
              Invoice matcher connected
            </label>
            <label>
              <input type="checkbox" checked={grant} onChange={(e) => setGrant(e.target.checked)} />
              Owner grants this matcher one read
            </label>
          </>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={s.disclosure}>
          <b>What the accounts payable portal receives</b> {presentations[proof][1]}
        </div>
        <div className={s.result} data-blocked={!!reason}>
          <ResultIcon size={24} aria-hidden="true" />
          <div>
            <strong>{result}</strong>
            {reason ??
              (read
                ? 'The matcher reads invoice 17 once and flags a mismatch. The supplier billed for 12 chairs, but purchase order 42 lists 10. The service has no permission to pay.'
                : 'The service meets the data protection requirement. Its identity and exact rating stay private. Invoice 17 remains inaccessible.')}
          </div>
        </div>
      </div>
      <figcaption>
        This simulation assumes valid signatures, compatible proof software and a separate source of status evidence.
        For the invoice check, assume Northstar has delegated matching to the connected program. The owner’s grant
        controls the read. No invoice is accessed or paid.
      </figcaption>
    </figure>
  );
}
