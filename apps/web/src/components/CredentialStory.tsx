'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, RotateCcw } from 'lucide-react';
import { CredentialJourney, VC_STEPS, vcLabel } from '@apsite/diagrams';

const LAST = VC_STEPS.length - 1;
const number = (n: number) => String(n).padStart(2, '0');
const controls = 'inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-white/20 px-3 text-sm font-semibold hover:bg-white/10 disabled:opacity-40';

// Compare Home's three cards under different conditions, independently of the playback position.
const cards = ['Estate Member', 'Email Verified', 'Name Registered'] as const;
const cases = [
  { label: 'All current', states: ['Issued', 'Issued', 'Issued'],
    detail: 'Maya’s agent holds all three credentials. Each passed its latest check.' },
  { label: 'No fresh receipt', states: ['Issued', 'Needs action', 'Issued'],
    detail: 'Maya’s first mailbox receipt expired before issuance started. She can choose Verify my email. Her membership and name checks still pass.' },
  { label: 'Waiting for status', states: ['Being issued…', 'Being issued…', 'Issued'],
    detail: 'AP1 signed both credentials and needs fresh confirmation of its public status lists before delivery. Home checks again automatically. The name has its own issuer.' },
  { label: 'Name unconfirmed', states: ['Issued', 'Issued', 'Needs action'],
    detail: 'Maya owns the name, but the naming issuer could not confirm the registration evidence. She can check the existing name again without buying it twice.' },
  { label: 'Membership revoked', states: ['Revoked', 'Issued', 'Issued'],
    detail: 'Maya’s vault still holds the signed membership credential. AP1’s revocation list makes it unusable. The other two credentials have their own status entries.' },
] as const;

export function CredentialStory() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [small, setSmall] = useState(false);
  const [scenario, setScenario] = useState(0);
  const player = useRef<HTMLDivElement>(null);
  const step = VC_STEPS[index]!;
  const outcome = cases[scenario]!;
  const active = playing && visible;
  const ms = Math.max(8500, step.detail.split(' ').length * 330);
  const select = (n: number) => { setPlaying(false); setIndex(n); };
  const showMap = () => {
    const el = player.current;
    if (el && el.getBoundingClientRect().top < 62) el.scrollIntoView({ block: 'start' });
  };
  const toggle = () => {
    if (!playing && index === LAST) setIndex(0);
    if (!playing) showMap();
    setPlaying(!playing);
  };

  useEffect(() => {
    const el = player.current!;
    const width = window.matchMedia('(max-width: 760px)');
    const resize = () => setSmall(width.matches);
    resize();
    width.addEventListener('change', resize);
    const io = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), { threshold: .18 });
    io.observe(el);
    return () => { io.disconnect(); width.removeEventListener('change', resize); };
  }, []);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => {
      if (index === LAST) setPlaying(false);
      else setIndex(index + 1);
    }, ms);
    return () => clearTimeout(t);
  }, [index, active, ms]);

  return (
    <figure id="credential-journey" aria-label="Credential journey simulation"
      className="relative left-1/2 my-9 w-[min(100vw-2rem,1216px,max(860px,180svh-504px))] -translate-x-1/2 scroll-mt-28 overflow-hidden rounded-2xl bg-ink text-white">
      <div ref={player} tabIndex={0} role="group" aria-label="Use left and right arrows to step, or space to play and pause"
        className="scroll-mt-28 outline-offset-[-3px]" onKeyDown={e => {
          if (e.key === 'ArrowLeft') select(Math.max(index - 1, 0));
          else if (e.key === 'ArrowRight') select(Math.min(index + 1, LAST));
          else if (e.key === ' ' && e.currentTarget === e.target) toggle();
          else return;
          e.preventDefault();
        }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <span className="font-mono text-xs tracking-wider text-brass">{step.naming ? '.ME NAME' : 'AP1 HOME'} &nbsp; / &nbsp; {number(index+1)} OF {VC_STEPS.length}</span>
          <a className="inline-flex items-center gap-2 py-1 text-sm text-slate-200 hover:text-white" href="/writing/credential-journey.png" target="_blank" rel="noreferrer"><Maximize2 size={15}/>Full map</a>
        </div>
        <CredentialJourney index={index} moving={active} closeUp={small}/>
        <div className="flex h-1 gap-0.5" aria-hidden>
          {VC_STEPS.map((s,i) => <span key={s.title} className={`flex-1 ${i<=index ? 'bg-brass' : 'bg-slate-700'}`} />)}
        </div>
        <div className="grid gap-4 p-4 sm:px-6 md:grid-cols-[auto_1fr] md:gap-7">
          <div className="flex items-start gap-2">
            <button type="button" onClick={toggle} className="btn-brass h-11 min-w-28 justify-center">
              {playing ? <Pause size={16}/> : index === LAST ? <RotateCcw size={16}/> : <Play size={16}/>}
              {playing ? 'Pause' : index === LAST ? 'Replay' : 'Play'}
            </button>
            <button type="button" onClick={() => select(index - 1)} disabled={!index} className={controls} aria-label="Previous step"><ChevronLeft size={18}/></button>
            <button type="button" onClick={() => select(index + 1)} disabled={index === LAST} className={controls} aria-label="Next step"><ChevronRight size={18}/></button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div className="text-base font-semibold text-white">{vcLabel(step.from)} → {vcLabel(step.to)} <span className="ml-1 inline-block text-teal-300">· {step.packet}</span></div>
            <div className="mt-1.5 max-w-[78ch] text-[16px] leading-relaxed text-slate-200">{step.detail}</div>
          </div>
        </div>
      </div>
      <ol className="grid grid-cols-2 gap-1.5 border-t border-white/10 p-4 sm:grid-cols-3 sm:p-6 lg:grid-cols-5" aria-label="Jump to a step">
        {VC_STEPS.map((s,i) => <li key={s.title}>
          <button type="button" onClick={() => { select(i); showMap(); }} aria-current={index === i ? 'step' : undefined}
            className={`flex h-full min-h-11 w-full items-baseline gap-2 rounded-md border px-2.5 py-2.5 text-left text-[13px] font-semibold hover:bg-white/10 ${index === i ? 'border-brass bg-white/10 text-white' : 'border-white/10 text-slate-300'}`}>
            <span className={`font-mono text-[11px] ${s.naming ? 'text-violet-300' : 'text-brass'}`}>{number(i+1)}</span>{s.title}
          </button>
        </li>)}
      </ol>
      <figcaption id="credential-outcomes" className="scroll-mt-28 border-t border-white/15 bg-ink-2 px-4 py-5 sm:px-6">
        <strong className="text-base">What would Home show?</strong>
        <div className="mt-1 text-[15px] leading-relaxed text-slate-300">Assume Maya has requested all three credentials. Change one condition to compare her cards.</div>
        <div role="group" aria-label="Compare credential checks" className="mt-3 flex flex-wrap gap-2">
          {cases.map(({ label }, i) => <button key={label} type="button" aria-pressed={scenario === i} onClick={() => { setPlaying(false); setScenario(i); }}
            className={`${controls} ${scenario === i ? 'border-teal-300 bg-teal-300/10 text-teal-200' : 'text-slate-200'}`}>{label}</button>)}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {outcome.states.map((state, i) => <div key={cards[i]} className="rounded-lg border border-white/15 bg-ink px-4 py-3">
              <div className="text-sm font-medium text-slate-200">{cards[i]}</div>
              <div className={`mt-1 font-semibold ${state === 'Issued' ? 'text-teal-300' : state === 'Revoked' ? 'text-red-300' : 'text-brass'}`}>{state}</div>
            </div>)}
          </div>
          <div className="mt-3 text-[15px] leading-relaxed text-slate-200">{outcome.detail}</div>
        </div>
      </figcaption>
    </figure>
  );
}
