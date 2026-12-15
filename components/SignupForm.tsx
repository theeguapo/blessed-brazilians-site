'use client';

import { useState } from 'react';

/* Email sign-up -> /api/subscribe -> Wix contacts + Email Marketing. */
export default function SignupForm({ id, label, thanks }: { id: string; label: string; thanks: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error' | 'off'>('idle');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem('email') as HTMLInputElement;
    setState('sending');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: input.value, source: id }),
      });
      if (res.ok) { setState('done'); input.value = ''; }
      else setState(res.status === 503 ? 'off' : 'error');
    } catch { setState('error'); }
  }

  return (
    <form className="signup" onSubmit={submit}>
      <label className="mono" htmlFor={id}>{label}</label>
      <div className="signup__row">
        <input id={id} name="email" type="email" required placeholder="your@email.com" autoComplete="email" />
        <button type="submit" className="mono" disabled={state === 'sending'}>{state === 'sending' ? '…' : 'Join'}</button>
      </div>
      {state === 'done' && <p className="signup__done hand">{thanks}</p>}
      {state === 'off' && <p className="signup__done hand">sign-ups open soon.</p>}
      {state === 'error' && <p className="signup__done hand">that didn&apos;t go through. try again?</p>}
    </form>
  );
}
