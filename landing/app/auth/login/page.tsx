'use client';

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/lib/language-context';
import { toHomeLang } from '@/lib/home-copy';
import { JOURNEY } from '@/lib/journey-copy';
import StoryPage from '../../_components/story/story-page';

function safeRedirect(v: string | null): string {
  return v && v.startsWith('/') && !v.startsWith('//') ? v : '/mi-bosque';
}

function Inner() {
  const { language } = useLanguage();
  const t = JOURNEY[toHomeLang(language)].login;
  const params = useSearchParams();
  const callbackUrl = safeRedirect(params.get('redirect') ?? params.get('callbackUrl'));
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>(params.get('error') ? 'error' : 'idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    const r = await signIn('email', { email: email.trim().toLowerCase(), callbackUrl, redirect: false });
    setState(r?.ok && !r.error ? 'sent' : 'error');
  };

  return (
    <section className="mx-auto max-w-xl px-5 pb-28 pt-8 sm:px-10">
      <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-lime">{t.kicker}</p>
      <h1 className="mt-5 font-display text-[clamp(2.6rem,6vw,4.6rem)] font-normal leading-[0.95]">{t.title}</h1>
      <p className="mt-6 text-lg leading-relaxed text-bone/80">{t.body}</p>
      {state === 'sent' ? (
        <p className="mt-10 rounded-[4px] border border-lime/50 p-5 text-lg" role="status">{t.sent}</p>
      ) : (
        <form onSubmit={submit} className="mt-10 flex flex-col gap-4">
          <label htmlFor="email" className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-bone/70">{t.email}</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-[56px] rounded-full border border-bone/40 bg-transparent px-6 text-lg text-bone outline-none placeholder:text-bone/40 focus:border-lime" />
          <button type="submit" disabled={state === 'sending'} className="story-cta justify-center disabled:opacity-60">{t.send} →</button>
          {state === 'error' && <p className="text-maize" role="alert">{t.error}</p>}
        </form>
      )}
    </section>
  );
}

export default function LoginPage() {
  return (
    <StoryPage>
      <Suspense>
        <Inner />
      </Suspense>
    </StoryPage>
  );
}
