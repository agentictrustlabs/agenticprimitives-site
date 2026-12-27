'use client';

import { useState } from 'react';
import styles from './CredentialTiming.module.css';

// AP1 study, 26–27 December 2026. Each row is one complete first visit.
// Home and both estate cards share a start time. Only the two page phases add up.
const runs = [
  { label: 'Earlier', home: 11.9, estate: 17.1, preview: 3.8, claim: 29.2, total: 53.5 },
  { label: 'Interim 1', home: 14.0, estate: 25.6, preview: 4.8, claim: 28.7, total: 63.5 },
  { label: 'Interim 2', home: 13.7, estate: 20.2, preview: 4.8, claim: 24.6, total: 52.7 },
  { label: 'Interim 3', home: 11.0, estate: 16.5, preview: 6.5, claim: 21.7, total: 48.1 },
  { label: 'Latest A', home: 10.4, estate: 16.4, preview: 5.8, claim: 14.1, total: 39.7 },
  { label: 'Latest B', home: 10.3, estate: 18.4, preview: 6.6, claim: 13.2, total: 40.7 },
] as const;
const seconds = (n: number) => n.toFixed(1) + ' s';
const longest = Math.max(...runs.map(r => r.total));
const width = (n: number) => (100 * n / longest) + '%';

export function CredentialTiming() {
  const [run, setRun] = useState<(typeof runs)[number]>(runs[runs.length - 1]!);
  return (
    <figure className={styles.chart} aria-label="AP1 first visit timings">
      <figcaption>Page open to all three saved</figcaption>
      <div className={styles.legend}>
        <span>Before Claim</span><span>Claim to name saved</span>
      </div>
      <div role="group" aria-label="Choose a measured visit">
        {runs.map(item => {
          const before = item.total - item.claim;
          return (
            <button key={item.label} type="button" aria-pressed={run === item} onClick={() => setRun(item)}
              aria-label={item.label + ', ' + seconds(before) + ' before Claim, ' + seconds(item.claim) + ' after Claim, ' + seconds(item.total) + ' total'}>
              <span>{item.label}</span>
              <span className={styles.track} aria-hidden="true">
                <span style={{ width: width(before) }}>{before.toFixed(1)}</span>
                <span style={{ width: width(item.claim) }}>{item.claim.toFixed(1)}</span>
              </span>
              <strong>{seconds(item.total)}</strong>
            </button>
          );
        })}
      </div>
      <div className={styles.hint}>Select a visit to see its milestones. All times are in seconds.</div>
      <div aria-live="polite" aria-atomic="true" className={styles.detail}>
        <strong>{run.label} · From code entry</strong>
        <dl>
          <div><dt>Home usable</dt><dd>{seconds(run.home)}</dd></div>
          <div><dt>Member and Email both saved</dt><dd>{seconds(run.estate)}</dd></div>
        </dl>
        <div className={styles.note}>The pair finished {seconds(run.estate - run.home)} after Home became usable.</div>
        <strong>Separate name measurements</strong>
        <dl>
          <div><dt>Check name and price</dt><dd>{seconds(run.preview)}</dd></div>
          <div><dt>Press Claim to Name Registered saved</dt><dd>{seconds(run.claim)}</dd></div>
        </dl>
      </div>
    </figure>
  );
}
