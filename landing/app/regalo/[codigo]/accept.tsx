'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AcceptGift(p: { code: string; lang: string; signedIn: boolean; label: string; loginNote: string; doneLabel: string; usedLabel: string }) {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'used' | 'error'>('idle');
  const here = `/regalo/${p.code}?lang=${p.lang}`;

  if (!p.signedIn) {
    return (
      <div className="max-w-lg">
        <p className="mb-5 text-bone/70">{p.loginNote}</p>
        <a href={`/auth/login?redirect=${encodeURIComponent(here)}`} className="story-cta">{p.label} →</a>
      </div>
    );
  }
  const accept = async () => {
    setState('busy');
    const r = await fetch('/api/gifts/activate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: p.code }) });
    if (r.status === 409) return setState('used');
    if (!r.ok) return setState('error');
    const j = await r.json();
    setState('done');
    const first = j.adoptionIds?.[0];
    router.push(j.adoptionIds?.length === 1 && first ? `/baum/${first}?lang=${p.lang}` : '/mi-bosque');
  };
  return (
    <div>
      <button type="button" onClick={accept} disabled={state === 'busy' || state === 'done'} className="story-cta disabled:opacity-60">{p.label} →</button>
      {state === 'done' && <p className="mt-4 text-lime" role="status">{p.doneLabel}</p>}
      {state === 'used' && <p className="mt-4 text-maize" role="alert">{p.usedLabel}</p>}
      {state === 'error' && <p className="mt-4 text-maize" role="alert">!</p>}
    </div>
  );
}
