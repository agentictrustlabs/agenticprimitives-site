import type { ReactNode } from 'react';
import s from './AgentLifecycle.module.css';

const actors = {
  agent: 'Invoice service',
  profile: 'Agent profile',
  registry: 'Registry',
  issuer: 'Procurement',
  verifier: 'Accounts payable',
  service: 'Invoice matcher',
};
export type Actor = keyof typeof actors;
export function actorName(key: Actor, invited: boolean) {
  return invited && key === 'registry' ? 'Private resolver' : actors[key];
}
export function matcherState(phase: number) {
  const replacement = phase === 6;
  return { live: phase === 4 || replacement, paused: phase === 5, replacement };
}
type Point = [number, number];
const names = Object.keys(actors) as Actor[];
const positions: Record<Actor, Point> = {
  issuer: [152, 167],
  profile: [460, 145],
  registry: [768, 167],
  agent: [460, 372],
  verifier: [152, 416],
  service: [768, 416],
};
const portrait: Record<Actor, Point> = {
  agent: [127, 145],
  profile: [373, 145],
  issuer: [127, 382],
  registry: [373, 382],
  verifier: [127, 620],
  service: [373, 620],
};
const tones = {
  agent: '#ffcd78',
  issuer: '#91bcff',
  profile: '#5debd4',
  registry: '#5debd4',
  verifier: '#91bcff',
  service: '#c1acff',
};

function Block({
  x = 0,
  y = 0,
  w,
  d,
  h,
  top = '#52708c',
  left = '#2e4964',
  right = '#1d364e',
  stroke = '#92bbd355',
}: {
  x?: number;
  y?: number;
  w: number;
  d: number;
  h: number;
  top?: string;
  left?: string;
  right?: string;
  stroke?: string;
}) {
  const a = w / 2,
    b = d / 2;
  return (
    <g transform={`translate(${x} ${y})`} stroke={stroke} strokeWidth=".8" strokeLinejoin="round">
      <polygon points={`${-a},${-h} 0,${-h - b} ${a},${-h} 0,${b - h}`} fill={top} />
      <polygon points={`${-a},${-h} 0,${b - h} 0,${b} ${-a},0`} fill={left} />
      <polygon points={`0,${b - h} ${a},${-h} ${a},0 0,${b}`} fill={right} />
    </g>
  );
}

function Platform({ color, active, children }: { color: string; active: boolean; children: ReactNode }) {
  return (
    <>
      <ellipse cy="12" rx="91" ry="43" fill="#000813" opacity=".82" filter="url(#ap-soft)" />
      {active && (
        <path
          d="M-106 4 0-46 106 4 0 54Z"
          stroke={color}
          strokeWidth="2"
          opacity=".62"
          fill="none"
          className={s.outline}
        />
      )}
      <Block w={169} d={78} h={10} y={9} top="#2a465f" left="#243d57" right="#142942" />
      <Block w={169} d={78} h={3} y={-1} top={color} left={color} right={color} stroke="none" />
      <Block w={175} d={80} h={8} y={-4} top="#213f56" left="#43607c" right="#263e58" />
      <path d="M-75 -12 0 -46 75 -12 0 22Z" stroke={color} strokeOpacity=".46" fill="#102838" />
      {children}
    </>
  );
}

function Vault() {
  return (
    <>
      <Block w={117} d={54} h={20} y={-13} top="#435b6b" left="#7c552b" right="#493721" />
      <path d="M-50-27-8-8v15l-42-19Z" fill="#243345" stroke="#d79445" strokeWidth="2" />
      <ellipse
        cx="-29"
        cy="-10"
        rx="6"
        ry="8"
        transform="rotate(-30 -29 -10)"
        stroke="#ffca72"
        strokeWidth="3"
        fill="#754717"
      />
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cy={-33 - i * 4}
          rx={48 - i * 5}
          ry={20 - i * 2}
          stroke={i === 2 ? '#ffe2a6' : '#f3ae51'}
          fill={i === 2 ? '#b77431' : '#684828'}
          strokeWidth="2"
        />
      ))}
      <ellipse cy="-52" rx="42" ry="21" fill="#ffb23e" opacity=".44" filter="url(#ap-soft)" />
      <g className={s.hovering} strokeLinejoin="round" strokeWidth="1" stroke="#ffe7a6">
        <polygon fill="#ffe9b5" points="-35,-87 0,-106 35,-87 0,-68" />
        <polygon fill="url(#ap-gold)" points="-35,-87 0,-68 0,-29 -35,-48" />
        <polygon fill="#ba6722" points="0,-68 35,-87 35,-48 0,-29" />
        <path d="M-16-87 0-96 16-87 0-79Z" fill="#ecaa4e" />
        <path
          d="M-10-60l-14-8v12l14 8zM-21-66v-4q0-8 5-5 5 3 5 11v3"
          fill="none"
          stroke="#573a1b"
          strokeWidth="3"
        />
        <path d="M7-57 29-69M7-49 23-58" stroke="#ffe4a2" strokeWidth="2.5" />
      </g>
    </>
  );
}
function Procurement() {
  return (
    <>
      <Block w={140} d={60} h={6} y={-12} top="#7999b7" />
      <Block w={121} d={54} h={6} y={-18} top="#a5c5dc" />
      <Block w={92} d={39} h={46} y={-25} left="#243f62" right="#1d344f" />
      {[-1, 1].map((side) => (
        <g key={side}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${side * (5 + 15 * i)},${-1 - i * 6.6})`}>
              <path d="M-5 0v-47H5V0z" fill={side === 1 ? '#6287ac' : '#b5d4ec'} stroke="#1c3456" />
              <path d="M-2-1v-44" stroke={side === 1 ? '#8aafd2' : '#effbff'} strokeWidth="2" />
              <path d="M-6 0H6M-6-46H6" stroke="#e0f3ff" strokeWidth="4" />
            </g>
          ))}
        </g>
      ))}
      <Block w={133} d={59} h={9} y={-72} top="#83a6c8" left="#ccdfed" right="#6b90b5" />
      <path d="M-66-81-33-91 0-52Z" fill="#8dbee8" stroke="#e5f5ff" strokeWidth="3" />
      <path d="M-33-91 31-119 66-81 0-52Z" fill="url(#ap-blue)" stroke="#8cb0cc" />
      <path d="M-33-91 31-119" stroke="#d7f0ff" strokeWidth="3" />
      <circle cx="-32" cy="-77" r="5" fill="#ffe1a1" />
    </>
  );
}
function Profile() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Block
          key={i}
          w={125}
          d={56}
          h={7}
          y={-12 - i * 11}
          top={i === 2 ? '#3b8c8b' : '#357978'}
          left="#275657"
          right="#153c42"
          stroke="#61cabe"
        />
      ))}
      <g transform="matrix(1 .42 0 1 -50 -105)">
        <rect x="6" y="-5" width="86" height="65" rx="6" fill="#51a89f" stroke="#99ffe8" />
        <rect width="86" height="65" rx="6" fill="#caf8ed" stroke="#fff" strokeWidth="1.8" />
        <path d="M10 11H43M62 11H76" stroke="#218f83" strokeWidth="6" strokeLinecap="round" />
        <path d="M9 21H77M9 45H77" stroke="#5db8a2" strokeWidth="2" />
        <path
          d="M10 28H38M10 37H30M60 28H76M60 37H76M49 54H76"
          stroke="#33776e"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}
function Invitation() {
  return (
    <>
      <Block w={132} d={54} h={13} left="#217c78" right="#175457" top="#65cdbf" stroke="#87f4df" />
      <g transform="translate(1 -52) skewY(15)">
        <path d="M-48-26 45-26 51-30-42-30Z" fill="#bcfff3" />
        <path d="M45-26 51-30V31L45 35Z" fill="#36a591" />
        <path d="M-48-26H45V35H-48Z" stroke="#c7fdf4" strokeWidth={2} fill="#8ee2cf" />
        <path d="M-48 35 -1-2 45 35Z" fill="#59bfae" />
        <path d="M-48-26 -1 11 45-26Z" fill="#d8fff8" stroke="#6ad7c8" strokeWidth={2} />
        <circle cy="9" cx="-1" r="12" fill="#123e45" stroke="#abf7df" strokeWidth={1.8} />
        <path d="M-6 9 -2 13 5 5" fill="none" stroke="#a1f6e3" strokeWidth={3} />
      </g>
    </>
  );
}
function Registry() {
  return (
    <>
      <path d="M-41-30 4-75 44-32 0-12Z" fill="none" stroke="#94efdb" strokeWidth="2" />
      {[
        [0, -36, 55],
        [-38, -15, 39],
        [38, -15, 42],
        [0, 3, 27],
      ].map(([x, y, h], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <Block w={58} d={27} h={h!} left="#237775" right="#145455" top="#9ce9d5" stroke="#72ccbd" />
          {[0, 1].map((j) => (
            <Block
              key={j}
              w={58}
              d={27}
              h={2}
              y={-h! + 6 + j * 9}
              top="none"
              left="#69e2cd"
              right="#44b6a2"
              stroke="none"
            />
          ))}
          <Block w={44} d={20} h={5} y={-h!} top="#c1f8e7" left="#5fcebb" right="#318e85" />
        </g>
      ))}
    </>
  );
}
function Verifier() {
  return (
    <>
      <Block w={123} d={57} h={29} y={-12} left="#47658c" right="#214064" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${-52 + 13 * i} ${-32 + 6 * i}v14`} stroke="#9fd7ff" strokeWidth="7" />
      ))}
      <ellipse cy="-44" rx="52" ry="23" fill="#142946" stroke="#8db5e2" strokeWidth="3" />
      <path d="M-46-45a46 46 0 0 1 92 0q-46 36-92 0Z" fill="url(#ap-dome)" stroke="#aaceeb" />
      <path d="M-5-89q-22 17-17 56M6-89q27 17 21 54" fill="none" stroke="#d9f2ff" opacity=".65" />
      <g transform="rotate(-31 8 -65)">
        <rect x="3" y="-79" width="63" height="26" fill="url(#ap-lens)" stroke="#bddbfa" />
        <ellipse cx="66" cy="-66" rx="11" ry="16" fill="#0e223b" stroke="#c0e6ff" strokeWidth="5" />
        <ellipse cx="66" cy="-66" rx="6" ry="10" fill="#59c3fc" />
      </g>
    </>
  );
}
function Workload({ live }: { live: boolean }) {
  return (
    <>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 27}, -13)`}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(0,${-18 * i - (side === 1 ? 0 : 12)})`}>
              <Block w={74} d={34} h={16} top="#8882bd" left="#4f4b7b" right="#292e57" stroke="#a59cd0" />
              <path d="M-29-8 -15-2" stroke={live ? '#8af7df' : '#b5adcc'} strokeWidth="3" />
              <circle cx="-9" cy="2" r="2" fill={live ? '#e9dbff' : '#887fab'} />
              <path d="M7 5 29-5" stroke="#746997" strokeWidth="3" />
            </g>
          ))}
        </g>
      ))}
      <path d="M27-83v-24" stroke="#dacfff" strokeWidth="3" />
      <circle cx="27" cy="-107" r="5" fill={live ? '#abffca' : '#9f91bf'} />
      {live && (
        <path
          className={s.outline}
          d="M14-117q-7 10 0 20m26-20q7 10 0 20M7-124q-13 17 0 34m40-34q13 17 0 34"
          fill="none"
          stroke="#ccbbff"
          strokeWidth="2.5"
        />
      )}
    </>
  );
}

const paths: [Actor, Actor, string, string][] = [
  ['agent', 'profile', 'M460 325V145', 'M127 145H373'],
  ['profile', 'registry', 'M460 145 601 78 768 167', 'M373 145 460 189V338L373 382'],
  ['issuer', 'agent', 'M152 167 460 372', 'M127 382 43 337V190L127 145'],
  ['agent', 'verifier', 'M460 372 344 305 152 416', 'M127 145 236 211V554L127 620'],
  ['agent', 'service', 'M460 372 576 305 768 416', 'M127 145 264 209V554L373 620'],
  ['registry', 'service', 'M768 167 883 225V360L768 416', 'M373 382 460 426V576L373 620'],
];
export function AgentLifecycleMap({
  invited,
  phase,
  focus,
  inspect,
  small,
}: {
  invited: boolean;
  phase: number;
  focus: Actor;
  inspect: (key: Actor) => void;
  small: boolean;
}) {
  const locations = small ? portrait : positions;
  const { live, paused, replacement } = matcherState(phase);
  const states = {
    agent: 'Vault available',
    profile: phase >= 3 ? 'Jules authorized' : phase ? 'Declared' : 'Draft',
    registry: invited
      ? live
        ? 'Route verified'
        : paused
          ? 'Withdrawn'
          : phase
            ? 'Invited peer'
            : 'Unlisted'
      : phase
        ? 'Listed'
        : 'Unlisted',
    issuer: phase >= 2 ? 'Approval issued' : 'Issuer',
    verifier: phase >= 2 ? 'Proof checked' : 'Requester',
    service: replacement ? 'New matcher' : live ? 'Connected' : paused ? 'Paused' : 'Not connected',
  };
  const drawings = {
    agent: <Vault />,
    issuer: <Procurement />,
    profile: <Profile />,
    registry: invited ? <Invitation /> : <Registry />,
    verifier: <Verifier />,
    service: <Workload live={live} />,
  };
  return (
    <svg
      viewBox={small ? '0 0 500 738' : '0 0 920 535'}
      className={s.map}
      aria-label="Northstar’s invoice service and its infrastructure. Select any of six components."
      role="group"
    >
      <defs>
        <pattern id="ap-grid" width="72" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 18 36 0 72 18 36 36Z" fill="none" stroke="#79b0d9" opacity=".12" />
          <circle cx="36" r="1.8" fill="#7198b4" opacity=".28" />
        </pattern>
        <linearGradient id="ap-blue">
          <stop stopColor="#5f82b1" />
          <stop offset="1" stopColor="#2d4a76" />
        </linearGradient>
        <linearGradient id="ap-gold" x2="1" y2="1">
          <stop stopColor="#ffd480" />
          <stop offset="1" stopColor="#df8b29" />
        </linearGradient>
        <linearGradient id="ap-lens" x2="0" y2="1">
          <stop stopColor="#4c6890" />
          <stop offset=".4" stopColor="#e4f6ff" />
          <stop offset="1" stopColor="#5e83ae" />
        </linearGradient>
        <radialGradient id="ap-dome" cx=".3" cy=".25" r=".82">
          <stop stopColor="#d9f2ff" />
          <stop offset="1" stopColor="#487ab3" />
        </radialGradient>
        <filter id="ap-soft" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <rect width="100%" height="100%" fill="url(#ap-grid)" />
      {paths.map(([from, to, wide, narrow], i) => {
        const enabled = i < 2 ? phase >= 1 : i < 4 ? phase >= 2 : live;
        const d = small ? narrow : wide;
        const color = tones[to === 'agent' ? from : to];
        return (
          <g key={i} fill="none" strokeLinejoin="round">
            <path d={d} stroke="#071221" strokeWidth="10" />
            <path
              d={d}
              stroke={enabled ? color : '#698398'}
              opacity={enabled ? 0.62 : 0.4}
              strokeWidth="2.4"
              strokeDasharray={enabled ? undefined : '6 7'}
            />
            {enabled && (
              <path
                className={s.packets}
                d={d}
                stroke={color}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="7 78"
              />
            )}
          </g>
        );
      })}
      {names.map((key) => {
        const [x, y] = locations[key];
        const selected = focus === key;
        const tone = tones[key];
        return (
          <g
            key={key}
            role="button"
            aria-label={actorName(key, invited)}
            aria-pressed={selected}
            tabIndex={0}
            transform={`translate(${x} ${y})`}
            onClick={() => inspect(key)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inspect(key);
              }
            }}
            className={s.node}
          >
            <rect x="-105" y="-122" width="210" height="224" fill="transparent" />
            <g className={s.model} opacity={key === 'service' && !live && !selected ? 0.53 : 1}>
              <Platform color={tone} active={selected}>
                {drawings[key]}
              </Platform>
            </g>
            <g transform="translate(0 45)" textAnchor="middle">
              <rect
                x="-98"
                width="196"
                height="57"
                rx="12"
                fill={selected ? '#183246' : '#09182b'}
                stroke={selected ? tone : '#34506a'}
                strokeWidth={selected ? 2 : 1}
              />
              <text y="23" fill="#f7fbff" fontSize="19" fontWeight="650">
                {actorName(key, invited)}
              </text>
              <text y="44" fill={tone} fontSize="16">
                {states[key]}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
