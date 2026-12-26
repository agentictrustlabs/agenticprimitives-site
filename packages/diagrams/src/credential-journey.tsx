// Each site occupies its own isometric plot. Coordinates are the centre of the ground tile.
// The full map and the small-screen close-up share the same art and the same directed exchanges.
import type { ReactNode } from 'react';
import { Box, Tree, PAL, shade, type IsoTone } from './iso-town';
import { Agent, Person } from './member-message';
import { FONT, MONO } from './primitives';

const sea = '#57dfc5', brass = '#ffd179', blue = '#8abbff', violet = '#c3adff';
const sites = {
  home:    [120, 141, 'AP1 Home', sea],
  check:   [360, 141, 'AP1 email check', brass],
  inbox:   [600, 141, 'Maya’s inbox', sea],
  town:    [840, 141, 'Town chain', blue],
  registry:[1080, 141, 'Commons registry', violet],
  agent:   [150, 349, 'Personal agent', sea],
  issuer:  [450, 349, 'AP1 Connect', brass],
  keys:    [750, 349, 'Signing service', brass],
  names:   [1050, 349, 'Commons naming', violet],
  vault:   [150, 557, 'Personal vault', sea],
  status:  [450, 557, 'Public status', brass],
  watch:   [750, 557, 'Federation observer', blue],
} as const;
type Site = keyof typeof sites;
type Transfer = {
  title: string; from: Site; to: Site; packet: string; detail: string;
  via?: string;
  naming?: boolean;
  // Each distinct exchange appears once on the full map, even when the player traces both directions.
  map?: { label: string; x: number; y: number; both?: boolean };
};
export const VC_STEPS: readonly Transfer[] = [
  { title: 'Enter an address', from: 'home', to: 'check', packet: 'Maya’s email address',
    map: { label: 'Check', x: 240, y: 108, both: true },
    detail: 'Maya enters an address she already uses. Home asks AP1’s email verification service to send a code to that address. Her inbox can be with any email provider.' },
  { title: 'Send the code', from: 'check', to: 'inbox', packet: 'Six-digit code by email',
    map: { label: 'Code', x: 480, y: 108 },
    detail: 'AP1 generates a six-digit code and sends it by email. Maya’s provider delivers the message to her usual inbox. The provider has no role in issuing the credential.' },
  { title: 'Enter the code', from: 'inbox', to: 'home', packet: 'Maya types the six digits',
    via: 'M 550 80 C 474 6 248 6 174 80',
    map: { label: 'Maya types the code', x: 362, y: 25 },
    detail: 'Maya reads the message and types the code into AP1 Home herself. Home does not need access to her inbox.' },
  { title: 'Check the code', from: 'home', to: 'check', packet: 'Address and code',
    detail: 'Home passes Maya’s answer to the estate’s verification service. The service checks that the code matches the address she entered and that the code is still valid.' },
  { title: 'Bind the receipt', from: 'check', to: 'home', packet: 'Private receipt',
    detail: 'AP1 binds the check to Maya’s Smart Agent, creating the agent first if necessary. Home keeps the signed receipt on the server. It can start one email issuance within five minutes.' },
  { title: 'Ask for both VCs', from: 'home', to: 'agent', packet: 'One request for two credentials',
    via: 'M 194 160 C 269 207 211 249 190 303',
    map: { label: 'Request', x: 161, y: 249 },
    detail: 'Once vault access is ready, Home automatically asks for Estate Member and Email Verified together. Opening Credentials can pick up that same request. Maya’s agent checks what it already holds.' },
  { title: 'Check the receipt', from: 'agent', to: 'issuer', packet: 'Evidence for each missing VC',
    detail: 'The agent asks AP1 Connect for each credential it needs. For Email Verified, Connect checks the receipt’s signature, time, estate and holder. The VC says Maya controls a mailbox and omits the address.' },
  { title: 'Check agent control', from: 'town', to: 'issuer', packet: 'Evidence for Estate Member',
    via: 'M 775 162 C 731 182 734 237 669 260 S 571 289 526 317',
    map: { label: 'Control', x: 649, y: 295 },
    detail: 'For Estate Member, Connect checks the town chain to confirm that Maya’s sign-in credential controls her agent. Membership can succeed even if the mailbox receipt is missing.' },
  { title: 'Sign each VC', from: 'issuer', to: 'keys', packet: 'One approved document at a time',
    map: { label: 'Sign', x: 600, y: 318, both: true },
    detail: 'Connect reserves status entries in its issuer vault. An approver checks the evidence and authorizes that exact document. The signing service uses Connect’s key to sign each VC separately.' },
  { title: 'Witness publication', from: 'status', to: 'watch', packet: 'Scheduled status lists',
    map: { label: 'Witness', x: 600, y: 528 },
    detail: 'On a separate schedule, the federation observer checks AP1’s published lists against the record on the town chain. It sees public data only. The same observation can cover many people.' },
  { title: 'Confirm coverage', from: 'watch', to: 'issuer', packet: 'Signed confirmation',
    via: 'M 685 531 C 614 495 590 412 526 378',
    map: { label: 'Confirm', x: 662, y: 450 },
    detail: 'AP1 checks that a recent observation covers the status entries it reserved. It can use a publication that predates Maya’s sign-in. If the confirmation is stale, the signed credential waits.' },
  { title: 'Deliver each VC', from: 'issuer', to: 'agent', packet: 'Signed estate credentials',
    map: { label: 'Two VCs', x: 300, y: 318, both: true },
    detail: 'Connect returns each credential as soon as it is ready. Estate Member and Email Verified may arrive at different times. Home checks again while a credential is being issued.' },
  { title: 'Verify each VC', from: 'status', to: 'agent', packet: 'Suspension and revocation lists',
    via: 'M 385 531 C 314 495 318 395 251 362',
    map: { label: 'Verify', x: 363, y: 450 },
    detail: 'Maya’s agent checks the signature, holder, claim, validity dates and both status lists. It also checks that AP1 authorizes Connect to issue this specific type of credential.' },
  { title: 'Save in the vault', from: 'agent', to: 'vault', packet: 'Separate encrypted records',
    map: { label: 'Save', x: 238, y: 460 },
    detail: 'The agent saves each verified VC in Maya’s personal vault. Home shows Issued when the agent holds the credential and its current check succeeds. Both estate credentials can be complete here.' },
  { title: 'Request a name VC', from: 'agent', to: 'names', packet: 'Registration evidence and holder proof', naming: true,
    via: 'M 243 323 Q 253 246 294 246 H 873 Q 913 246 918 281 Q 925 336 955 336',
    detail: 'This separate path starts when Maya claims a .me name or selects one she owns. Her agent finds the registration and sends the naming service proof linking her agent to that request.' },
  { title: 'Confirm ownership', from: 'registry', to: 'names', packet: 'Current owner and registration epoch', naming: true,
    via: 'M 1150 165 C 1203 209 1186 279 1120 319',
    map: { label: 'Owner', x: 1111, y: 248 },
    detail: 'AP Commons naming matches the original town action to the finalized registration. It checks who owns the name now and which period of ownership, called the epoch, the record covers.' },
  { title: 'Issue the name VC', from: 'names', to: 'agent', packet: 'Name Registered', naming: true,
    via: 'M 955 336 Q 925 336 918 281 Q 913 246 873 246 H 294 Q 253 246 243 323',
    map: { label: 'Name Registered', x: 458, y: 246, both: true },
    detail: 'When the evidence matches, AP Commons naming offers a signed VC containing the name and epoch. Maya’s agent retrieves it. If the issuer cannot confirm the registration, Maya may own the name without holding the VC.' },
  { title: 'Save the name VC', from: 'agent', to: 'vault', packet: 'Third encrypted record', naming: true,
    detail: 'Maya’s agent verifies the naming issuer, signature, holder, status and ownership before saving Name Registered. Later checks compare the credential with current ownership, so a transfer can change the result.' },
];

function Building({ tone, w = 1.9, d = 1.5, h = 48, roof = 'flat', windows = true }: {
  tone: IsoTone; w?: number; d?: number; h?: number; roof?: 'flat'|'gable'|'slab'|'dome'; windows?: boolean;
}) {
  return <g transform="translate(-720 -118)"><Box gx={-w / 2} gy={-d / 2} {...{ w, d, h, tone, roof, windows }} /></g>;
}

function Safe({ tone }: { tone: 'teal' | 'amber' }) {
  return <g>
    <Building tone={tone} d={1.45} w={1.85} h={62} windows={false} />
    <g transform="matrix(1 .5 0 1 -49 -58)">
      <rect width="54" height="59" rx="4" fill={shade(PAL[tone], -.44)} stroke={shade(PAL[tone], .48)} strokeWidth="2"/>
      <rect x="4" y="4" width="46" height="51" rx="3" fill={shade(PAL[tone], -.2)} stroke="#081a31" strokeWidth="2"/>
      {[10, 39].map(y => <rect key={y} y={y} x="-2" width="7" height="11" rx="1" fill="#c4d8e0"/>)}
      <circle cx="26" cy="29" r="15" fill="#0d243b" stroke="#c4d8e0" strokeWidth="2"/>
      {[0,60,120].map(a => <path key={a} transform={`rotate(${a} 26 29)`} d="M26 17V41" stroke="#c4d8e0" strokeWidth="3"/>)}
      <circle cx="26" cy="29" r="5" fill={brass} />
      <path d="M45 23V35" stroke="white" strokeWidth="3" strokeLinecap="round"/>
    </g>
    <path d="M12 -36L43 -52M12 -30L43 -46" stroke="#102538" strokeWidth="2" opacity=".5"/>
  </g>;
}

function Letter({ color }: { color: string }) {
  return <g transform="translate(-23 -88) rotate(-9)">
    <rect width="51" height="34" rx="4" fill="#fcf8eb" stroke={color} strokeWidth="2"/>
    <path d="M2 31L19 15M49 31L31 15M1 2L25 21L50 2" fill="none" stroke={shade(color,-.32)} strokeWidth="2"/>
    <circle cx="25" cy="20" r="5" fill={color} stroke="#132a45" />
  </g>;
}

function Seal({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-13 7L-17 32L-9 29L-5 35L2 9M12 7L16 32L8 29L4 35L-2 9" fill="#e06453" stroke="#782f39"/>
    <circle r="21" fill={brass} stroke="#71421c" strokeWidth="2"/>
    <circle r="16" fill="#ab6425" stroke="#fff2c5" strokeWidth="2"/>
    <path d="M-9 0L-3 6L10 -7" stroke="#fff6d1" strokeLinecap="round" fill="none" strokeWidth="4"/>
  </g>;
}

function Model({ kind }: { kind: Site }): ReactNode {
  switch (kind) {
    case 'home': return <>
      <Building tone="teal" roof="gable" h={41} />
      <path d="M-18 -11V10L-5 17V-4Z" fill="#0f3740" stroke={sea} />
      <g transform="translate(53 9) scale(.9) translate(-720 -118)"><Person gx={0} gy={0} name="Maya" color="#58dec9" /></g>
    </>;
    case 'check': return <>
      <Building tone="amber" roof="slab" h={35}/>
      <g transform="translate(-36 -74) skewY(12)">
        <rect width="74" height="28" rx="5" fill="#16293e" stroke={brass} strokeWidth="2"/>
        {Array.from({ length: 6 }, (_, i) =>
          <circle key={i} cx={12+i*10} cy="14" r="3" fill="#fff4d2"/>)}
      </g>
    </>;
    case 'inbox': return <>
      <Building tone="teal" roof="slab" h={32}/>
      <Letter color={sea}/>
      <path d="M-42 -30L-12 -15V-8L-42 -23Z" fill="#0e3847" stroke={sea}/>
    </>;
    case 'agent': return <>
      <g transform="translate(0 -7) scale(1.52) translate(-720 -118)"><Agent gx={0} gy={0} name="Maya’s agent" color={sea}/></g>
      {[-1,1].map(i => <g key={i} transform={`translate(${i*48} -20) skewY(${-i*25})`}>
        <rect x="-13" y="-24" width="26" height="33" rx="3" fill="#123c52" stroke={sea} />
        <path d="M-7 -16H7M-7 -10H7M-7 -4H2" stroke="#cafffc" strokeWidth="2"/>
      </g>)}
    </>;
    case 'vault': return <Safe tone="teal"/>;
    case 'issuer': return <>
      <g transform="translate(7 -5)"><Building tone="amber" roof="dome" h={44}/></g>
      <g transform="translate(-47 12) scale(.54)"><Safe tone="amber"/></g>
      <Seal x={20} y={-59} />
    </>;
    case 'town': return <>
      <Building tone="navy" h={48} roof="gable" windows={false} />
      {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(${-46+i*12} ${-47+i*6}) skewY(26.56)`}>
        <path d="M2 0V42" stroke="#c6ddf6" strokeWidth="6"/><path d="M-3 1H7M-3 42H7" stroke="white" strokeWidth="3"/>
      </g>)}
      <path d="M29 -45L38 -49V-11L29 -7Z" fill="#183252" />
    </>;
    case 'keys': return <>
      {[-1,0,1].map(i => <g key={i} transform={`translate(${i*32} ${-Math.abs(i)*11})`}>
        <Building tone="slate" w={.75} d={.75} h={50} windows={false} />
        {[0,1,2,3].map(j => <g key={j} transform={`translate(-19 ${j*10-42}) skewY(26.56)`}>
          <rect width="17" height="6" rx="1" fill="#122039"/><circle cx="3" cy="3" r="1.5" fill={sea}/>
        </g>)}
      </g>)}
      <g transform="translate(-19 -74) rotate(-12)" fill="none" stroke={brass} strokeWidth="7">
        <circle r="11"/><path d="M11 0H50M36 0V9M48 0V12"/>
      </g>
    </>;
    case 'names': return <>
      <Building tone="violet" roof="slab" h={44} />
      <g transform="translate(-33 -82) skewY(14)">
        <rect width="66" height="36" rx="6" fill="#372568" stroke={violet} strokeWidth="2"/>
        <text x="33" y="25" fill="white" fontSize="23" fontWeight="800" textAnchor="middle">.me</text>
      </g>
    </>;
    case 'status': return <>
      <Building tone="amber" h={20} windows={false}/>
      <g transform="translate(-39 -87) skewY(17)">
        <rect width="80" height="57" rx="5" fill="#0a2133" stroke="#fff0c1" strokeWidth="3"/>
        {Array.from({length: 40}, (_, i) => <rect key={i} x={6+i%8*8.8} y={7+Math.floor(i/8)*9} width="6" height="6" rx="1" fill={i===9 || i===22?'#ff917e':i%3===0 ? sea : '#578497'}/>)}
      </g>
    </>;
    case 'watch': return <>
      <Building tone="navy" roof="dome" h={30}/>
      <path d="M14 -80Q5 -93 -11 -89L-3 -56Z" fill="#143461" />
      <g transform="translate(-8 -68) rotate(28)">
        <rect x="-45" y="-8" width="53" height="16" rx="2" fill="#c0daec" stroke="#12304e" strokeWidth="2"/>
        <rect x="-49" y="-12" width="14" height="24" rx="4" fill="#6998cd"/>
        <ellipse cx="-49" cy="0" rx="5" ry="12" fill="#0a2237" stroke={sea} strokeWidth="2"/>
        <rect x="2" y="-10" width="12" height="20" rx="4" fill="#76a9ed"/>
      </g>
    </>;
    case 'registry': return <>
      <Building tone="violet" roof="gable" h={43}/>
      <g transform="translate(26 -53)">
        <circle r="22" fill="#182646" stroke="#e4dcff" strokeWidth="5"/>
        <path d="M17 15L36 35" stroke="#daceff" strokeWidth="8" strokeLinecap="round"/>
        <path d="M-10 -6H10M-10 1H10M-10 8H0" stroke={violet} strokeWidth="3"/>
      </g>
    </>;
  }
}

export function vcLabel(site: Site) {
  return sites[site][2];
}

// A plinth with two lit faces, garden, and a clearly legible horizontal nameplate.
function Plot({ site, active, x, y }: { site: Site; active: boolean; x: number; y: number }) {
  const [, , name, tint] = sites[site];
  return <g transform={`translate(${x} ${y})`}>
    <ellipse rx="95" ry="44" cy="15" fill="#040b18" opacity=".72"/>
    {active && <ellipse rx="135" ry="78" cy="-8" fill="url(#vc-light)"/>}
    <path d="M-94 0L0 44L94 0V12L0 56L-94 12Z" fill={shade(tint,-.76)} stroke="#132638"/>
    <path d="M0 44L94 0V12L0 56Z" fill="#091728" opacity=".55"/>
    <path d="M-94 0L0 -44L94 0L0 44Z" fill={shade(tint,-.79)} stroke={tint} strokeOpacity={active ? 1 : .55} strokeWidth={active ? 2.5 : 1}/>
    <path d="M-81 0L0 -38L81 0L0 38Z" stroke={tint} strokeDasharray="2 6" fill="none" opacity=".42"/>
    <path d="M-87 9L-60 22M60 22L87 9" stroke={tint} strokeWidth="3" strokeLinecap="round" opacity={active ? 1 : .52}/>
    <g transform={`translate(${site === 'home' || site === 'registry' ? -67 : 65} 3) scale(.96) translate(-720 -118)`}>
      <Tree gx={0} gy={0} s={1.22}/><Tree gx={.5} gy={.12} s={.8}/>
    </g>
    <Model kind={site}/>
    {site === 'inbox' && <text y="95" textAnchor="middle" fontFamily={FONT} fontSize="15" fill="#badad9">Any email provider</text>}
    <text y="78" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="680" fill={active ? tint : '#d1dff2'}>{name}</text>
  </g>;
}

function way(a: Site, b: Site) {
  const [x,y] = sites[a], [u,v] = sites[b];
  const h = Math.sign(u-x);
  if (y === v) return `M ${x+h*94} ${y} H ${u-h*103}`;
  if (x === u) return `M ${x+65} ${y+22} C ${x+160} ${y+68} ${x+160} ${v-76} ${x+76} ${v-29}`;
  return `M ${x+h*65} ${y+21} C ${x+h*138} ${y+57} ${u-h*136} ${v-66} ${u-h*76} ${v-32}`;
}

const routes = VC_STEPS.map(s => s.via ?? way(s.from, s.to));
const exchanges = VC_STEPS.flatMap((step, index) => step.map ? [{ ...step.map, d: routes[index]!, naming: step.naming }] : []);

function Route({ d, hue, moving, both, tip = 'vc-tip' }: { d: string; hue: string; moving: boolean; both?: boolean; tip?: string }) {
  const arrow = `url(#${tip})`;
  return <g>
    <path d={d} fill="none" stroke={hue} strokeWidth="13" strokeOpacity=".13"/>
    <path d={d} fill="none" stroke={hue} strokeWidth="3.5" markerStart={both ? arrow : undefined} markerEnd={arrow}/>
    {moving && <g className="vc-traveller" style={{offsetPath: `path('${d}')`}}>
      <circle r="15" fill={hue} opacity=".32"/>
      <rect x="-9" y="-7" width="18" height="14" rx="3" fill="#132235" stroke={hue} strokeWidth="2"/>
      <path d="M-5 -2H5M-5 2H1" stroke="#fff" strokeWidth="1.7"/>
    </g>}
  </g>;
}

function IssuerKey() {
  return <g transform="translate(925 463)">
    <rect width="249" height="184" rx="15" fill="#0b1c31" stroke="#3a5675"/>
    <g fontFamily={MONO} fontSize="15" fontWeight="600" letterSpacing="1.2">
      <text x="22" y="31" fill={brass}>AP1 CONNECT</text>
      <text x="22" y="133" fill={violet}>COMMONS NAMING</text>
    </g>
    <path d="M22 103H226" stroke="#3a5675"/>
    <g fontSize="18" fontWeight="600" fill="#e1eefa">
      <text x="22" y="59">Estate Member</text>
      <text x="22" y="85">Email Verified</text>
      <text x="22" y="161">Name Registered</text>
    </g>
  </g>;
}

export function CredentialJourney({ index, moving = false, closeUp = false }: { index: number; moving?: boolean; closeUp?: boolean }) {
  const step = VC_STEPS[index];
  const hue = step?.naming ? violet : brass;
  const width = closeUp ? 540 : 1200, height = closeUp ? 230 : 666;
  const active = (site: Site) => !step || site === step.from || site === step.to;
  const path = closeUp ? 'M 214 126 H 316' : routes[index];
  const visibleSites: Site[] = closeUp && step ? [step.from, step.to] : Object.keys(sites) as Site[];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" role="img" style={{width:'100%',height:'auto',display:'block',fontFamily:FONT}}>
      <title>{step ? `${vcLabel(step.from)} to ${vcLabel(step.to)}. ${step.packet}. ${step.detail}` :
        'AP1 sends a code to Maya’s chosen email provider. Maya reads her inbox and types the code into Home. AP1 Connect issues Estate Member and Email Verified. The federation observer confirms publication of public status. AP Commons naming issues Name Registered separately. The personal agent verifies and stores each credential.'}</title>
      <defs>
        <radialGradient id="vc-sky"><stop stopColor="#152e49"/><stop offset="1" stopColor="#081629"/></radialGradient>
        <radialGradient id="vc-light"><stop stopColor={hue} stopOpacity=".28"/><stop offset="1" stopColor={hue} stopOpacity="0"/></radialGradient>
        <pattern id="vc-grid" width="64" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 16L32 0L64 16L32 32Z" fill="none" stroke="#6d95af" strokeOpacity=".1"/>
          <circle cx="32" r="1.2" fill="#91b8dc" opacity=".19"/>
        </pattern>
        <marker id="vc-tip" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto-start-reverse">
          <path d="M0 0L5 2.5L0 5L1.5 2.5Z" fill={hue}/>
        </marker>
        <marker id="vc-name-tip" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto-start-reverse">
          <path d="M0 0L5 2.5L0 5L1.5 2.5Z" fill={violet}/>
        </marker>
      </defs>
      <style>{`@keyframes vc-run {from{offset-distance:0%} to{offset-distance:100%}} .vc-traveller{animation:vc-run 2.35s ease-in-out infinite} @media(prefers-reduced-motion:reduce){.vc-traveller{display:none}}`}</style>
      <rect width={width} height={height} fill="url(#vc-sky)"/>
      <rect width={width} height={height} fill="url(#vc-grid)"/>
      {!closeUp && <>
        <IssuerKey/>
        {exchanges.map(({ d, x, y, label, both, naming }) => {
          const color = naming ? violet : brass;
          return step ? <g key={label}>
            <path d={d} fill="none" stroke="#091328" strokeWidth="11"/>
            <path d={d} fill="none" stroke="#507090" strokeOpacity=".53" strokeWidth="2" strokeDasharray="6 6"/>
          </g> : <g key={label}>
            <Route d={d} hue={color} moving={false} both={!!both} tip={naming ? 'vc-name-tip' : 'vc-tip'}/>
            <text x={x} y={y+5} stroke="#081629" strokeWidth="9" strokeLinejoin="round" paintOrder="stroke" fill={color} fontSize="16" fontWeight="600" textAnchor="middle">{label}</text>
          </g>;
        })}
      </>}
      {visibleSites.map((s,i) => <Plot key={s} site={s} active={active(s)} x={closeUp ? (i ? 420 : 120) : sites[s][0]} y={closeUp ? 126 : sites[s][1]}/>)}
      {path && <Route key={index} d={path} hue={hue} moving={moving}/>}
      {!closeUp && <text x="23" y="28" fill="#b4c9df" fontFamily={MONO} fontSize="14" letterSpacing="1.8">{step ? step.title.toUpperCase() : 'AP1  /  CREDENTIAL MAP'}</text>}
    </svg>
  );
}
