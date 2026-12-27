// The walkthrough, mobile close-ups and printable maps share the same sites and routes.
import type { ReactNode } from 'react';
import { Box, Tree, PAL, shade, type IsoTone } from './iso-town';
import { Agent, Person } from './member-message';
import { FONT, MONO } from './primitives';
import { vcLabel, type VcSite, type VcStep, type VcScene } from './credential-flow';

const sea = '#57dfc5', brass = '#ffd179', blue = '#93c6ff', violet = '#ccb7ff', rose = '#ffa9a0';
type Place = [number, number, string, string?];
export const vcPlaces: Record<VcScene, Partial<Record<VcSite, Place>>> = {
  issue: {
    inbox: [470,128,sea,'Any email provider'], check: [730,128,brass],
    home: [322,250,sea], email: [600,250,brass,'AP1 Connect'], keys: [872,250,brass,'AP1 Connect'],
    vault: [108,378,sea], agent: [340,378,sea], member: [600,378,brass,'AP1 Connect'], town: [858,378,blue], records: [1092,378,brass,'AP1 Connect'],
    name: [322,506,violet,'AP Commons naming'], local: [600,506,sea,'Personal agent'], watch: [872,506,blue],
    registry: [470,634,violet], status: [730,634,brass],
  },
  claim: {
    home: [470,128,sea], ticket: [730,128,brass,'AP1'],
    vault: [322,250,sea], agent: [600,250,sea], pay: [872,250,brass,'Estate pays'],
    local: [322,378,sea,'Personal agent'], name: [600,378,violet,'AP Commons naming'], town: [872,378,blue],
    status: [322,506,violet,'AP Commons naming'], relay: [872,506,blue],
    registry: [600,596,violet,'AP Commons'],
  },
  verify: {
    vault: [470,128,sea], maya: [730,128,sea],
    agent: [322,250,sea], app: [600,250,rose,'Requester'], policy: [872,250,rose,'App decision'],
    vp: [322,378,violet,'Holder proof'], vc: [600,378,brass,'Issuer signature'], trust: [872,378,blue,'Issuer authority'],
    memberCheck: [322,506,brass,'Estate Member'], emailCheck: [600,506,brass,'Email Verified'], nameCheck: [872,506,violet,'Name Registered'],
    status: [470,634,blue], registry: [730,634,violet],
  },
};

type PathSpec = [VcSite, VcSite, string, string, number, number];
// Each signpost belongs to one two-way street. The active step sets the direction.
const streets: Record<VcScene, PathSpec[]> = {
  issue: [
    ['home','check','M 394 228 Q 418 209 510 209 Q 563 209 568 163 Q 581 133 650 136','',0,0],
    ['check','inbox','M 651 123 H 551','Code',600,100],
    ['inbox','home','M 404 148 Q 358 165 333 195','Type',340,159],
    ['home','agent','M 261 267 Q 221 314 272 352','Ask',236,306],
    ['agent','email','M 403 354 L 527 279','Receipt',458,300],
    ['agent','member','M 411 377 H 517','Member VC',463,356],
    ['town','member','M 781 375 H 680','Control',731,352],
    ['member','keys','M 672 352 Q 749 311 803 274','',0,0],
    ['email','keys','M 678 247 H 792','Sign',735,225],
    ['email','records','M 667 268 Q 690 312 742 312 H 972 Q 996 312 1028 351','',0,0],
    ['member','records','M 668 400 Q 724 429 771 429 H 917 Q 974 429 1024 402','',0,0],
    ['status','watch','M 798 607 Q 856 593 893 536','Witness',888,594],
    ['watch','records','M 941 494 Q 1028 450 1045 411','Confirm',1010,460],
    ['agent','local','M 401 404 L 530 481','Verify',454,460],
    ['status','local','M 783 592 Q 794 543 678 511','',0,0],
    ['agent','vault','M 265 377 H 184','Save',224,354],
    ['agent','name','M 274 404 Q 227 445 255 482','Name VC',200,442],
    ['registry','name','M 407 613 Q 223 588 249 530','Owner',356,607],
  ],
  claim: [
    ['home','ticket','M 549 123 H 650','Preview',600,100],
    ['ticket','agent','M 661 149 Q 625 173 612 199','Ticket',594,167],
    ['agent','pay','M 679 248 H 790','Payment',734,225],
    ['agent','town','M 668 274 L 801 351','Declare + pay',788,310],
    ['town','relay','M 938 397 Q 991 440 937 486','Message',1014,440],
    ['relay','registry','M 798 527 Q 741 568 679 582','Claim',724,528],
    ['registry','name','M 539 568 C 418 504 451 435 535 400','Ownership',447,489],
    ['agent','name','M 665 273 C 712 293 714 331 665 357','Name VC',645,311],
    ['agent','local','M 532 274 L 393 351','Verify',441,295],
    ['status','local','M 249 483 Q 203 435 250 399','Lists',194,436],
    ['agent','vault','M 521 247 H 401','Save',461,224],
  ],
  verify: [
    ['agent','app','M 400 250 H 520','Request',460,226],
    ['maya','agent','M 656 145 Q 564 145 547 189 Q 530 204 477 204 Q 416 204 396 226','',0,0],
    ['vault','agent','M 406 148 Q 367 165 342 197','Select',346,157],
    ['app','vp','M 529 272 L 394 351','VP',453,300],
    ['vp','vc','M 399 378 H 522','Inner VC',459,355],
    ['app','vc','M 532 266 C 494 289 498 325 532 353','File',530,313],
    ['trust','vc','M 792 378 H 680','Trust',734,357],
    ['vc','memberCheck','M 530 405 L 393 477','',0,0],
    ['vc','emailCheck','M 530 402 Q 464 442 531 480','',0,0],
    ['vc','nameCheck','M 671 404 L 798 479','',0,0],
    ['registry','nameCheck','M 797 614 Q 982 588 948 531','Owner',903,592],
    ['status','memberCheck','M 404 611 Q 217 590 244 531','Lists',337,597],
    ['status','emailCheck','M 534 614 Q 504 576 530 532','',0,0],
    ['status','nameCheck','M 550 627 Q 610 574 719 574 Q 757 574 789 531','',0,0],
    ['policy','app','M 792 247 H 680','Decision',735,221],
    ['nameCheck','policy','M 940 486 Q 1041 395 956 270','Result',1081,365],
    ['emailCheck','policy','M 665 484 Q 724 440 795 440 H 957 Q 1035 440 1035 373 Q 1035 292 956 269','',0,0],
    ['memberCheck','policy','M 394 484 Q 451 440 521 440 H 957 Q 1035 440 1035 373 Q 1035 292 956 269','',0,0],
  ],
};

function pathFor(scene: VcScene, { from, to }: VcStep) {
  const street = streets[scene].find(([a,b]) => (from===a && to===b) || (from===b && to===a));
  if (street) return { d: street[2], reverse: from === street[1] };
  throw new Error('Missing route from '+from+' to '+to);
}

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

function Badge() {
  return <g transform="skewY(16)"><rect x="-34" y="-23" width="68" height="46" rx="6" stroke="#fff0c8" strokeWidth="3" fill="#1a2a42"/>
    <circle cx="-16" cy="-6" r="7" fill={brass}/><path d="M-26 13Q-16 -7 -6 13Z" fill={brass}/>
    <path d="M1 -9H25M1 0H25M1 9H16" stroke="white" strokeWidth="3"/></g>;
}

function Model({ kind }: { kind: VcSite }): ReactNode {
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
    case 'member': return <>
      <g transform="translate(7 -5)"><Building tone="amber" roof="dome" h={44}/></g>
      <g transform="translate(-42 1) scale(.52)"><Badge/></g>
      <Seal x={20} y={-59} />
    </>;
    case 'email': return <>
      <Building tone="amber" roof="gable" h={43}/>
      <Letter color={brass}/>
      <g transform="translate(28 -9) scale(.65)"><Seal x={0} y={0}/></g>
    </>;
    case 'records': return <Safe tone="amber"/>;
    case 'maya': return <g transform="scale(1.55) translate(-720 -118)"><Person gx={0} gy={0} name="Maya" color={sea}/></g>;
    case 'trust':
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
    case 'name': return <>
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
    case 'app': return <>
      <Building tone="rose" roof="slab" h={58} />
      <g transform="translate(-32 -80) skewY(13)">
        <rect width="64" height="37" rx="5" fill="#351d37" stroke={rose} strokeWidth="3"/>
        <path d="M8 9H56M9 18H24V29H9ZM31 19H53M31 26H45" stroke={rose} strokeWidth="3" fill="none"/>
      </g>
    </>;
    case 'ticket':
    case 'pay': return <>
      <Building tone="amber" roof={kind==='ticket'?'gable':'dome'} h={44}/>
      {kind==='ticket' ? <g transform="translate(-2 -54) skewY(12)">
        <rect x="-32" y="-24" width="64" height="36" rx="7" fill="#412c12" stroke={brass} strokeWidth="3"/>
        <text x="0" y="1" fill="white" fontSize="21" fontWeight="bold" textAnchor="middle">.me</text>
      </g> : <g transform="translate(0 -59) skewY(-14)">
        <circle r="23" fill="#996019" stroke={brass} strokeWidth="4"/>
        <path d="M-10 12L0 -13L10 12M-6 3H6" fill="none" stroke="white" strokeWidth="4"/>
      </g>}
      <g transform="translate(29 -12) scale(.55)"><Seal x={0} y={0}/></g>
    </>;
    case 'relay': return <>
      <Building tone="navy" h={16} roof="slab" windows={false}/>
      <g transform="skewY(-14)" stroke={blue} strokeWidth="6" fill="none">
        <path d="M-34 -33V-78M34 -21V-66M-50 -26L-34 -74Q0 -10 34 -62L50 -14"/>
        <path d="M-51 -26L51 -14" stroke="#dae8fa" strokeWidth="9"/>
        <path d="M-19 -26V-48M0 -22V-39M19 -19V-41" strokeWidth="3"/>
      </g>
    </>;
    case 'policy': return <>
      <Building tone="rose" roof="gable" h={36} />
      <g transform="translate(0 -52)"><path d="M-32 15V-22H32V15" stroke={rose} strokeWidth="6" fill="none"/>
        <rect x="-32" y="-27" width="64" height="35" rx="7" fill="#14243a" stroke="#f0cfeb" strokeWidth="2"/>
        <circle cx="-14" cy="-9" r="9" fill={sea}/><circle cx="14" cy="-9" r="9" fill={rose}/>
      </g>
    </>;
    case 'memberCheck': case 'emailCheck': case 'nameCheck': case 'local': case 'vc': case 'vp': {
      const tone = kind === 'local' ? 'teal' : kind === 'vp' || kind === 'nameCheck' ? 'violet' : 'amber';
      return <>
        <Building tone={tone} h={40} roof={kind==='vp' ? 'dome' : 'slab'} />
        {kind==='emailCheck' ? <Letter color={brass}/> : kind==='memberCheck' ? <g transform="translate(-14 -53) scale(.86)"><Badge/></g> :
          <g transform="translate(-32 -76) skewY(14)"><rect width="56" height="38" rx="4" fill="#102039" stroke={shade(PAL[tone],.7)} strokeWidth="2"/>
          <text x="28" y="26" textAnchor="middle" fill="white" fontSize="21" fontWeight="bold">{kind==='nameCheck'?'.me':kind==='local'?'✓':kind.toUpperCase()}</text></g>}
        <g transform="translate(32 -17)" stroke="#e8eef7" strokeWidth="5"><circle r="18" fill="#0d243d"/><path d="M13 13L30 30"/><path d="M-9 0L-3 6L9 -7" fill="none" stroke={sea} strokeWidth="3"/></g>
      </>;
    }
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


const land = 'M 9 370 L 579 71 Q 600 60 621 71 L 1191 370 L 621 676 Q 600 686 579 676 Z';
function Landscape() {
  return <>
    <defs>
      <linearGradient id="vc-sky" x2="0" y2="1">
        <stop stopColor="#060e1c"/><stop offset="1" stopColor="#0c2039"/>
      </linearGradient>
      <linearGradient id="vc-earth" x2=".7" y2="1">
        <stop stopColor="#1c3853"/><stop offset=".55" stopColor="#122b45"/><stop offset="1" stopColor="#172e4e"/>
      </linearGradient>
      <pattern id="vc-grid" width="60" height="32" patternUnits="userSpaceOnUse">
        <path d="M0 16L30 0L60 16L30 32Z" fill="none" stroke="#6e9ec2" strokeOpacity=".18"/>
      </pattern>
    </defs>
    <rect width="1200" height="720" fill="url(#vc-sky)"/>
    {Array.from({length:65},(_,i)=><circle key={i} cx={i*179%1200} cy={i*89%330} r={.65+i%2*.45} fill="white" opacity=".23"/>)}
    <path d={land} transform="translate(0 16)" fill="#040c19" stroke="#38506b"/>
    <path d={land} transform="translate(0 9)" fill="#132941" stroke="#32526b"/>
    <path d={land} fill="url(#vc-earth)" stroke="#426483" strokeWidth="1.5"/>
    <path d={land} fill="url(#vc-grid)"/>
    {[[155,395],[270,279],[948,270],[1056,416],[372,546],[828,541],[562,627],[827,198],[360,204],[242,449],[963,458],[454,234]].map(([x,y],i)=>
      <g key={i} transform={`translate(${x} ${y}) translate(-720 -118)`}>
        <Tree gx={0} gy={0} s={1.2}/><Tree gx={.4} gy={.12} s={.86}/>
      </g>)}
  </>;
}

function Plot({site,scene,active,picked,x,y,closeUp,onInspect}: {
  site: VcSite; scene: VcScene; active: boolean; picked: boolean; x: number; y: number;
  closeUp: boolean; onInspect?: (site: VcSite)=>void;
}) {
  const [,,tint,sub] = vcPlaces[scene][site]!;
  const label = vcLabel(site);
  const w = Math.max(90,label.length*9.5 + 24);
  return <g transform={`translate(${x} ${y})`} className="vc-place"
    {...(onInspect && { role: 'button', tabIndex: 0, 'aria-label': 'Inspect '+label, 'aria-pressed': picked, 'data-site': site,
      onClick: () => onInspect(site), onKeyDown: (e: React.KeyboardEvent) => {
        if(e.key==='Enter' || e.key===' ') { e.preventDefault(); e.stopPropagation(); onInspect(site); }
      } })}>
    <rect x="-99" y={closeUp?-107:-77} width="198" height={closeUp?205:138} rx="18" fill="transparent"/>
    <g transform={closeUp?undefined:'scale(1 .87)'}>
    <g className="vc-lift">
      {active && onInspect && <ellipse className="vc-pulse" rx="84" ry="37" stroke={tint} strokeWidth="2" fill="none"/>}
      <ellipse rx="82" ry="27" cy="6" fill="#040d1c" opacity=".57"/>
      <path d="M-84 0L0 -39L84 0L0 39Z" stroke={tint} strokeOpacity={active?1:.5} fill={shade(tint,-.78)}/>
      <path d="M-84 0L0 39L84 0V6L0 46L-84 6Z" fill={shade(tint,-.67)} stroke="#071429"/>
      <path d="M0 39L84 0V6L0 46Z" fill="#081628" opacity=".6"/>
      {active && <ellipse rx="96" ry="49" fill={tint} opacity={picked ? .21 : .10}/>}
      <g className={site==='maya'||site==='agent'||site==='home'?'vc-avatar':undefined} transform={closeUp?'translate(0 -5) scale(1.05)':'translate(0 -3) scale(.77)'}><Model kind={site}/></g>
      <g transform={`translate(0 ${closeUp?62:31})`}>
        <rect x={-w/2} y="-14" width={w} height="28" rx="11" fill={picked?tint:'#081426'} stroke={active?tint:'#536f89'} strokeWidth={active?1.8:1}/>
        <text y="6" textAnchor="middle" fontSize="17" fontWeight="680" fill={picked?'#061428':active?tint:'#eef6ff'}>{label}</text>
        {sub && <text y="32" textAnchor="middle" fontSize="14.5" fontWeight="560" fill={tint} stroke="#081628" strokeWidth="5" paintOrder="stroke">{sub}</text>}
      </g>
    </g>
    </g>
    <g className="vc-plus" transform="translate(73 -43)" pointerEvents="none">
      <circle r="12" fill="#0a1b32" stroke={tint} strokeWidth="2"/>
      <path d="M-5 0H5M0 -5V5" stroke={tint} strokeWidth="2"/>
    </g>
    <rect className="vc-outline" x="-100" y={closeUp?-103:-76} width="200" height={closeUp?206:137} rx="19" stroke={tint} strokeDasharray="4 5" strokeWidth="2" fill="none"/>
  </g>;
}

function Route({d,reverse=false,color,animated=false,moving=false,both=false}:{
  d:string; reverse?: boolean; color:string; animated?: boolean; moving?: boolean; both?: boolean;
}) {
  const tip = 'url(#vc-tip-'+color.slice(1)+')';
  return <g pointerEvents="none">
    <path d={d} stroke={color} strokeOpacity=".17" strokeWidth="12" fill="none"/>
    <path d={d} stroke={color} strokeWidth="3" fill="none" markerStart={reverse||both?tip:undefined} markerEnd={!reverse||both?tip:undefined}/>
    {animated && <path d={d} stroke="#fff" strokeOpacity=".65" strokeWidth="2" fill="none" strokeDasharray="5 21"
      className="vc-current" style={{animationDirection:reverse?'reverse':'normal',animationPlayState:moving?'running':'paused'}}/>}
    {animated && <g key={d+reverse} className="vc-traveller" style={{
      offsetPath:`path('${d}')`, offsetRotate:'0deg', animationDirection:reverse?'reverse':'normal',animationPlayState:moving?'running':'paused',
    }}>
      <circle r="19" fill={color} opacity=".25"/>
      <rect x="-13" y="-10" width="26" height="20" rx="4" fill="#0a1931" stroke={color} strokeWidth="2"/>
      <path d="M-7 -4H6M-7 1H1M-7 5H-1" stroke="#fcf8ee" strokeWidth="1.7"/>
      <circle cx="7" cy="4" r="3.5" fill={color}/>
    </g>}
  </g>;
}

const tones = [brass,sea,blue,violet,rose];
export function CredentialJourney({ scene='issue', step, trace, moving=false, closeUp=false, picked, onInspect }: {
  scene?: VcScene; step?: VcStep; trace?: readonly VcStep[]; moving?: boolean; closeUp?: boolean; picked?: VcSite; onInspect?: (site: VcSite)=>void;
}) {
  const places = vcPlaces[scene];
  const labels = Object.keys(places) as VcSite[];
  const visible = closeUp && step ? [step.from,step.to] : labels;
  const hue = step?.result==='stop' ? rose : step?.kind==='name' || step?.to==='vp' ? violet : step?.to==='vault' || step?.result==='pass' ? sea : brass;
  const active = (s: VcSite) => picked ? picked===s : !step || s===step.from || s===step.to;
  const path = step && (closeUp ? {d:'M 215 119 H 316',reverse:false} : pathFor(scene,step));
  const traced = trace?.map(s=>pathFor(scene,s).d);
  const title = scene==='issue' ? 'Issuance and storage' : scene==='claim' ? 'Name registration and issuance' : 'Third-party verification';
  return <svg viewBox={closeUp?'0 0 540 230':'0 0 1200 828'} xmlns="http://www.w3.org/2000/svg"
    role={onInspect?'group':'img'} aria-label={title} style={{width:'100%',height:'auto',display:'block',fontFamily:FONT}}>
    <title>{step ? `${vcLabel(step.from)} to ${vcLabel(step.to)}. ${step.packet}. ${step.detail}` : title}</title>
    <defs>
      {tones.map(c=><marker key={c} id={'vc-tip-'+c.slice(1)} markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto-start-reverse">
        <path d="M0 0L5 2.5L0 5L1.5 2.5Z" fill={c}/>
      </marker>)}
    </defs>
    <style>{`
      @keyframes vc-run {from{offset-distance:0%} to{offset-distance:100%}}
      @keyframes vc-flow {to{stroke-dashoffset:-52}}
      .vc-current{animation:vc-flow 1s linear infinite}
      .vc-traveller{animation:vc-run 2.35s ease-in-out -.97s infinite}
      .vc-place[role=button]{cursor:pointer;outline:none}
      .vc-lift{transition:transform .2s ease,filter .2s ease}
      .vc-avatar rect[rx="5"],.vc-avatar text{display:none}
      @keyframes vc-ripple {from{opacity:.9;transform:scale(.88)} to{opacity:0;transform:scale(1.28)}}
      .vc-pulse{animation:vc-ripple 2.35s ease-out infinite;animation-play-state:${moving?'running':'paused'}}
      .vc-plus,.vc-outline{opacity:0}
      .vc-place[role=button]:is(:hover,:focus-visible) .vc-plus{opacity:1}
      .vc-place:focus-visible .vc-outline{opacity:1}
      .vc-place:is(:hover,:focus-visible,[aria-pressed=true]) .vc-lift{transform:translateY(-5px);filter:drop-shadow(0 0 9px #80d3ee5e)}
      @media(prefers-reduced-motion:reduce){.vc-pulse,.vc-current{animation:none}.vc-lift{transition:none}.vc-traveller{animation:none;offset-distance:50%}}
    `}</style>
    <g transform={closeUp?undefined:'scale(1 1.15)'}>
    {closeUp ? <rect width="540" height="230" fill="#10263e"/> : <>
      <Landscape/>
      <g fontFamily={MONO} letterSpacing="1.4" fontSize="14" fill="#aac3dc">
        <text x="24" y="32">{scene==='issue'?'AP1 HOME':scene==='claim'?'AP COMMONS':'THIRD-PARTY VERIFICATION'}</text>
        <text x="1176" y="32" textAnchor="end">{step?'SELECT A BUILDING':'CREDENTIAL MAP'}</text>
      </g>
      <text x="24" y="62" fontSize="23" fontWeight="680" fill="#f1f7ff">{picked?vcLabel(picked):step?.title??(scene==='issue'?'Issuance & storage':scene==='claim'?'Claim & issue':'Request & verification')}</text>
      {step && !picked && <g key={step.packet}>
        <text x="24" y="90" fill={hue} fontSize="17" fontWeight="600">{step.packet}</text>
      </g>}
      {streets[scene].map(([a,b,d,label,x,y])=>{
        const color = a==='name'||b==='name'||b==='nameCheck'||a==='vp'||b==='vp' ? violet : brass;
        return <g key={a+b}>
          <path d={d} fill="none" stroke="#071427" strokeWidth="10"/>
          <path d={d} fill="none" stroke={!picked && traced?.includes(d)?'#7ac4ce':traced?'#395574':'#587fa0'} strokeWidth="2" strokeDasharray="5 5"/>
          {!step && <>
            <Route d={d} color={color} both={['Request','Member VC','Receipt','Name VC','Sign','Payment'].includes(label) || b==='keys' || (a==='home' && b==='check') || (a==='maya' && b==='agent')}/>
            <text x={x} y={y+5} stroke="#081629" strokeWidth="7" strokeLinejoin="round" paintOrder="stroke" fill={color} fontSize="14" fontWeight="650" textAnchor="middle">{label}</text>
          </>}
        </g>;
      })}
    </>}
    {picked && !closeUp && streets[scene].filter(([a,b])=>a===picked||b===picked).map(([a,b,d])=>
      <path key={a+b} d={d} stroke={sea} strokeWidth="3" strokeDasharray="5 5" fill="none"/>)}
    {visible.map((site,i)=><Plot key={site} site={site} scene={scene} active={active(site)} picked={picked===site} closeUp={closeUp} onInspect={onInspect}
      x={closeUp?(i?420:120):places[site]![0]} y={closeUp?119:places[site]![1]}/>)}
    {path && !picked && <Route {...path} animated color={hue} moving={moving}/>}
    </g>
  </svg>;
}
