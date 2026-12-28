import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactNode } from 'react';
import { StudyCompare, StudyMatch, StudyPlayer, type StudyData } from '@/components/InterfaceStudy';
import { Mermaid } from '@/components/Mermaid';
import { TownStory } from '@/components/TownStory';
import { PersonVault } from '@/components/PersonVault';
import { TrustDecision } from '@/components/TrustDecision';
import { ProofComparison } from './ProofComparison';
import { AgentLifecycle } from '@/components/AgentLifecycle';
import { CredentialStory } from '@/components/CredentialStory';
import { CredentialTiming } from '@/components/CredentialTiming';

function inline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith('**')) parts.push(<strong key={i++}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith('*')) parts.push(<em key={i++}>{t.slice(1, -1)}</em>);
    else if (t.startsWith('`')) parts.push(<code key={i++} className="kbd">{t.slice(1, -1)}</code>);
    else {
      const lm = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (lm) {
        const href = lm[2]!;
        const ext = href.startsWith('http');
        parts.push(
          <a key={i++} href={href} className="text-teal underline-offset-2 hover:underline" {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})}>
            {lm[1]}
          </a>,
        );
      }
    }
    last = m.index + t.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');

export function Markdown({ source, stackTables = false }: { source: string; stackTables?: boolean }) {
  // Keep a summary and its Markdown body together. Only render the two known elements, never raw HTML.
  const blocks = source.replace(/\r\n/g, '\n')
    .split(/(^<details>\n[\s\S]*?^<\/details>$)/m)
    .flatMap((section, index) => index % 2 ? [section] : section.split(/\n{2,}/));
  return (
    <div className="prose-ap max-w-none">
      {blocks.map((raw, i) => {
        const b = raw.trim();
        if (!b) return null;
        const details = b.match(/^<details>\n<summary>(.+)<\/summary>\n([\s\S]+)\n<\/details>$/);
        if (details) {
          return (
            <details key={i} className="my-6 rounded-xl border border-line bg-cream px-5">
              <summary className="cursor-pointer py-4 font-semibold text-navy">{details[1]}</summary>
              <Markdown source={details[2]!.trim()} stackTables={stackTables} />
            </details>
          );
        }
        if (b === '---') return <hr key={i} className="my-10 border-line" />;
        // A Markdown image linked to its own local asset opens at full resolution.
        const expandable = b.match(/^\[!\[([^\]]*)\]\((\/(?!\/)[^)]+)\)\]\(\2\)$/);
        const img = expandable ?? b.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (img) {
          const picture = <img src={img[2]} alt={img[1]} className="w-full rounded-lg border border-line bg-cream" />;
          return (
            <figure key={i} className={expandable ? 'relative left-1/2 my-8 w-[min(100vw-2rem,1440px)] -translate-x-1/2' : 'my-8'}>
              {expandable ? <a href={img[2]} className="block cursor-zoom-in">{picture}</a> : picture}
              <figcaption className="mt-2 text-sm text-slate-500">{img[1]}</figcaption>
            </figure>
          );
        }
        if (b.startsWith('```')) {
          // A fenced block: mermaid draws; every other fence is shown as it was written.
          const lines = b.split('\n');
          const lang = lines[0]!.slice(3).trim();
          const code = lines.slice(1, lines[lines.length - 1]!.trim() === '```' ? -1 : undefined).join('\n');
          if (lang === 'mermaid') return <Mermaid key={i} chart={code} />;
          if (lang === 'study-player' || lang === 'study-match' || lang === 'study-compare') {
            // A figure for one reproduced study of the interface essay. The record is written by the ISL harness
            // (`scripts/reproduce_studies.py --site`) to content/studies/<id>.json:
            //   ```study-player
            //   study: vitkavage-1990
            //   ```
            const id = (code.match(/study:\s*([a-z0-9-]+)/)?.[1] ?? '').replace(/[^a-z0-9-]/g, '');
            const data = JSON.parse(readFileSync(join(process.cwd(), 'content/studies', `${id}.json`), 'utf8')) as StudyData;
            if (lang === 'study-player') {
              return (
                <div key={i} className="relative left-1/2 my-10 w-[min(100vw-2rem,1280px)] -translate-x-1/2 rounded-2xl bg-ink p-4 text-white md:p-6">
                  <StudyPlayer data={data} />
                </div>
              );
            }
            return (
              <div key={i} className="relative left-1/2 w-[min(100vw-2rem,1100px)] -translate-x-1/2">
                {lang === 'study-match' ? <StudyMatch data={data} /> : <StudyCompare data={data} set={/set:\s*aligned/.test(code) ? 'aligned' : 'reproduced'} />}
              </div>
            );
          }
          if (lang === 'story') {
            // An animated walkthrough from the diagrams package, embedded in an essay:
            //   ```story
            //   scene: translation
            //   narration: /audio/translation-loop   (optional)
            //   ```
            // The player is drawn on the dark panel the example pages use, and breaks out of the prose column so the
            // picture can be read.
            const opts = Object.fromEntries(code.split('\n').map((l) => l.split(':').map((x) => x.trim())).filter((kv) => kv[0]).map(([k, ...v]) => [k, v.join(':')]));
            if (opts.scene === 'proof-comparison') return <ProofComparison key={i} />;
            if (opts.scene === 'person-vault') return <PersonVault key={i} />;
            if (opts.scene === 'agent-trust') return <TrustDecision key={i} />;
            if (opts.scene === 'before-workload') return <AgentLifecycle key={i} />;
            if (opts.scene === 'credentials') return <CredentialStory key={i} />;
            if (opts.scene === 'credential-timing') return <CredentialTiming key={i} />;
            const scene = (opts.scene ?? 'street') as 'street' | 'day' | 'message' | 'scripture' | 'translation' | 'radar';
            return (
              <div key={i} className="relative left-1/2 my-10 w-[min(100vw-2rem,1280px)] -translate-x-1/2 rounded-2xl bg-ink p-4 text-white md:p-6">
                <TownStory scene={scene} id={opts.id ?? `${scene}-story`} narration={opts.narration || undefined} autoplay={false} />
              </div>
            );
          }
          return (
            <pre key={i} className="my-6 overflow-x-auto rounded-lg border border-line bg-cream px-4 py-3 font-mono text-[13px] leading-relaxed text-slate-700">
              <code>{code}</code>
            </pre>
          );
        }
        if (b.startsWith('# ')) return <h1 key={i} className="h1 !text-4xl md:!text-5xl">{inline(b.slice(2))}</h1>;
        if (b.startsWith('## ')) return <h2 key={i} id={slug(b.slice(3))} className="h2 mt-12 scroll-mt-24 !text-2xl md:!text-3xl">{inline(b.slice(3))}</h2>;
        if (b.startsWith('### ')) return <h3 key={i} id={slug(b.slice(4))} className="h3 mt-8 scroll-mt-24">{inline(b.slice(4))}</h3>;
        if (b.startsWith('#### ')) return <h4 key={i} className="mt-6 text-base font-semibold text-navy">{inline(b.slice(5))}</h4>;
        if (b.startsWith('|')) {
          // GFM pipe table: header row, separator row, body rows. A header row of empty cells is a key/value ledger.
          // `\|` inside a cell is a literal pipe, not a column break.
          const rows = b.split('\n').filter((l) => l.trim().startsWith('|')).map((l) => l.trim().replace(/^\||\|$/g, '').replace(/\\\|/g, '\u0000').split('|').map((c) => c.trim().replace(/\u0000/g, '|')));
          const [head, sep, ...body] = rows;
          if (!head || !sep || !sep.every((c) => /^:?-{2,}:?$/.test(c))) {
            return <p key={i} className="my-4 text-[17px] leading-relaxed text-slate-700">{inline(b.replace(/\n/g, ' '))}</p>;
          }
          const hasHead = head.some((c) => c);
          return (
            <div key={i} className="my-6 overflow-x-auto rounded-lg border border-line">
              <table data-stack={stackTables && hasHead || undefined} className="w-full border-collapse text-left text-[14px] leading-relaxed text-slate-700">
                {hasHead && (
                  <thead className="bg-cream">
                    <tr>{head.map((c, j) => <th key={j} className="border-b border-line px-3 py-2 align-top text-xs font-semibold uppercase tracking-wider text-slate-500">{inline(c)}</th>)}</tr>
                  </thead>
                )}
                <tbody>
                  {body.map((r, j) => (
                    <tr key={j} className="border-b border-line last:border-b-0 align-top">
                      {r.map((c, k) => <td key={k} data-label={stackTables ? head[k] : undefined} className={`px-3 py-2 ${k === 0 && !hasHead ? 'whitespace-nowrap font-semibold text-navy' : ''}`}>{inline(c)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (/^[-*] /.test(b) || /^\d+\. /.test(b)) {
          const ordered = /^\d+\. /.test(b);
          const items = b.split('\n').filter((l) => /^[-*] |\d+\. /.test(l.trim()));
          const Tag = ordered ? 'ol' : 'ul';
          return (
            <Tag key={i} className={`my-4 space-y-2 pl-6 text-slate-700 ${ordered ? 'list-decimal' : 'list-disc'}`}>
              {items.map((l, j) => (
                <li key={j}>{inline(l.trim().replace(/^[-*] |^\d+\. /, ''))}</li>
              ))}
            </Tag>
          );
        }
        if (b.startsWith('> ')) {
          return (
            <blockquote key={i} className="my-6 border-l-2 border-amber pl-5 text-lg italic text-navy">
              {inline(b.replace(/^> /gm, ''))}
            </blockquote>
          );
        }
        if (b.startsWith('`#') || /^`#[A-Z]/.test(b)) {
          return <p key={i} className="mt-8 font-mono text-xs text-slate-400">{b.replace(/`/g, '')}</p>;
        }
        return <p key={i} className="my-4 text-[17px] leading-relaxed text-slate-700">{inline(b.replace(/\n/g, ' '))}</p>;
      })}
    </div>
  );
}
