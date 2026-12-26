import Link from 'next/link';
import { GitHubMenu } from './GitHubMenu';
import { Logo } from './Logo';

const LINKS = [
  { href: '/thesis', label: 'Thesis' },
  { href: '/platform', label: 'Platform' },
  { href: '/architecture', label: 'Architecture' },
  { href: '/compare', label: 'Versus' },
  { href: '/demos', label: 'Demos' },
  { href: '/ontology', label: 'Ontology' },
  { href: '/writing', label: 'Writing' },
  { href: '/developers', label: 'Developers' },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/85 text-white backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-3 sm:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-white" aria-label="Agentic Primitives home">
          <Logo className="h-7 w-7" />
          <span className="hidden whitespace-nowrap text-[12px] font-semibold tracking-[0.2em] sm:inline">AGENTIC PRIMITIVES</span><span className="whitespace-nowrap text-[12px] font-semibold tracking-[0.2em] sm:hidden">AP</span>
        </Link>
        <nav className="hidden items-center gap-0.5 min-[1152px]:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-md px-2.5 py-2 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <GitHubMenu />
          <Link href="/build" className="btn-brass !px-3 !py-2">
            Build
          </Link>
        </div>
      </div>
      <nav className="container-x flex gap-1 overflow-x-auto pb-2 min-[1152px]:hidden" aria-label="Primary (mobile)">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/5">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
