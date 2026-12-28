import INTERFACE_STUDIES from './interface-studies.json';

/** 'study' pages are companions to an essay: reachable by link and in the sitemap, not listed among the essays. */
export type WritingKind = 'essay' | 'series' | 'study';

export interface Writing {
  slug: string;
  title: string;
  description: string;
  kind: WritingKind;
  date: string;
  day?: number;
  week?: string;
  file: string;
  cover?: string;
  /** A map in the index and social preview. The article contains the interactive version. */
  map?: string;
  mapAnchor?: string;
  stackTables?: boolean;
  linkedin?: string;
  /** Kept on the site and in the sitemap, reachable by its link, but not listed on /writing. */
  unlisted?: boolean;
}

/** Standalone essays, then the 21-day "The missing layer" series. Full text lives on this site. */
const AUTHORED: readonly Writing[] = [
  {
    slug: 'membership-without-a-public-name',
    title: 'Can Maya prove church membership without a public name?',
    description:
      'Grace Church admits Maya. Its governing estate issues the credential. Try two ways an independent workshop organizer can check her membership privately.',
    kind: 'essay',
    date: '2026-12-28',
    file: 'membership-without-a-public-name.md',
    map: '/writing/membership-proof.png',
    mapAnchor: 'proof-comparison',
    stackTables: true,
  },
  {
    slug: 'the-agent-before-the-workload',
    title: 'One agent, even as the software changes',
    description:
      'Northstar can approve its invoice service before choosing software. Follow one agent through its first credential, a disputed bill and a change of vendors.',
    kind: 'essay',
    date: '2026-12-27',
    file: 'the-agent-before-the-workload.md',
    map: '/writing/agent-before-workload.png',
    mapAnchor: 'agent-lifecycle',
    stackTables: true,
  },
  {
    slug: 'how-verifiable-credentials-travel',
    title: 'How verifiable credentials travel',
    description:
      'Trace the three issuer roles behind AP1 Home, compare measured times for all three credentials and see how Credential Check verifies two presentations in one exchange.',
    kind: 'essay',
    date: '2026-12-26',
    file: 'how-verifiable-credentials-travel.md',
    map: '/writing/credential-journey.png',
  },
  {
    slug: 'creating-a-workspace',
    title: 'How a workspace gets its agent and authorizes its A2A endpoint',
    description:
      'Follow the two Setup buttons in Faithnet. See who creates the workspace, where AKCS keeps the endpoint key, and how a signed grant lets the A2A Worker serve members.',
    kind: 'essay',
    date: '2026-12-06',
    file: 'creating-a-workspace.md',
  },
  {
    slug: 'aims-workbench-paper-access',
    title: 'Who can read this paper? AIMS inside the ISL workbench',
    description:
      'Follow a custodian opening the Akgül Taner paper in Faithnet, from Home identity through ISL A2A and MCP to the publisher’s page decision. See how this page turn illustrates Faithnet’s 17 AIMS checks.',
    kind: 'essay',
    date: '2026-12-05',
    file: 'aims-workbench-paper-access.md',
  },
  {
    slug: 'aims-in-scientific-publishing',
    title: 'Who can publish a scientific finding? AIMS in practice',
    description:
      'One silicon study reports both 1.8 and 1.08. Follow the disputed value through a signed edition, then see how the scientific publishing workflow measures up to all 17 AIMS requirements.',
    kind: 'essay',
    date: '2026-12-05',
    file: 'aims-in-scientific-publishing.md',
  },
  {
    slug: 'aims-line-by-line',
    title: 'How Agentic Primitives extends the AIMS workload model',
    description:
      'Pete approves a 10 USDC payment to Joe. Follow the signed instruction across a change of Cloudflare Worker, from the treasury account that authorizes it to the receipt that records the outcome.',
    kind: 'essay',
    date: '2026-12-02',
    file: 'aims-line-by-line.md',
  },
  {
    slug: 'testing-a-theory-of-the-interface-with-an-ontology',
    title: 'A machine proposed a theory of the silicon interface. The hard part was building what could prove it wrong.',
    description:
      'Can you predict what a semiconductor interface will be from how it was made? One command now takes a process history and returns thickness, composition, trap density and fixed charge for five kinds of interface, and says how far each number can be trusted. The scorecard, the hypotheses in play, and our odds of solving each part of the challenge, cell by cell.',
    kind: 'essay',
    date: '2026-11-10',
    file: 'testing-a-theory-of-the-interface-with-an-ontology.md',
  },
  {
    slug: 'questions-for-emily-testing-a-theory-of-the-interface',
    title: 'Questions we need Emily to answer',
    description:
      'Sixteen questions whose answers would move our odds on the interfacial-properties challenge, or that we cannot settle ourselves: what will be scored, which papers and measurements we still need, who checks the data, and what is not ours to decide.',
    kind: 'essay',
    date: '2026-11-10',
    file: 'questions-for-emily-testing-a-theory-of-the-interface.md',
    unlisted: true,
  },
  {
    slug: 'thermal-transition-test-results-for-emily',
    title: 'Thermal-transition test results',
    description:
      'Four simulated thermal histories for (100) silicon: hot push or furnace ramp, fast or slow oxidation cooling. Oxide thickness, fixed charge, interface traps, and the assumptions that limit the comparison.',
    kind: 'study',
    date: '2026-11-10',
    file: 'thermal-transition-test-results-for-emily.md',
  },
  {
    slug: 'experiment-proposal-for-emily',
    title: 'Two measurements that would settle two open questions',
    description:
      'One page: the SiC argon anneal that separates two forms of interface-state removal, and the silicon nitrogen anneal that separates two fixed-charge programs, with the predictions and what each outcome would mean.',
    kind: 'essay',
    date: '2026-11-10',
    file: 'experiment-proposal-for-emily.md',
  },
  {
    slug: 'interface-vocabulary-for-emily',
    title: 'The vocabulary: what the ontology calls things',
    description:
      'The 68 domain terms and 36 working terms of the interface ontology, each with its definition, who wrote it, whether any source in the library uses the words, and which sources. Seven terms have no source.',
    kind: 'essay',
    date: '2026-11-10',
    file: 'interface-vocabulary-for-emily.md',
  },
  {
    slug: 'interface-language-for-emily',
    title: 'The language: how a process history and a model are written',
    description:
      'What an ISL recipe and an ISL model look like, line by line: the six kinds of process, the five labels every number carries, what is checked before a program runs, what the language cannot yet say, and the observables it can predict.',
    kind: 'essay',
    date: '2026-11-10',
    file: 'interface-language-for-emily.md',
  },
  {
    slug: 'what-counts-as-a-better-translation',
    title: 'Two machines translated the same Greek into the same language. Deciding which did it better turned out to be the hard part.',
    description:
      'Four machine translators into Kamano-Kafe, five complete books held back from all of them, and the measurement problem underneath: why chrF and BLEU rank them one way, why reference-free source checks rank them another, and what the team\u2019s own published translation scores when you run those checks on it.',
    kind: 'essay',
    date: '2026-10-21',
    file: 'what-counts-as-a-better-translation.md',
  },
  {
    slug: 'auditing-the-english-bible-translation',
    title: 'Auditing the American English translation: ontology, agent harness, tests, and the workbench',
    description:
      'The procedure behind RBS 2026-10-19-v2.1: the skill artifacts that direct each harness step, the data those steps read, the Skills graph, the pre-registered tests, and the three-person workbench.',
    kind: 'essay',
    date: '2026-10-20',
    file: 'auditing-the-english-bible-translation.md',
  },
  {
    slug: 'naba-a-language-the-model-does-not-know',
    title: 'Tar Melbene has no Bible, and the model does not know the language.',
    description:
      'How an experimental draft of Jonah and John in Tar Melbene (Naba) was made from open scholarship only: a lexicon whose every word cites a published source, orthography rules as data, gaps left in the verse, and the same ontology that holds the English edition.',
    kind: 'essay',
    date: '2026-10-20',
    file: 'naba-a-language-the-model-does-not-know.md',
  },
  {
    slug: 'designing-a-radar-with-an-ontology',
    title: 'A machine designed a tracking radar. The hard part was making sure it didn’t invent the physics.',
    description:
      'How a tracking radar for a low-observable aircraft is designed from open physics: two ontologies, the signal skill artifacts (waveform library, ambiguity, receive chain, selection policy), a loop held to a simulator, and a workbench where people decide.',
    kind: 'essay',
    date: '2026-10-20',
    file: 'designing-a-radar-with-an-ontology.md',
  },
  {
    slug: 'translating-the-bible-with-an-ontology',
    title: 'A machine translated the Bible from Hebrew and Greek. The hard part was making sure it didn’t cheat.',
    description:
      'How a new American English edition (rbs) is drafted from the original languages without copying the English Bibles the model remembers: an ontology that describes the text once, a translation loop held to it by checks, a test harness that measures the checker before the model, and a workbench where people decide — and why the same four parts apply to every tough problem a model cannot be trusted with alone.',
    kind: 'essay',
    date: '2026-10-18',
    file: 'translating-the-bible-with-an-ontology.md',
  },
  {
    slug: 'tear-down-the-walled-garden-for-agents',
    title: 'Your personal agent is the new walled garden',
    description:
      'Muse, dots and Grok Bot put your agent, your identity, your credentials and the record of everything it did on a machine you do not control. That is the surveillance gatekeeper Coin Center warned about, rebuilt as a helper.',
    kind: 'essay',
    date: '2026-10-15',
    file: 'tear-down-the-walled-garden-for-agents.md',
  },
  {
    slug: 'rails-not-throttles',
    title: 'Rails, Not Throttles: The AI Model We Need to Change Isn’t the LLM',
    description:
      'Trust must be built into the infrastructure, not requested from the intelligence. Why pacing and emergency stops are throttles, and why agentic AI needs rails.',
    kind: 'essay',
    date: '2026-09-14',
    file: 'rails-not-throttles.md',
    linkedin: 'https://www.linkedin.com/pulse/rails-throttles-ai-model-we-need-change-isnt-llm-richard-pedersen-5tyvc',
  },
  {
    slug: 'one-description-of-the-world',
    title: 'One Description of the World: How an Ontology Becomes a Rail',
    description:
      'The ontology strategy behind Agentic Primitives: one formal description of the domain that every layer binds to by IRI, that never authorizes anything, and that the skills registry compiles into every agent, card, playbook and receipt.',
    kind: 'essay',
    date: '2026-09-20',
    file: 'one-description-of-the-world.md',
  },
  {
    slug: 'agent-ask-harness',
    title: 'The Ask at a person’s agent: from the words to the receipt',
    description:
      'One conversational ask at a person’s agent, followed through the harness in the order it runs — admitted, given its playbook, grounded and judged, planned around a skill, admitted as a plan, gated by authority step by step, executed, reconciled, receipted — with nine real asks walked in full.',
    kind: 'essay',
    date: '2026-09-29',
    file: 'agent-ask-harness.md',
  },
  {
    slug: 'heartcoach-ask-harness',
    title: 'HeartCoach Ask: an app-side harness, step by step',
    description:
      'How a cardiac coaching app turns an Ask into a consultation inside its own Worker — the two doors, the twelve steps, the ontology-driven gates for a care team — and six walked Asks from a patient and her cardiologist. The shortcut the next essay proposes to leave.',
    kind: 'essay',
    date: '2026-09-29',
    file: 'heartcoach-ask-harness.md',
  },
  {
    slug: 'coach-through-the-harness',
    title: 'Proposal: run the coach through the harness',
    description:
      'Move HeartCoach from an app-side harness under the patient’s session to the shape its archetypes describe: the patient’s agent asks, the coach service answers under a grant she signed, every act is a receipted step at her Home. The four missing pieces, the costs, four waves.',
    kind: 'essay',
    date: '2026-09-29',
    file: 'coach-through-the-harness.md',
  },
  {
    slug: 'the-missing-layer',
    title: 'The agentic web has a missing layer — and it isn’t discovery',
    description: 'Day 1 of 21. Identity, authority and evidence are substrate problems. A card format or a faster index cannot fix them.',
    kind: 'series',
    date: '2026-09-01',
    day: 1,
    week: 'The anchor',
    file: '01-the-missing-layer.md',
    cover: '/writing/day-01-missing-layer.png',
  },
  { slug: 'identity-that-signs', title: 'Your agent’s identity should be able to sign', description: 'Day 2. The agent is a smart account, not a name, a token, or a document.', kind: 'series', date: '2026-09-02', day: 2, week: 'The anchor', file: '02-identity-that-signs.md', cover: '/writing/day-02-identity-signs.png' },
  { slug: 'projections', title: 'Names, cards, registry entries: all projections', description: 'Day 3. Delete a listing and you have lost a listing, not an identity.', kind: 'series', date: '2026-09-03', day: 3, week: 'The anchor', file: '03-projections.md', cover: '/writing/day-03-projections.png' },
  { slug: 'credentials-rotate', title: 'Credentials rotate. Identity doesn’t.', description: 'Day 4. Lose a passkey: replace the key, never the address.', kind: 'series', date: '2026-09-04', day: 4, week: 'The anchor', file: '04-credentials-rotate.md', cover: '/writing/day-04-credentials-rotate.png' },
  { slug: 'person-org-service', title: 'Every agent is a person, an organization, or a service', description: 'Day 5. PROV-O’s trichotomy as law. A treasury is a service, never a new class.', kind: 'series', date: '2026-09-05', day: 5, week: 'The anchor', file: '05-person-org-service.md', cover: '/writing/day-05-person-org-service.png' },
  { slug: 'delegation-is-the-artefact', title: 'Delegation is the artefact, not the token', description: 'Day 6. Permission is a signed grant with caveats — not a cached OAuth verdict.', kind: 'series', date: '2026-09-06', day: 6, week: 'Authority', file: '06-delegation-is-the-artefact.md', cover: '/writing/day-06-delegation-artefact.png' },
  { slug: 'checked-once-is-cached', title: 'A grant that is checked once is a grant that is cached', description: 'Day 7. Verify per step. Revocation is final at the next gate.', kind: 'series', date: '2026-09-11', day: 7, week: 'Authority', file: '07-checked-once-is-cached.md', cover: '/writing/day-07-checked-once-cached.png' },
  { slug: 'the-mandate', title: 'The mandate: binding authority to one intent', description: 'Day 8. A yes is not a reusable permission slip.', kind: 'series', date: '2026-09-11', day: 8, week: 'Authority', file: '08-the-mandate.md', cover: '/writing/day-08-mandate.png' },
  { slug: 'confirmation-is-a-signature', title: '“Send Alice 10 dollars” — confirmation is a signature', description: 'Day 9. For high-risk acts, the confirmation IS the mandate.', kind: 'series', date: '2026-09-11', day: 9, week: 'Authority', file: '09-confirmation-is-a-signature.md', cover: '/writing/day-09-confirmation-signature.png' },
  { slug: 'the-key-is-a-delegate', title: 'The service that acts as an agent must never be that agent', description: 'Day 10. A relying service signs with a revocable delegate, never the identity.', kind: 'series', date: '2026-09-11', day: 10, week: 'Authority', file: '10-the-key-is-a-delegate.md', cover: '/writing/day-10-key-is-delegate.png' },
  { slug: 'trust-is-a-graph', title: 'Trust is a graph, not a score', description: 'Day 11. Whether you should let this agent do that is a property of the pair of you.', kind: 'series', date: '2026-09-12', day: 11, week: 'Trust, discovery, privacy', file: '11-trust-is-a-graph.md', cover: '/writing/day-11-trust-graph.png' },
  {
    slug: 'what-registries-are-built-from',
    title: 'Be what registries are built from',
    description: 'Day 12. Many registries will exist. Ship the kit, not a tenant of one.',
    kind: 'series',
    date: '2026-09-12',
    day: 12,
    week: 'Trust, discovery, privacy',
    file: '12-what-registries-are-built-from.md',
    cover: '/writing/day-12-registry-kit.png',
    linkedin: 'https://www.linkedin.com/pulse/day-12-what-registries-built-from-richard-pedersen-wabtc',
  },
  {
    slug: 'resolution-is-not-authority',
    title: 'Resolution is not authority',
    description: 'Day 13. Being findable is never permission to act.',
    kind: 'series',
    date: '2026-09-12',
    day: 13,
    week: 'Trust, discovery, privacy',
    file: '13-resolution-is-not-authority.md',
    cover: '/writing/day-13-resolution-not-authority.png',
    linkedin: 'https://www.linkedin.com/pulse/day-13-resolution-authority-richard-pedersen-sflwc',
  },
  {
    slug: 'two-tiers',
    title: 'Two tiers of knowledge that never meet',
    description: 'Day 14. Public KB vs private vault. A generated query is never why something is disclosed.',
    kind: 'series',
    date: '2026-09-12',
    day: 14,
    week: 'Trust, discovery, privacy',
    file: '14-two-tiers.md',
    cover: '/writing/day-14-two-tiers.png',
    linkedin: 'https://www.linkedin.com/pulse/day-14-two-tiers-knowledge-never-meet-richard-pedersen-qabbc',
  },
  {
    slug: 'vault-is-the-record',
    title: 'The vault is the record; everything else is a cache',
    description: 'Day 15. If the runtime were wiped, the loss is a rebuild — never a bereavement.',
    kind: 'series',
    date: '2026-09-13',
    day: 15,
    week: 'Trust, discovery, privacy',
    file: '15-vault-is-the-record.md',
    cover: '/writing/day-15-vault-is-the-record.png',
    linkedin: 'https://www.linkedin.com/pulse/day-15-vault-record-everything-else-cache-richard-pedersen-9l6fc',
  },
  {
    slug: 'planner-mandate-executor-receipt',
    title: 'Planner proposes, mandate authorizes, executor acts, receipt proves',
    description: 'Day 16. The authority-aware harness, compared honestly to LangGraph, MAF, Dapr and the OpenAI Agents SDK.',
    kind: 'series',
    date: '2026-09-13',
    day: 16,
    week: 'Acting',
    file: '16-planner-mandate-executor-receipt.md',
    cover: '/writing/day-16-propose-authorize-act-prove.png',
    linkedin: 'https://www.linkedin.com/pulse/day-16-planner-proposes-mandate-authorizes-executor-acts-pedersen-bgwkc',
  },
  {
    slug: 'coordination-vs-orchestration',
    title: 'Coordination is not orchestration',
    description: 'Day 17. Work between agents is a different plane from work inside one run.',
    kind: 'series',
    date: '2026-09-14',
    day: 17,
    week: 'Acting',
    file: '17-coordination-vs-orchestration.md',
    cover: '/writing/day-17-coordination-vs-orchestration.png',
    linkedin: 'https://www.linkedin.com/pulse/day-17-coordination-orchestration-richard-pedersen-kne9c',
  },
  {
    slug: 'dont-build-your-app-twice',
    title: 'Don’t build your app twice.',
    description: 'Day 18. The screen and the conversation are two entrances to the same product. Define the feature once — and a definition grants nothing.',
    kind: 'series',
    date: '2026-09-17',
    day: 18,
    week: 'Acting',
    file: '18-dont-build-your-app-twice.md',
    cover: '/writing/day-18-behaviour-generated.png',
    linkedin: 'https://www.linkedin.com/pulse/day-18-dont-build-your-app-twice-richard-pedersen-fsygc',
  },
  {
    slug: 'receipts-that-travel',
    title: 'Receipts that travel with the agent',
    description: 'Day 19. Evidence is the owner’s, not the platform’s.',
    kind: 'series',
    date: '2026-09-17',
    day: 19,
    week: 'Acting',
    file: '19-receipts-that-travel.md',
    cover: '/writing/day-19-receipts-that-travel.png',
    linkedin: 'https://www.linkedin.com/pulse/day-19-receipts-travel-agent-richard-pedersen-ju8yc',
  },
  {
    slug: 'https-mtls-admission',
    title: 'HTTPS required, mTLS optional, admission always',
    description: 'Day 20. A certificate is transport evidence, never authority.',
    kind: 'series',
    date: '2026-09-17',
    day: 20,
    week: 'Acting',
    file: '20-https-mtls-admission.md',
    cover: '/writing/day-20-admission-always.png',
    linkedin: 'https://www.linkedin.com/pulse/day-20-https-required-mtls-optional-admission-always-richard-pedersen-dlxxc',
  },
  {
    slug: 'rails-not-throttles-day-21',
    title: 'Rails, not throttles',
    description: 'Day 21. A throttle makes a dangerous agent slower. A rail makes an unauthorized act impossible to commit.',
    kind: 'series',
    date: '2026-09-17',
    day: 21,
    week: 'Close',
    file: '21-rails-not-throttles.md',
    cover: '/writing/day-21-what-we-owe.png',
    linkedin: 'https://www.linkedin.com/pulse/day-21-rails-throttles-richard-pedersen-nyzjc',
  },
];

/** The studies reproduced for the interface essay. Written by the ISL harness (`scripts/reproduce_studies.py --site`). */
const STUDIES: readonly Writing[] = (INTERFACE_STUDIES as { slug: string; title: string; description: string; file: string }[]).map((s) => ({ ...s, kind: 'study' as const, date: '2026-11-10' }));

/**
 * Pages taken down for now. The markdown file and its entry stay, so a page comes back by removing its slug here.
 * An offline page has no route (404), and is left out of the sitemap, RSS and llms.txt.
 */
const OFFLINE: ReadonlySet<string> = new Set([
  'interface-studies-reproduced', // taken down 2026-11-12; results move to the gated ISL workbench
]);

/** The generated per-study pages (interface-studies.json) taken down for now, 2026-11-12. Set to false to bring them back. */
const STUDIES_OFFLINE = true;

export const WRITING: readonly Writing[] = [...AUTHORED, ...(STUDIES_OFFLINE ? [] : STUDIES)].filter((w) => !OFFLINE.has(w.slug));

export const SERIES = WRITING.filter((w) => w.kind === 'series');
export const ESSAYS = WRITING.filter((w) => w.kind === 'essay' && !w.unlisted);

export function writingBySlug(slug: string): Writing | undefined {
  return WRITING.find((w) => w.slug === slug);
}

export function seriesNeighbors(slug: string): { prev?: Writing; next?: Writing } {
  const i = SERIES.findIndex((w) => w.slug === slug);
  if (i < 0) return {};
  return { prev: SERIES[i - 1], next: SERIES[i + 1] };
}
