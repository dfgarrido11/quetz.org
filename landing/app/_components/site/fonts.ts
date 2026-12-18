import { Fraunces, Inter } from 'next/font/google';

/** Display serif for headlines; Inter for everything you read. */
export const display = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  axes: ['opsz', 'SOFT'],
  variable: '--font-display',
});

export const body = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
});
