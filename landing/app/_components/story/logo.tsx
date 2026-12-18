import { LOGO_FEATHER, LOGO_VEIN, LOGO_VIEWBOX, LOGO_WORD } from '@/lib/logo-paths';

type Props = { className?: string; tone?: 'dark' | 'light'; label?: string };

/** Quetz logo as inline SVG: feather mark + "quetz" outlines. `dark` = for dark backgrounds. */
export function Logo({ className, tone = 'dark', label = 'quetz' }: Props) {
  const word = tone === 'dark' ? '#F2EAD9' : '#0E0C09';
  const feather = tone === 'dark' ? '#C9E27A' : '#2F5D3A';
  const vein = tone === 'dark' ? '#0E0C09' : '#F2EAD9';
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} role="img" aria-label={label}>
      <path d={LOGO_FEATHER} fill={feather} />
      <path d={LOGO_VEIN} stroke={vein} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <path d={LOGO_WORD} fill={word} />
    </svg>
  );
}
