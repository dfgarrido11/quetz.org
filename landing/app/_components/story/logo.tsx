import { LOGO_WORD } from '@/lib/logo-paths';

type Props = { className?: string; tone?: 'dark' | 'light'; label?: string };

/**
 * Quetz logo (chosen by Daniel, 18.12.2026): a resplendent quetzal perched on a "Q"
 * drawn by its own tail feathers (illustration generated with Google Gemini), followed by
 * "uetz" in Instrument Serif outlines. Height is set via className (e.g. h-10).
 */
export function Logo({ className = 'h-10', tone = 'dark', label = 'Quetz' }: Props) {
  const word = tone === 'dark' ? '#F2EAD9' : '#0E0C09';
  return (
    <span className={`inline-flex items-center ${className}`} role="img" aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/quetz-emblem-sm.webp" alt="" className="h-full w-auto" width={314} height={344} />
      <svg viewBox="196 46 216 140" className="-ml-[0.05em] h-[44%] w-auto translate-y-[18%]" aria-hidden>
        <path d={LOGO_WORD} fill={word} />
      </svg>
    </span>
  );
}
