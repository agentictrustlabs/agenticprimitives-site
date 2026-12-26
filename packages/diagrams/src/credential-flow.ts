// These are responsibilities in the walkthrough. Two AP1 issuer roles use the same service identity.
export const vcTypes = {
  member: { label: 'Estate Member', issuer: 'Member issuer', signedBy: 'AP1 Connect', verifier: 'memberCheck',
    asks: 'membership in AP1', claim: 'the EstateMembership achievement for AP1', lifetime: '365 days' },
  email: { label: 'Email Verified', issuer: 'Email issuer', signedBy: 'AP1 Connect', verifier: 'emailCheck',
    asks: 'evidence of mailbox control', claim: 'mailboxVerified = true under the estate’s email policy', lifetime: '30 days' },
  name: { label: 'Name Registered', issuer: 'Name issuer', signedBy: 'AP Commons naming', verifier: 'nameCheck',
    asks: 'ownership of a particular .me name', claim: 'the requested name and registration epoch', lifetime: '24 hours' },
} as const;
export type VcType = keyof typeof vcTypes;
export type VcFormat = 'VC' | 'VP';
export type VcTest = 'Current' | 'Declined' | 'Replayed VP' | 'Revoked' | 'Status unavailable' | 'Wrong claim';
export type VcScene = 'issue' | 'verify';
export const vcLabels = {
  home: 'AP1 Home', check: 'AP1 email check', inbox: 'Maya’s inbox', town: 'Town chain',
  registry: 'Commons registry', agent: 'Personal agent', member: vcTypes.member.issuer,
  email: vcTypes.email.issuer, name: vcTypes.name.issuer, keys: 'Shared signer',
  vault: 'Personal vault', status: 'Status lists', watch: 'Federation observer',
  records: 'Issuer vault', local: 'Holder verifier', maya: 'Maya', app: 'Third-party app',
  vp: 'VP verifier', vc: 'VC verifier', trust: 'Keys & trust', policy: 'Access policy',
  memberCheck: 'Member verifier', emailCheck: 'Email verifier', nameCheck: 'Name verifier',
} as const;
export type VcSite = keyof typeof vcLabels;
export const vcLabel = (site: VcSite) => vcLabels[site];

export type VcStep = {
  title: string; from: VcSite; to: VcSite; packet: string; detail: string;
  kind?: VcType;
  result?: 'pass' | 'stop' | 'wait';
};

const signIn: VcStep[] = [
  { title: 'Enter an address', from: 'home', to: 'check', packet: 'Maya’s email address',
    detail: 'Maya enters an address she already uses. Home asks the estate’s verification service to send a code to that address.' },
  { title: 'Send the code', from: 'check', to: 'inbox', packet: 'Six-digit code',
    detail: 'AP1 generates the code. Maya’s email provider delivers the message to her usual inbox. The provider has no role in issuing the credential.' },
  { title: 'Enter the code', from: 'inbox', to: 'home', packet: 'Maya types the digits',
    detail: 'Maya reads the message and enters the code in Home herself. Home never needs access to her inbox.' },
  { title: 'Check the code', from: 'home', to: 'check', packet: 'Address and code',
    detail: 'Home passes the answer to the estate’s verification service. It checks that the code matches the address and is still valid.' },
  { title: 'Bind the receipt', from: 'check', to: 'home', packet: 'Signed receipt',
    detail: 'AP1 binds the check to Maya’s Smart Agent, creating the agent first if necessary. Home keeps the receipt on the server. It can start one email issuance within five minutes.' },
  { title: 'Ask for both VCs', from: 'home', to: 'agent', packet: 'One Home request',
    detail: 'When vault access is ready, Home asks for Estate Member and Email Verified together. Maya’s agent checks what it already holds. Each missing credential gets its own decision.' },
];

const publication: VcStep[] = [
  { title: 'Witness publication', from: 'status', to: 'watch', packet: 'Published lists',
    detail: 'On a separate schedule, the federation observer checks AP1’s public status lists against the town chain. It sees no address, code or private credential.' },
  { title: 'Confirm coverage', from: 'watch', to: 'records', packet: 'Signed observation',
    detail: 'AP1 checks that a fresh observation covers the reserved entries before delivery. One observation can cover many credentials. A signed VC can wait here while Home shows Being issued.' },
];

function estate(kind: 'member' | 'email'): VcStep[] {
  const { label, issuer } = vcTypes[kind];
  const membership = kind === 'member';
  const path: VcStep[] = [
    ...membership ? [
      { title: 'Request membership', from: 'agent', to: 'member', packet: 'Membership request',
        detail: 'The agent asks the Member issuer in AP1 Connect for Estate Member. The request identifies the agent and the sign-in credential that needs to control it.' },
      { title: 'Check agent control', from: 'town', to: 'member', packet: 'Current control',
        detail: 'The Member issuer checks the town chain. A linked address alone cannot establish control. Membership can succeed even if Maya has no fresh email receipt.' },
    ] as const : [
      { title: 'Check the receipt', from: 'agent', to: 'email', packet: 'Mailbox receipt',
        detail: 'The Email issuer in AP1 Connect verifies the signed receipt, agent, estate, audience and time window. The person’s email provider never receives a credential request.' },
    ] as const,
    { title: membership ? 'Reserve membership' : 'Reserve email', from: kind, to: 'records', packet: 'Evidence and status slots',
      detail: 'The ' + issuer + ' records its evidence and reserves suspension and revocation entries in Connect’s private vault. A retry can resume this same issuance.' },
    { title: membership ? 'Sign membership' : 'Sign email', from: kind, to: 'keys', packet: label,
      detail: membership ? 'After approval, the signing service uses AP1 Connect’s key to sign an Open Badge for the EstateMembership achievement.'
        : 'The same AP1 Connect key signs a separate VC. The claim is mailboxVerified = true. The address, code and private commitment stay out of this VC.' },
    { title: membership ? 'Deliver membership' : 'Deliver email', from: kind, to: 'agent', packet: label,
      detail: 'Once a confirmed publication covers its entries, the ' + issuer + ' returns the signed ' + label + ' credential to Maya’s agent.' },
    { title: membership ? 'Verify membership' : 'Verify email', from: 'agent', to: 'local', packet: label,
      detail: 'The verifier inside Maya’s agent checks the issuer, signature, holder, dates and policy. It checks Connect’s authority for ' + (membership ? 'this membership achievement.' : 'the estate’s mailbox claim.') },
    { title: membership ? 'Check member status' : 'Check email status', from: 'status', to: 'local', packet: 'Two status lists',
      detail: 'The holder verifier checks the signed suspension and revocation entries for ' + label + '. An unreadable or stale list leaves the result unknown.' },
    { title: membership ? 'Save membership' : 'Save email', from: 'agent', to: 'vault', packet: label,
      detail: 'After verification the agent saves the signed VC in its own encrypted record. Home can show Issued. The maximum lifetime for ' + label + ' is ' + vcTypes[kind].lifetime + '.' },
  ];
  return path.map(s => ({ ...s, kind }));
}

const naming: VcStep[] = [
  { title: 'Request a name VC', from: 'agent', to: 'name', packet: 'Registration evidence',
    detail: 'After Maya claims a .me name or selects one she owns, her agent asks the Name issuer at AP Commons naming. The request links the registration to her agent.' },
  { title: 'Confirm ownership', from: 'registry', to: 'name', packet: 'Owner and epoch',
    detail: 'The Name issuer matches the original town action to the finalized Commons registration and checks the owner and registration epoch. Owning a name and receiving its VC are separate outcomes.' },
  { title: 'Issue the name VC', from: 'name', to: 'agent', packet: 'Name Registered',
    detail: 'AP Commons naming signs the name and epoch under its own issuer identity. Maya’s agent retrieves the offered VC. The AP1 Connect signer has no role in this signature.' },
  { title: 'Verify the name', from: 'agent', to: 'local', packet: 'Name Registered',
    detail: 'The holder verifier checks the naming issuer’s authority, signature, holder, dates and both status lists. It also checks current ownership and epoch on Commons.' },
  { title: 'Save the name VC', from: 'agent', to: 'vault', packet: 'Name Registered',
    detail: 'The agent saves a separate record for the name. This VC lasts up to 24 hours. A transfer can change a later verification result sooner.' },
];

export function issuanceSteps(focus: VcType | 'all'): VcStep[] {
  const name = naming.map(s => ({ ...s, kind: 'name' as const }));
  if (focus === 'name') return name;
  // Publication happens independently. Show it once, before the first estate delivery.
  const first = estate(focus === 'email' ? 'email' : 'member');
  first.splice(first.findIndex(s => s.to === 'agent'), 0, ...publication);
  return [...(focus === 'all' ? signIn : []), ...first, ...(focus === 'all' ? [...estate('email'), ...name] : [])];
}

// A worked third-party exchange. These messages are illustrative, with no wallet or network calls.
export function verificationSteps(kind: VcType, format: VcFormat, test: VcTest): VcStep[] {
  const { label, asks, signedBy, claim, verifier } = vcTypes[kind];
  const vp = format === 'VP';
  const steps: VcStep[] = [
    { title: vp ? 'Request a VP' : 'Request a VC', from: 'app', to: 'agent', packet: vp ? 'Request + nonce' : 'File request',
      detail: 'The app asks Maya for ' + asks + '. It names the purpose, accepted issuer and return destination. ' + (vp ? 'It adds a fresh challenge, its own audience and a short expiry.' : 'It asks her to share a signed ' + label + ' file.') },
    { title: 'Review the request', from: 'agent', to: 'maya', packet: 'Permission to share',
      detail: 'Maya’s agent checks who is asking and what the requester may ask for. Maya reviews the credential, purpose, recipient and retention terms. Only the selected credential is in scope.' },
  ];
  if (test === 'Declined') return [...steps, { title: 'Sharing declined', from: 'maya', to: 'agent', packet: 'No disclosure', result: 'stop',
    detail: 'Maya declines. Her agent sends no VC or VP. The app has no evidence and cannot treat this as a failed credential check.' }];
  steps.push(
    { title: 'Select the credential', from: 'vault', to: 'agent', packet: label,
      detail: 'With permission, Maya’s agent retrieves and rechecks ' + label + '. The app gets no vault access. The other credentials stay private.' },
    { title: vp ? 'Create the VP' : 'Share the file', from: 'agent', to: 'app', packet: vp ? 'VC + holder proof' : 'Signed VC file',
      detail: vp ? 'Maya’s agent signs a proof covering the credential digest, audience, nonce and expiry. The VP carries the selected VC and that proof. The original issuer signs nothing new.'
        : 'Maya shares the issuer-signed credential. The file can be copied. Its signature alone cannot establish that the sender controls the holder account.' },
  );
  if (vp) {
    steps.push({ title: 'Check the VP', from: 'app', to: 'vp', packet: 'VP + original request',
      detail: 'The VP verifier checks the holder signature against the credential’s holder, the exact VC digest, audience, challenge and expiry. It checks that this challenge is still unused.' });
    if (test === 'Replayed VP') return [...steps, { title: 'Reject the replay', from: 'vp', to: 'app', packet: 'Used challenge', result: 'stop',
      detail: 'This challenge has already been consumed. Even a correctly signed presentation cannot answer a second request with the same challenge.' }];
  }
  steps.push(
    { title: 'Inspect the VC', from: vp ? 'vp' : 'app', to: 'vc', packet: 'Issuer-signed VC',
      detail: 'The VC verifier checks the signed document against the expected issuer, credential definition, policy, holder and validity dates. It must verify the issuer signature even inside a valid VP.' },
    { title: 'Establish trust', from: 'trust', to: 'vc', packet: 'Keys and authority',
      detail: 'The verifier resolves ' + signedBy + '’s authorized key and verifies the signature. It checks the issuer’s authority for this exact type under a trust root the app accepts.' },
    { title: 'Test the claim', from: 'vc', to: verifier, packet: label,
      detail: 'The ' + vcLabels[verifier] + ' checks ' + claim + '. ' + (kind === 'member' ? 'A generic Open Badge is insufficient.' : kind === 'email' ? 'This cannot establish a particular address or domain.' : 'A name that points at an agent can have a different owner.') },
  );
  if (kind === 'name') steps.push({ title: 'Recheck the registry', from: 'registry', to: 'nameCheck', packet: 'Current owner and epoch',
    detail: 'The verifier checks the finalized Commons registration for the requested name, holder and epoch. A transfer or new registration can invalidate the ownership claim.' });
  if (test === 'Wrong claim') return [...steps, { title: 'Claim mismatch', from: verifier, to: 'policy', packet: 'Evidence refused', result: 'stop',
    detail: kind === 'email' ? 'The app requires a particular company address. Email Verified only establishes mailbox control, so the app has insufficient evidence.' : kind === 'name' ? 'The current owner or registration epoch differs from the signed claim. The verifier refuses the old evidence.' : 'The badge covers a different estate. Its signature alone cannot establish membership in AP1.' }];
  steps.push({ title: 'Check live status', from: 'status', to: verifier, packet: 'Signed status lists',
    detail: 'The verifier checks the issuer’s signed lists for suspension and revocation, including purpose, index and freshness. It does not send Maya’s credential to the issuer.' });
  if (test === 'Revoked' || test === 'Status unavailable') return [...steps, test === 'Revoked'
    ? { title: 'Refuse the credential', from: verifier, to: 'policy', packet: 'Revoked', result: 'stop', detail: 'A current list marks this credential revoked. The signature can still be valid, but the claim is unusable.' }
    : { title: 'Defer the decision', from: verifier, to: 'policy', packet: 'Status unknown', result: 'wait', detail: 'The verifier lacks a current signed list. The app waits for an authoritative result and grants no access on this evidence.' }];
  steps.push(
    { title: 'Return the checks', from: verifier, to: 'policy', packet: vp ? 'Claim + holder verified' : 'Claim verified',
      detail: vp ? 'The verifier consumes the challenge once and returns the verified claim and holder result to the app’s policy.' : 'The verifier confirms the issuer’s claim. The file still leaves control of the holder account unproven.' },
    { title: 'Apply app policy', from: 'policy', to: 'app', packet: vp ? 'Evidence accepted' : 'Holder proof needed', result: vp ? 'pass' : 'wait',
      detail: vp ? 'The claim and holder proof meet this example app’s evidence requirements. The app makes its own access decision using its remaining rules.'
        : 'This example app requires proof from the current holder. It can accept the document as evidence but must ask for a fresh presentation before granting access.' },
  );
  return steps;
}
