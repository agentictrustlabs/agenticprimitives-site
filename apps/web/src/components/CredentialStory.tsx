'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Map, Scan, Pause, Play, RotateCcw, X, Layers, ArrowRight, MousePointerClick } from 'lucide-react';
import {
  CredentialJourney, issuanceSteps, verificationSteps, vcLabel, vcPlaces, vcTypes,
  type VcSite, type VcFormat, type VcScene, type VcTest, type VcType,
} from '@apsite/diagrams';
import { details } from './credential-details';
import styles from './CredentialStory.module.css';

const types = Object.keys(vcTypes) as VcType[];
const tests: VcTest[] = ['Current', 'Declined', 'Replayed VP', 'Revoked', 'Status unavailable', 'Wrong claim'];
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
  { label: 'Name status unavailable', states: ['Issued', 'Issued', 'Could not be checked'],
    detail: 'Maya has a signed name credential. Without fresh naming status, her agent cannot confirm that it is usable. A verifier requiring both Member and Name cannot approve the pair.' },
  { label: 'Membership revoked', states: ['Revoked', 'Issued', 'Issued'],
    detail: 'Maya’s vault still holds the signed membership credential. AP1’s revocation list makes it unusable. The other two credentials have their own status entries.' },
] as const;

type Focus = VcType | 'all' | 'pair';
type View = 'issue' | 'verify';
type Inspector = VcSite | 'list' | null;
export function CredentialStory() {
  const [view,setView] = useState<View>('issue');
  const [focus,setFocus] = useState<Focus>('all');
  const [format,setFormat] = useState<VcFormat>('VP');
  const [test,setTest] = useState<VcTest>('Current');
  const [index,setIndex] = useState(0);
  const [playing,setPlaying] = useState(false);
  const [visible,setVisible] = useState(false);
  const [small,setSmall] = useState(false);
  const [overview,setOverview] = useState(false);
  const [modal,setModal] = useState(false);
  const [inspect,setInspect] = useState<Inspector>(null);
  const [scenario,setScenario] = useState(0);
  const player = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<Element|null>(null);
  const touched = useRef(false);
  const issue = view==='issue';
  const kind = focus==='all'?'member':focus;
  const label = kind==='pair' ? 'Member + name' : vcTypes[kind].label;
  const steps = useMemo(()=>issue ? issuanceSteps(focus==='pair'?'all':focus) : verificationSteps(kind,format,test),[issue,focus,kind,format,test]);
  const step = steps[index]!;
  const scene: VcScene = issue && step.kind==='name' ? 'claim' : view;
  const last = steps.length-1;
  const next = steps[index+1];
  const active = playing && visible && !inspect;
  const duration = Math.max(7000,step.detail.split(' ').length * 335);
  const selected = inspect && inspect!=='list' ? inspect : undefined;
  const item = selected && details[selected];
  const subject = selected && types.find(k=>k===selected || vcTypes[k].verifier===selected);
  const outcome = cases[scenario]!;
  const places = Object.keys(vcPlaces[scene]) as VcSite[];
  const closeUp = small && !overview;

  const open = (site: Inspector) => {
    if(!inspect) trigger.current = document.activeElement;
    touched.current = true;
    setPlaying(false);
    setInspect(site);
  };
  const close = () => {
    setInspect(null);
    const restore = trigger.current;
    requestAnimationFrame(()=>{
      if (restore?.isConnected && (restore instanceof HTMLElement || restore instanceof SVGElement)) restore.focus({preventScroll:true});
      else player.current?.focus({preventScroll:true});
    });
  };
  const select = (i:number) => {
    touched.current = true;
    setInspect(null);
    setPlaying(false);
    setIndex(i);
  };
  const start = (nextView: View, type: Focus) => {
    select(0);
    setView(nextView);
    if (type==='pair') setFormat('VP');
    setFocus(type);
    setTest('Current');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
    if(inspect) requestAnimationFrame(()=>player.current?.focus({preventScroll:true}));
  };
  const toggle = () => {
    touched.current = true;
    setInspect(null);
    if (!playing && index===last) setIndex(0);
    setPlaying(!playing);
  };

  useEffect(()=>{
    const initial = new URLSearchParams(window.location.search).get('view');
    if (initial === 'verify') {
      setView('verify');
      setFocus('pair');
    } else if (initial === 'claim') setFocus('name');
    const narrow = window.matchMedia('(max-width: 760px)');
    const overlay = window.matchMedia('(max-width: 1050px)');
    const resize = () => {setSmall(narrow.matches);setModal(overlay.matches);};
    resize();
    narrow.addEventListener('change',resize);
    overlay.addEventListener('change',resize);
    const io = new IntersectionObserver(([entry])=>{
      const on = (entry?.intersectionRatio??0) >= .3;
      setVisible(on);
      if (on && !touched.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        touched.current = true;
        setPlaying(true);
      }
    },{threshold:[0,.3]});
    io.observe(player.current!);
    return ()=>{io.disconnect();narrow.removeEventListener('change',resize);overlay.removeEventListener('change',resize);};
  },[]);
  // Keep the active street in view on phones. Readers can pan to any other building.
  useEffect(()=>{
    const el = map.current;
    if (!el || !small || !overview) return;
    const x = (vcPlaces[scene][step.from]![0] + vcPlaces[scene][step.to]![0]) / 2;
    el.scrollTo({left: x / 1200 * el.scrollWidth - el.clientWidth / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  },[overview,small,step,scene]);
  useEffect(()=>{
    if (!active) return;
    const timer = setTimeout(()=>{ if(index===last) setPlaying(false); else setIndex(index+1); },duration);
    return ()=>clearTimeout(timer);
  },[index,active,duration,last]);
  useEffect(()=>{
    if (!inspect) return;
    const panel = dialog.current;
    if(modal && panel && !panel.open) panel.showModal();
    closeButton.current?.focus({preventScroll:true});
    closeButton.current?.closest('aside')?.scrollTo(0,0);
    return ()=>{if(panel?.open)panel.close();};
  },[inspect,modal]);

  const side = inspect && <aside id="vc-inspector" aria-label="Component details" className={styles.aside}>
    <div className="flex items-center justify-between gap-3">
      <button className={styles.smallButton} type="button" onClick={()=>open('list')}><Layers size={16}/> Components</button>
      <button ref={closeButton} type="button" aria-label="Close details" onClick={close} className={styles.smallButton}><X size={19}/></button>
    </div>
    {selected && item ? <div key={selected} className={styles.report}>
      <div className={styles.eyebrow}>{item.owner}</div>
      <h3>{vcLabel(selected)}</h3>
      <div className="leading-relaxed text-slate-100">{item.role}</div>
      <dl>
        <dt>Receives</dt><dd>{item.input}</dd>
        <dt>Returns</dt><dd>{item.output}</dd>
        <dt>What matters</dt><dd>{item.check}</dd>
        {item.record && <><dt>Personal vault record</dt><dd><code>{item.record}</code></dd></>}
      </dl>
      {subject && <div className="grid gap-2">
        <button type="button" className="btn-brass justify-between text-sm" onClick={()=>start('issue',subject)}>Follow issuance <ArrowRight size={16}/></button>
        <button type="button" className={styles.smallButton} onClick={()=>start('verify',subject)}>Test this verifier <ArrowRight size={16}/></button>
      </div>}
      {steps.some(s=>s.from===selected || s.to===selected) && <div className="mt-5">
        <div className={styles.eyebrow}>Jump to an exchange</div>
        {steps.map((s,i)=>s.from===selected||s.to===selected ?
          <button key={i} className={styles.link} type="button" onClick={()=>select(i)}><span>{number(i+1)}</span>{s.title}<ChevronRight size={15}/></button> : null)}
      </div>}
    </div> : <div className={styles.report}>
      <h3>Explore the map</h3>
      {places.map(site=><button type="button" key={site} className={styles.link} onClick={()=>open(site)}>{vcLabel(site)}<ChevronRight size={16}/></button>)}
    </div>}
  </aside>;

  return <figure id="credential-journey" aria-label="Credential journey simulation" className={styles.figure}
    onKeyDown={e=>{
      if(e.key==='Escape' && inspect){e.preventDefault();close();return;}
      if(inspect || e.target instanceof HTMLSelectElement) return;
      if(e.key==='ArrowLeft') select(Math.max(index-1,0));
      else if(e.key==='ArrowRight') select(Math.min(index+1,last));
      else if(e.key===' ' && e.target===player.current) toggle();
      else return;
      e.preventDefault();
    }}>
    <div className={styles.head}>
      <div role="group" aria-label="Choose flow" className={styles.switcher}>
        <button type="button" aria-pressed={scene==='issue'} onClick={()=>start('issue','all')}>Issue &amp; store</button>
        <button type="button" aria-pressed={scene==='claim'} onClick={()=>start('issue','name')}>Claim a name</button>
        <button type="button" aria-pressed={!issue} onClick={()=>start('verify','pair')}>Request &amp; verify</button>
      </div>
      <select className={styles.select} aria-label="Credential" value={focus} onChange={e=>start(view,e.target.value as Focus)}>
        {issue ? <option value="all">All credentials</option> : <option value="pair">Member + name</option>}
        {types.map(k=><option key={k} value={k}>{vcTypes[k].label}</option>)}
      </select>
      {!issue && <>
        <div role="group" aria-label="Request format" className={styles.switcher}>
          {(['VC','VP'] as const).map(f=><button key={f} type="button" aria-pressed={format===f} onClick={()=>{setFormat(f);start('verify',f==='VC'&&kind==='pair'?'member':kind);}}>{f==='VC'?'VC file':'VP proof'}</button>)}
        </div>
        <select className={styles.select} aria-label="Verification scenario" value={test} onChange={e=>{
          const condition = e.target.value as VcTest;
          setTest(condition);
          select(verificationSteps(kind,format,condition).length-1);
        }}>
          {tests.filter(t=>t!=='Replayed VP'||format==='VP').map(t=><option key={t}>{t}</option>)}
        </select>
      </>}
      <div className="ml-auto flex items-center gap-2">
        <button type="button" onClick={()=>open('list')} className={styles.smallButton} aria-label="Browse components"><Layers size={16}/><span>Components</span></button>
        {small && <button type="button" className={styles.smallButton} onClick={()=>setOverview(!overview)} aria-label={overview?'Show close-up':'Show interactive map'}>
          {overview?<><Scan size={16}/> Pair</>:<><Map size={16}/> Map</>}
        </button>}
      </div>
    </div>
    {!issue && <div className={styles.notice}>{kind==='pair'
      ? <><strong>Credential Check</strong> · A simulation of AP1’s two-credential request. One response carries two presentations.</>
      : <><strong>Single-credential example</strong> · {format==='VC'&&kind==='member'?'Home supports the membership download.':'This illustrates another verifier’s policy.'} Choose Member + name for the AP1 exchange.</>}</div>}
    <div className={styles.stage}>
      <div className="min-w-0" ref={player} tabIndex={0} role="group" aria-label="Use arrow keys to step and space to play or pause">
        <div ref={map} className={small && overview ? styles.pan : undefined}>
          <CredentialJourney scene={scene} step={step} trace={focus==='all'?undefined:steps} moving={active} closeUp={closeUp} onInspect={open} picked={selected}/>
        </div>
        <div className={styles.progress} aria-hidden>
          <div style={{width:(index/steps.length*100)+'%'}}/>
          <div key={step.title} className={active?styles.timer:undefined} style={{width:(100/steps.length)+'%',animationDuration:duration+'ms'}}/>
        </div>
        <div className={styles.controls}>
          <button type="button" className="btn-brass h-10 min-w-24 justify-center !px-3 text-sm" onClick={toggle}>
            {playing?<Pause size={16}/>:index===last?<RotateCcw size={16}/>:<Play size={16}/>}{playing?'Pause':index===last?'Replay':'Play'}
          </button>
          <button type="button" aria-label="Previous step" className={styles.smallButton} disabled={!index} onClick={()=>select(index-1)}><ChevronLeft size={18}/></button>
          <button type="button" aria-label="Next step" className={styles.smallButton} disabled={index===last} onClick={()=>select(index+1)}><ChevronRight size={18}/></button>
          <select aria-label="Jump to a step" className={styles.select} value={index} onChange={e=>select(Number(e.target.value))}>
            {steps.map((s,i)=><option key={s.title} value={i}>{number(i+1)} / {steps.length} · {s.title}</option>)}
          </select>
          <span className={styles.hint}><MousePointerClick size={16}/>Select a component to inspect it</span>
        </div>
      </div>
      {(!inspect || modal) && <div className={styles.caption} aria-live="polite" aria-atomic="true" data-result={step.result}>
        <div className={styles.eyebrow}>{issue ? (step.kind ? vcTypes[step.kind].label : 'AP1 Home') : format+' · '+label} &nbsp; / &nbsp; {number(index+1)} of {steps.length}</div>
        <div className={styles.narrative} key={scene+step.title}>
          <h3>{step.title}</h3>
          <div className={styles.exchange}>
            <button type="button" onClick={()=>open(step.from)}>{vcLabel(step.from)}<ChevronRight size={16}/></button>
            <span>{step.packet}</span>
            <button type="button" onClick={()=>open(step.to)}>{vcLabel(step.to)}<ChevronRight size={16}/></button>
          </div>
          <div className="text-slate-200">{step.detail}</div>
        </div>
        {next && <button type="button" className={styles.next} onClick={()=>select(index+1)}>Next · {next.title}<ArrowRight size={16}/></button>}
      </div>}
      {modal ? <dialog aria-label="Component details" ref={dialog} className={styles.dialog}
        onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===dialog.current)close();}}>{side}</dialog> : side}
    </div>
    {issue ? <details id="credential-outcomes" className={styles.outcomes}>
      <summary>Compare the three Home cards</summary>
      <div role="group" aria-label="Compare credential checks" className="mt-3 flex flex-wrap gap-2">
        {cases.map(({ label }, i) => <button key={label} type="button" aria-pressed={scenario === i} onClick={() => { setPlaying(false);setScenario(i); }}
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
    </details> : <div className={styles.outcomes}>
      <button type="button" className={styles.smallButton} onClick={()=>select(index===last?0:last)}>
        {index===last?'Back to the request':'See the result'} <ArrowRight size={15}/>
      </button>
      <span className="ml-3 text-slate-300">{test} · {format} · {label}</span>
    </div>}
  </figure>;
}
