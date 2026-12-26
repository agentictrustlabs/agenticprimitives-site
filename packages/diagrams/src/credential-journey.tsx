// Each site occupies its own isometric plot. Coordinates are the centre of the ground tile.
// The full map and the small-screen close-up share the same art and the same directed exchanges.
import type { ReactNode } from 'react';
import { Box, Tree, PAL, shade, type IsoTone } from './iso-town';
import { Agent, Person } from './member-message';
import { FONT, MONO } from './primitives';

const sea = '#57dfc5', brass = '#ffd179', blue = '#8abbff', violet = '#c3adff';
const sites = {
  home:    [150, 141, 'AP1 Home', sea],
  mailbox: [450, 141, 'Mailbox check', brass],
  town:    [750, 141, 'Town chain & trust', blue],
  mail:    [1050, 141, 'Federation email', violet],
  agent:   [150, 349, 'Personal agent', sea],
  issuer:  [450, 349, 'AP1 Connect', brass],
  keys:    [750, 349, 'Signing service', brass],
  names:   [1050, 349, 'Commons naming', violet],
  vault:   [150, 557, 'Personal vault', sea],
  status:  [450, 557, 'Public status', brass],
  watch:   [750, 557, 'Federation observer', blue],
  reader:  [1050, 557, 'Outside verifier', violet],
} as const;
type Site = keyof typeof sites;
type Transfer = {
  title: string; from: Site; to: Site; packet: string; detail: string;
  // Optional bends in the alley between buildings. The short route is automatic.
  via?: string;
  example?: boolean;
};
export const VC_STEPS: readonly Transfer[] = [
  { title: 'Check the code', from: 'home', to: 'mailbox', packet: 'Six-digit code',
    detail: 'Maya types the code sent to her inbox. Home passes her answer to the estate service that sent it. Only that service knows the answer it expects.' },
  { title: 'Bind the receipt', from: 'mailbox', to: 'home', packet: 'Private receipt',
    detail: 'AP1 binds the successful check to Maya’s agent, creating the agent first if necessary. Home keeps the signed receipt on the server. It can start one issuance within five minutes.' },
  { title: 'Start both requests', from: 'agent', to: 'issuer', packet: 'Two requested types',
    detail: 'After sign-in, Home asks Maya’s agent to collect Estate Member and Email Verified. The agent checks its vault first. The same request can resume when she opens Credentials.' },
  { title: 'Check agent control', from: 'town', to: 'issuer', packet: 'Finalized custody evidence',
    detail: 'AP1 checks the town chain to see whether Maya’s sign-in credential controls her Smart Agent. This is the evidence for Estate Member. The email credential has its own rule.' },
  { title: 'Check mailbox evidence', from: 'home', to: 'issuer', packet: 'Receipt via the agent',
    detail: 'The issuer checks the signed mailbox receipt against the agent and estate. The email VC will say a mailbox was verified. The address and its private commitment stay out of the VC.' },
  { title: 'Sign each credential', from: 'issuer', to: 'keys', packet: 'One approved document',
    detail: 'For each claim, Connect reserves a status entry in its issuer vault. The approver binds permission to that exact document. The key service signs with the estate’s issuing key after the checks pass.' },
  { title: 'Witness public status', from: 'status', to: 'watch', packet: 'Scheduled publication',
    detail: 'On a separate clock, the federation observer checks AP1’s public status lists and their finalized commitment. A fresh confirmation can cover many people. The observer sees no sign-in code or address.' },
  { title: 'Deliver the two VCs', from: 'issuer', to: 'agent', packet: 'Signed member and email VCs',
    detail: 'Each credential can travel as soon as its reserved slot is covered by a confirmed publication. If confirmation is stale, the credential waits. The two can arrive at different times.' },
  { title: 'Save verified copies', from: 'agent', to: 'vault', packet: 'Two encrypted records',
    detail: 'Maya’s agent checks the issuer, signature, holder, type, time limits and status before saving each VC. Home shows Issued when it holds a copy and the current check succeeds.' },
  { title: 'Register a name', from: 'names', to: 'agent', packet: 'Name and registration epoch',
    via: 'M 955 336 Q 925 336 918 281 Q 913 246 873 246 H 277 Q 245 246 232 316',
    detail: 'After Maya chooses a .me name, Commons links the original town action to the registration and checks the owner. It issues Name Registered separately. Her agent verifies and saves it.' },
  { title: 'Optional second check', from: 'mail', to: 'agent', packet: 'Independent email VC',
    via: 'M 962 151 Q 929 151 917 206 Q 909 246 870 246 H 281 Q 242 246 231 315',
    detail: 'Only if Maya wants independent evidence does she ask the federation email service for a separate code. It issues its own short-lived credential. AP1’s original email VC stays in her vault.' },
  { title: 'Request a proof', from: 'reader', to: 'agent', packet: 'Membership request and challenge', example: true,
    via: 'M 962 544 Q 930 544 922 485 Q 915 453 882 453 H 276 Q 243 453 230 378',
    detail: 'Imagine a research library asking whether Maya belongs to AP1. It names the claim, the intended recipient and a fresh challenge. Maya decides whether to respond.' },
  { title: 'Present one claim', from: 'agent', to: 'reader', packet: 'Membership and holder proof', example: true,
    via: 'M 230 378 Q 243 453 276 453 H 882 Q 915 453 922 485 Q 930 544 962 544',
    detail: 'With Maya’s approval, her agent presents membership and proves control for this request. Her name and email credentials stay in the vault. A copied credential alone would not answer the challenge.' },
  { title: 'Check issuer authority', from: 'town', to: 'reader', packet: 'Accreditation path', example: true,
    via: 'M 838 147 Q 900 153 900 209 V 491 Q 900 530 964 547',
    detail: 'The library checks the signature and holder proof. It chooses a trust root and checks the path through town and estate to Connect for this exact type. A root it does not trust cannot establish membership for its policy.' },
  { title: 'Decide what to accept', from: 'status', to: 'reader', packet: 'Suspension and revocation lists', example: true,
    via: 'M 539 544 Q 579 539 590 482 Q 599 453 625 453 H 879 Q 915 453 922 485 Q 930 544 962 544',
    detail: 'The library checks expiry, suspension and revocation. If it cannot establish current status, it waits. Valid membership can support a decision. The library still applies its own access rules.' },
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
    case 'mailbox': case 'mail': return <>
      <Building tone={kind === 'mailbox' ? 'amber' : 'violet'} roof="slab" h={32}/>
      <Letter color={sites[kind][3]}/>
      {Array.from({ length: kind === 'mailbox' ? 6 : 8 }, (_, i) =>
        <circle key={i} cx={-28+i*6} cy={-14+i*3} r="2" fill="#fff4d2"/>)}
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
    case 'reader': return <>
      <Building tone="violet" roof="gable" h={43}/>
      <g transform="translate(26 -45)">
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
    <g transform={`translate(${site === 'home' || site === 'reader' ? -67 : 65} 3) scale(.96) translate(-720 -118)`}>
      <Tree gx={0} gy={0} s={1.22}/><Tree gx={.5} gy={.12} s={.8}/>
    </g>
    <Model kind={site}/>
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
const roads = [way('home','agent'),way('issuer','status'),way('town','keys'),way('keys','watch'),
  ...routes.filter((_,i) => ![1,7,11,13].includes(i))];
function Route({ d, hue, moving, both }: { d: string; hue: string; moving: boolean; both?: boolean }) {
  return <g>
    <path d={d} fill="none" stroke={hue} strokeWidth="13" strokeOpacity=".13"/>
    <path d={d} fill="none" stroke={hue} strokeWidth="3.5" markerStart={both ? 'url(#vc-tip)' : undefined} markerEnd="url(#vc-tip)"/>
    {moving && <g className="vc-traveller" style={{offsetPath: `path('${d}')`}}>
      <circle r="15" fill={hue} opacity=".32"/>
      <rect x="-9" y="-7" width="18" height="14" rx="3" fill="#132235" stroke={hue} strokeWidth="2"/>
      <path d="M-5 -2H5M-5 2H1" stroke="#fff" strokeWidth="1.7"/>
    </g>}
  </g>;
}

// In the print view, label each route directly so the graphic also reads without the player.
const printRoutes = [
  [0, 300, 114, 'Code', true],
  [2, 300, 318, 'Two VCs', true],
  [5, 600, 318, 'Sign', true],
  [6, 600, 532, 'Witness', false],
  [8, 329, 490, 'Store', false],
  [9, 490, 246, 'Name credential', false],
  [12, 519, 453, 'Membership proof', false],
] as const;

export function CredentialJourney({ index, moving = false, closeUp = false }: { index: number; moving?: boolean; closeUp?: boolean }) {
  const step = VC_STEPS[index];
  const hue = step?.example ? violet : brass;
  const width = closeUp ? 540 : 1200, height = closeUp ? 230 : 666;
  const active = (site: Site) => !step || site === step.from || site === step.to;
  const path = closeUp ? 'M 214 126 H 316' : routes[index];
  const visibleSites: Site[] = closeUp && step ? [step.from, step.to] : Object.keys(sites) as Site[];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" role="img" style={{width:'100%',height:'auto',display:'block',fontFamily:FONT}}>
      <title>{step ? `${vcLabel(step.from)} to ${vcLabel(step.to)}. ${step.packet}. ${step.detail}` :
        'The AP1 credential map. From Home and the mailbox check to the personal agent, Connect issuer, signing service, public status and personal vault. Commons and an outside verifier use separate routes.'}</title>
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
      </defs>
      <style>{`@keyframes vc-run {from{offset-distance:0%} to{offset-distance:100%}} .vc-traveller{animation:vc-run 2.35s ease-in-out infinite} @media(prefers-reduced-motion:reduce){.vc-traveller{display:none}}`}</style>
      <rect width={width} height={height} fill="url(#vc-sky)"/>
      <rect width={width} height={height} fill="url(#vc-grid)"/>
      {!closeUp && <>
        {roads.map((d,i) => <g key={i}>
          <path d={d} fill="none" stroke="#091328" strokeWidth="11"/>
          <path d={d} fill="none" stroke="#507090" strokeOpacity={step ? .53 : .88} strokeWidth="2" strokeDasharray="6 6"/>
        </g>)}
        {!step && printRoutes.map(([i,x,y,label,both]) => <g key={i}>
          <Route d={routes[i]!} hue={brass} moving={false} both={both}/>
          <text x={x} y={y+5} stroke="#081629" strokeWidth="9" strokeLinejoin="round" paintOrder="stroke" fill={brass} fontSize="16" fontWeight="600" textAnchor="middle">{label}</text>
        </g>)}
      </>}
      {visibleSites.map((s,i) => <Plot key={s} site={s} active={active(s)} x={closeUp ? (i ? 420 : 120) : sites[s][0]} y={closeUp ? 126 : sites[s][1]}/>)}
      {path && <Route key={index} d={path} hue={hue} moving={moving}/>}
      {!closeUp && <text x="23" y="28" fill="#b4c9df" fontFamily={MONO} fontSize="14" letterSpacing="1.8">{step ? step.title.toUpperCase() : 'AP1  /  CREDENTIAL MAP'}</text>}
    </svg>
  );
}
