'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';

export default function ForestActions({ cancelLabel, signOutLabel, portal = false }: { cancelLabel?: string; signOutLabel: string; portal?: boolean }) {
  const [busy, setBusy] = useState(false);
  const openPortal = async () => {
    setBusy(true);
    try {
      const r = await fetch('/api/story/portal', { method: 'POST' });
      const j = await r.json();
      if (j.url) window.location.assign(j.url);
      else window.location.assign('mailto:admin@quetz.org?subject=Quetz%20Abo');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-wrap gap-3">
      {portal && cancelLabel && (
        <button type="button" onClick={openPortal} disabled={busy} className="story-ghost disabled:opacity-60">{cancelLabel}</button>
      )}
      <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="story-ghost">{signOutLabel}</button>
    </div>
  );
}
