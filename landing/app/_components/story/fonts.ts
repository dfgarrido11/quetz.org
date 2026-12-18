import { IBM_Plex_Mono, Instrument_Serif, Inter_Tight } from 'next/font/google';

/** Instrument Serif for the big editorial lines; Inter Tight for reading and UI. */
export const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-display',
});

export const body = Inter_Tight({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
});


/** Field-book labels: plate numbers, captions, coordinates. */
export const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-mono',
});
