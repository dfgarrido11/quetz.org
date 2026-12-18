'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';

export default function Share({ label, text }: { label: string; text: string }) {
  const [done, setDone] = useState(false);
  const onClick = async () => {
    const url = window.location.href.split('?')[0];
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch {
      /* user cancelled */
    }
  };
  return (
    <button type="button" onClick={onClick} className="story-ghost">
      <Share2 className="h-4 w-4" aria-hidden /> {done ? '✓' : label}
    </button>
  );
}
