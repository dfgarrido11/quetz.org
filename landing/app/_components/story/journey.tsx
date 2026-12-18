import { Check } from 'lucide-react';
import { JOURNEY } from '@/lib/journey-copy';
import type { Lang } from '@/lib/story-emails';

/** The three chapters of every tree: paid → planted → growing. `step` = current (0-based). */
export function Chapters({ lang, step, className = '' }: { lang: Lang; step: number; className?: string }) {
  const t = JOURNEY[lang];
  return (
    <ol className={`grid gap-6 border-t border-bone/15 pt-8 sm:grid-cols-3 ${className}`}>
      {t.chapters.map((name, i) => {
        const done = i <= step;
        const current = i === step;
        return (
          <li key={name} className={i > step ? 'opacity-55' : ''}>
            <p className="flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.16em]">
              <span className={`grid h-7 w-7 place-items-center rounded-full border ${done ? 'border-lime bg-lime text-night' : 'border-bone/40'}`}>
                {done ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
              </span>
              <span className={current ? 'text-lime' : ''}>{name}</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-bone/70">{t.chapterNotes[i]}</p>
          </li>
        );
      })}
    </ol>
  );
}
