import type { Metadata } from 'next';
import DankeClient from './danke-client';

export const metadata: Metadata = {
  title: 'Danke',
  robots: { index: false, follow: false },
};

export default function DankePage() {
  return <DankeClient />;
}
