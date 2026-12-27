'use client';

import { useState } from 'react';
import { ArrowRight, BadgeCheck, Fingerprint, Server, Vault } from 'lucide-react';

const steps = [
  {
    icon: Fingerprint,
    title: 'Sign in',
    location: 'AP1 Home',
    question: 'Who is signed in?',
    answer:
      'Maya enters the code sent to her email. Home checks which person agent she can manage. It keeps a signed receipt of the mailbox check for the issuer.',
  },
  {
    icon: BadgeCheck,
    title: 'Issue',
    location: 'AP1 Connect',
    question: 'Who makes the claim?',
    answer:
      'The shared runtime asks AP1 Connect to issue Email Verified. Connect checks the receipt and signs a credential for Maya’s person agent. The credential leaves her email address private.',
  },
  {
    icon: Server,
    title: 'Verify',
    location: 'Shared runtime',
    question: 'What runs on Maya’s behalf?',
    answer:
      'AP1 runs the checks for her agent. It verifies the issuer, intended holder, claim, dates and current status before saving. Many agents can use the same service while keeping separate permissions.',
  },
  {
    icon: Vault,
    title: 'Save',
    location: 'Personal vault',
    question: 'Where does the credential stay?',
    answer:
      'The runtime uses permission to write this record in her agent’s encrypted vault. Home can retrieve it later. If Maya approves sharing a proof, the recipient gets that proof and no access to her vault.',
  },
] as const;

export function PersonVault() {
  const [active, setActive] = useState(0);
  return (
    <figure className="my-6 rounded-2xl bg-ink p-4 text-white sm:p-6" aria-label="Email Verified in AP1 Home">
      <figcaption className="mb-4 text-sm font-semibold text-teal-200">
        Email Verified · Select a step to follow the credential
      </figcaption>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-6">
        {steps.map(({ icon: Icon, title, location }, i) => (
          <div className="relative" key={title}>
            <button
              type="button"
              aria-pressed={active === i}
              onClick={() => setActive(i)}
              className="flex h-full w-full cursor-pointer flex-col items-start gap-1 rounded-xl border border-slate-600 p-3 text-left text-slate-100 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-teal-200 aria-pressed:border-amber-200 aria-pressed:bg-amber-200 aria-pressed:text-slate-950"
            >
              <Icon size={25} className="mb-2" aria-hidden="true" />
              <span className="font-semibold">
                {i + 1}. {title}
              </span>
              <span className="text-xs">{location}</span>
            </button>
            {i < steps.length - 1 && (
              <ArrowRight
                aria-hidden="true"
                className="absolute top-1/2 -right-5 hidden text-slate-400 sm:block"
                size={16}
              />
            )}
          </div>
        ))}
      </div>
      <div
        className="mt-5 text-sm leading-relaxed text-slate-200 sm:text-base"
        aria-live="polite"
        aria-atomic="true"
      >
        <strong className="mb-1 block text-base text-white">{steps[active]!.question}</strong>
        {steps[active]!.answer}
      </div>
    </figure>
  );
}
