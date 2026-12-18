'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/lib/language-context';
import { PUBLISHED_TEAM } from '@/lib/team';

const TITLE: Record<string, string> = { de: 'Unser Team', en: 'Our team', es: 'Nuestro equipo' };

/** Renders only people who agreed to be shown (see lib/team.ts). Hidden with fewer than two. */
export default function TeamSection() {
  const { language, isRTL } = useLanguage();
  const reduce = useReducedMotion();
  if (PUBLISHED_TEAM.length < 2) return null;

  const lang = language === 'de' || language === 'en' ? language : 'es';
  const role = (m: (typeof PUBLISHED_TEAM)[number]) =>
    lang === 'de' ? m.roleDe : lang === 'en' ? m.roleEn : m.roleEs;

  return (
    <section id="equipo" className={`py-20 sm:py-24 bg-quetz-cream ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-12">{TITLE[lang] ?? TITLE.es}</h2>
        <div className="flex flex-wrap justify-center gap-10">
          {PUBLISHED_TEAM.map((m, i) => (
            <motion.figure
              key={m.id}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              whileHover={reduce ? undefined : { y: -6 }}
              className="w-56 rounded-2xl bg-white p-6 shadow-md"
            >
              <div className="relative mx-auto mb-4 h-24 w-24 overflow-hidden rounded-full bg-quetz-green/15 flex items-center justify-center">
                {m.photoUrl ? (
                  <Image src={m.photoUrl} alt={m.name} fill className="object-cover" sizes="96px" />
                ) : (
                  <span className="text-2xl font-bold text-quetz-green">
                    {m.name.split(' ').map((p) => p[0]).join('')}
                  </span>
                )}
              </div>
              <figcaption>
                <p className="font-bold text-gray-900">{m.name}</p>
                <p className="text-sm text-gray-600">{role(m)}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
