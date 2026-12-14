'use client';

import { useState } from 'react';

/* Email sign-up. NOT connected to anything yet (says so after submit).
   Next step: send it to Wix contacts / Wix Email Marketing. */
export default function SignupForm({ id, label, thanks }: { id: string; label: string; thanks: string }) {
  const [done, setDone] = useState(false);
  return (
    <form className="signup" onSubmit={e => { e.preventDefault(); setDone(true); (e.currentTarget.elements.namedItem('email') as HTMLInputElement).value = ''; }}>
      <label className="mono" htmlFor={id}>{label}</label>
      <div className="signup__row">
        <input id={id} name="email" type="email" required placeholder="your@email.com" />
        <button type="submit" className="mono">Join</button>
      </div>
      {done && <p className="signup__done hand">{thanks} (not connected yet, nothing was sent)</p>}
    </form>
  );
}
