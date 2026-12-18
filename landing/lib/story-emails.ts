/**
 * Every email of the customer story, in DE / ES / EN, one look.
 *
 *   magic link · welcome (tree reserved) · monthly trees · gift to recipient ·
 *   gift confirmation to buyer · tree planted · update from Zacapa
 *
 * Rules (Daniel, Dec 2026): only real facts. No CO₂ promises, no school figures,
 * no farm name, no invented timings. Photos and GPS are only shown once they exist.
 */
import { sendEmail } from './email';

export type Lang = 'de' | 'es' | 'en';

export function toLang(v: string | null | undefined): Lang {
  const l = (v ?? '').slice(0, 2).toLowerCase();
  return l === 'es' || l === 'en' ? l : 'de';
}

export function siteUrl(): string {
  return (process.env.NEXTAUTH_URL || 'https://quetz.org').replace(/\/$/, '');
}

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/* ------------------------------------------------------------------ layout */

interface Block {
  kicker?: string;
  title: string;
  paras: string[]; // already escaped / trusted HTML fragments
  photoUrl?: string;
  photoAlt?: string;
  cta?: { label: string; href: string };
  footnote?: string;
}

const FOOT: Record<Lang, string> = {
  de: 'Quetz · Bäume in Zacapa, Guatemala, gepflanzt von Menschen, die dort leben.',
  es: 'Quetz · Árboles en Zacapa, Guatemala, plantados por gente que vive allí.',
  en: 'Quetz · Trees in Zacapa, Guatemala, planted by people who live there.',
};

export function layout(lang: Lang, b: Block): string {
  const base = siteUrl();
  const photo = b.photoUrl
    ? `<tr><td style="padding:0 0 24px"><img src="${esc(b.photoUrl)}" alt="${esc(b.photoAlt ?? '')}" width="520" style="display:block;width:100%;max-width:520px;height:auto;border:0"></td></tr>`
    : '';
  const cta = b.cta
    ? `<tr><td style="padding:8px 0 28px"><a href="${esc(b.cta.href)}" style="display:inline-block;background:#0E0C09;color:#F2EAD9;text-decoration:none;font:600 15px/1 Helvetica,Arial,sans-serif;padding:16px 26px;border-radius:999px">${esc(b.cta.label)} →</a></td></tr>`
    : '';
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:#F2EAD9">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2EAD9"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="background:#0E0C09;padding:22px 20px;border-radius:18px 18px 0 0">
  <a href="${base}" style="text-decoration:none"><img src="${base}/brand/quetz-emblem-email.png" alt="Quetz" width="44" height="48" style="vertical-align:middle;border:0"><span style="vertical-align:middle;font:400 26px/1 Georgia,'Times New Roman',serif;color:#F2EAD9;margin-left:2px">uetz</span></a>
</td></tr>
<tr><td style="background:#FBF7EE;padding:32px 20px 8px;border-radius:0 0 18px 18px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${b.kicker ? `<tr><td style="font:500 11px/1.4 'Courier New',monospace;letter-spacing:.14em;text-transform:uppercase;color:#7a6f5c;padding-bottom:10px">${esc(b.kicker)}</td></tr>` : ''}
<tr><td style="font:400 32px/1.1 Georgia,'Times New Roman',serif;color:#0E0C09;padding-bottom:18px">${esc(b.title)}</td></tr>
${photo}
${b.paras.map((p) => `<tr><td style="font:400 16px/1.6 Helvetica,Arial,sans-serif;color:#2b261d;padding-bottom:14px">${p}</td></tr>`).join('')}
${cta}
${b.footnote ? `<tr><td style="font:400 13px/1.5 Helvetica,Arial,sans-serif;color:#7a6f5c;padding-bottom:24px">${b.footnote}</td></tr>` : ''}
</table></td></tr>
<tr><td style="font:400 12px/1.5 Helvetica,Arial,sans-serif;color:#7a6f5c;padding:18px 8px;text-align:center">${esc(FOOT[lang])}<br><a href="${base}" style="color:#7a6f5c">quetz.org</a></td></tr>
</table></td></tr></table></body></html>`;
}

/* -------------------------------------------------------------- helpers */

export function speciesName(species: string | null | undefined, lang: Lang): string {
  const n: Record<string, [string, string, string]> = {
    pino: ['Kiefer', 'Pino', 'Pine'],
    cipres: ['Zypresse', 'Ciprés', 'Cypress'],
    aguacate: ['Avocado', 'Aguacate', 'Avocado'],
    cafe: ['Kaffee', 'Café', 'Coffee'],
    caoba: ['Mahagoni', 'Caoba', 'Mahogany'],
    cedro: ['Zeder', 'Cedro', 'Cedar'],
    limon: ['Zitrone', 'Limón', 'Lemon'],
    naranja: ['Orange', 'Naranja', 'Orange'],
    mango: ['Mango', 'Mango', 'Mango'],
  };
  const i = lang === 'de' ? 0 : lang === 'es' ? 1 : 2;
  if (!species) return ['Baum', 'árbol', 'tree'][i];
  return n[species]?.[i] ?? species.charAt(0).toUpperCase() + species.slice(1);
}

export function treeUrl(adoptionId: string, lang: Lang): string {
  return `${siteUrl()}/baum/${adoptionId}?lang=${lang}`;
}

/* ---------------------------------------------------------------- emails */

export async function sendMagicLink(email: string, url: string): Promise<void> {
  // We do not know the language here: one short trilingual mail.
  const html = layout('de', {
    kicker: 'Anmelden · Entrar · Sign in',
    title: 'Dein Wald wartet.',
    paras: [
      'Klick auf den Knopf, um dich bei Quetz anzumelden. Der Link gilt eine Stunde.',
      'Pulsa el botón para entrar en Quetz. El enlace vale una hora.',
      'Tap the button to sign in to Quetz. The link is valid for one hour.',
    ],
    cta: { label: 'Mein Wald · Mi bosque · My forest', href: url },
    footnote: 'Du hast das nicht angefordert? Dann ignoriere diese E-Mail. · ¿No lo pediste? Ignora este correo. · Didn’t ask for this? Ignore this email.',
  });
  await sendEmail(email, 'Quetz: dein Anmelde-Link · tu enlace · your sign-in link', html, 'Quetz <hola@quetz.org>');
}

interface WelcomeArgs {
  to: string;
  name?: string | null;
  lang: Lang;
  adoptionIds: string[];
  species?: string | null;
  monthly?: { treesPerMonth: number; planName: string } | null;
}

export async function sendWelcome(a: WelcomeArgs): Promise<void> {
  const { lang } = a;
  const n = a.adoptionIds.length;
  const sp = speciesName(a.species, lang);
  const hi = a.name ? esc(a.name.split(' ')[0]) : '';
  const T = {
    de: {
      subject: n > 1 ? `Deine ${n} Bäume in Zacapa` : 'Dein Baum in Zacapa',
      kicker: 'Kapitel 1 · Der Anfang',
      title: n > 1 ? `${n} Bäume. Sie gehören dir.` : 'Dieser Baum gehört dir.',
      p1: `${hi ? `Hallo ${hi}, d` : 'D'}anke. Deine Zahlung ist angekommen${a.monthly ? `, und jeden Monat kommen ${a.monthly.treesPerMonth === 1 ? 'ein Baum' : `${a.monthly.treesPerMonth} Bäume`} dazu` : ''}.`,
      p2: a.species ? `Art: <b>${esc(sp)}</b>.` : 'Welche Art in die Erde kommt, entscheidet das Team vor Ort nach Jahreszeit und Boden. Du siehst es auf deiner Baum-Seite.',
      p3: 'Menschen aus Zacapa setzen deinen Baum und kümmern sich um ihn. Sie werden dafür bezahlt. Sobald er in der Erde ist, bekommst du eine E-Mail mit Foto und GPS-Punkt.',
      cta: n > 1 ? 'Meinen Wald ansehen' : 'Meinen Baum ansehen',
      foot: 'Monatlich kündbar, mit einem Klick in deinem Wald. Fragen? Antworte einfach auf diese E-Mail.',
    },
    es: {
      subject: n > 1 ? `Tus ${n} árboles en Zacapa` : 'Tu árbol en Zacapa',
      kicker: 'Capítulo 1 · El comienzo',
      title: n > 1 ? `${n} árboles. Son tuyos.` : 'Este árbol es tuyo.',
      p1: `${hi ? `Hola ${hi}, g` : 'G'}racias. Tu pago ha llegado${a.monthly ? `, y cada mes se suma${a.monthly.treesPerMonth === 1 ? ' un árbol' : `n ${a.monthly.treesPerMonth} árboles`}` : ''}.`,
      p2: a.species ? `Especie: <b>${esc(sp)}</b>.` : 'Qué especie se planta lo decide el equipo de allí según la época y el suelo. Lo verás en la página de tu árbol.',
      p3: 'Gente de Zacapa planta tu árbol y lo cuida. Cobran por ello. Cuando esté en la tierra, te llega un correo con foto y punto GPS.',
      cta: n > 1 ? 'Ver mi bosque' : 'Ver mi árbol',
      foot: 'Se cancela cuando quieras, con un clic en tu bosque. ¿Preguntas? Responde a este correo.',
    },
    en: {
      subject: n > 1 ? `Your ${n} trees in Zacapa` : 'Your tree in Zacapa',
      kicker: 'Chapter 1 · The beginning',
      title: n > 1 ? `${n} trees. They are yours.` : 'This tree is yours.',
      p1: `${hi ? `Hi ${hi}, t` : 'T'}hank you. Your payment arrived${a.monthly ? `, and every month ${a.monthly.treesPerMonth === 1 ? 'one more tree is added' : `${a.monthly.treesPerMonth} more trees are added`}` : ''}.`,
      p2: a.species ? `Species: <b>${esc(sp)}</b>.` : 'The team there chooses the species by season and soil. You will see it on your tree page.',
      p3: 'People from Zacapa plant your tree and look after it. They are paid for it. Once it is in the ground you get an email with a photo and its GPS point.',
      cta: n > 1 ? 'See my forest' : 'See my tree',
      foot: 'Cancel any month with one click in your forest. Questions? Just reply to this email.',
    },
  }[lang];
  const href = n === 1 ? treeUrl(a.adoptionIds[0], lang) : `${siteUrl()}/mi-bosque`;
  await sendEmail(
    a.to,
    T.subject,
    layout(lang, {
      kicker: T.kicker,
      title: T.title,
      paras: [T.p1, T.p2, T.p3],
      photoUrl: `${siteUrl()}/zacapa/canopy-1200.jpg`,
      photoAlt: 'Zacapa',
      cta: { label: T.cta, href },
      footnote: T.foot,
    })
  );
}

export async function sendMonthlyTrees(a: { to: string; lang: Lang; count: number; total: number }): Promise<void> {
  const { lang } = a;
  const T = {
    de: { s: `Diesen Monat: ${a.count} ${a.count === 1 ? 'neuer Baum' : 'neue Bäume'}`, t: `${a.count === 1 ? 'Ein neuer Baum' : `${a.count} neue Bäume`} für deinen Wald.`, p: `Dein Monatsbeitrag ist angekommen. Dein Wald hat jetzt ${a.total} ${a.total === 1 ? 'Baum' : 'Bäume'}. Die neuen pflanzen wir als Nächstes; Foto und GPS kommen, sobald sie in der Erde sind.`, c: 'Meinen Wald ansehen' },
    es: { s: `Este mes: ${a.count} ${a.count === 1 ? 'árbol nuevo' : 'árboles nuevos'}`, t: `${a.count === 1 ? 'Un árbol nuevo' : `${a.count} árboles nuevos`} para tu bosque.`, p: `Ha llegado tu aportación del mes. Tu bosque ya tiene ${a.total} ${a.total === 1 ? 'árbol' : 'árboles'}. Los nuevos son los siguientes en plantarse; la foto y el GPS llegan cuando estén en la tierra.`, c: 'Ver mi bosque' },
    en: { s: `This month: ${a.count} new ${a.count === 1 ? 'tree' : 'trees'}`, t: `${a.count === 1 ? 'A new tree' : `${a.count} new trees`} for your forest.`, p: `Your monthly contribution arrived. Your forest now has ${a.total} ${a.total === 1 ? 'tree' : 'trees'}. The new ones are planted next; photo and GPS follow once they are in the ground.`, c: 'See my forest' },
  }[lang];
  await sendEmail(a.to, T.s, layout(lang, { kicker: 'Quetz', title: T.t, paras: [T.p], cta: { label: T.c, href: `${siteUrl()}/mi-bosque` } }));
}

export async function sendGiftToRecipient(a: {
  to: string;
  recipientName: string;
  senderName: string;
  message?: string | null;
  lang: Lang;
  code: string;
  species?: string | null;
  quantity: number;
}): Promise<void> {
  const { lang } = a;
  const sp = speciesName(a.species, lang);
  const T = {
    de: { s: `${a.senderName} schenkt dir einen Baum`, k: 'Ein Geschenk', t: `${esc(a.recipientName)}, in Zacapa wächst bald ${a.quantity > 1 ? `ein Stück Wald` : 'ein Baum'} für dich.`, p1: `${esc(a.senderName)} hat dir ${a.quantity > 1 ? `${a.quantity} Bäume` : `einen Baum (${esc(sp)})`} in Guatemala geschenkt.`, p2: 'Nimm das Geschenk an, dann pflanzen Menschen aus Zacapa ihn und du bekommst Foto und GPS-Punkt, sobald er in der Erde ist.', c: 'Geschenk annehmen', m: 'Nachricht' },
    es: { s: `${a.senderName} te regala un árbol`, k: 'Un regalo', t: `${esc(a.recipientName)}, en Zacapa va a crecer ${a.quantity > 1 ? 'un trocito de bosque' : 'un árbol'} para ti.`, p1: `${esc(a.senderName)} te ha regalado ${a.quantity > 1 ? `${a.quantity} árboles` : `un árbol (${esc(sp)})`} en Guatemala.`, p2: 'Acepta el regalo y gente de Zacapa lo plantará. Recibirás la foto y el punto GPS cuando esté en la tierra.', c: 'Aceptar el regalo', m: 'Mensaje' },
    en: { s: `${a.senderName} gave you a tree`, k: 'A gift', t: `${esc(a.recipientName)}, ${a.quantity > 1 ? 'a piece of forest' : 'a tree'} will grow for you in Zacapa.`, p1: `${esc(a.senderName)} gave you ${a.quantity > 1 ? `${a.quantity} trees` : `a tree (${esc(sp)})`} in Guatemala.`, p2: 'Accept the gift and people from Zacapa will plant it. You get a photo and its GPS point once it is in the ground.', c: 'Accept the gift', m: 'Message' },
  }[lang];
  const paras = [T.p1];
  if (a.message) paras.push(`<i>«${esc(a.message)}»</i>`);
  paras.push(T.p2);
  await sendEmail(a.to, T.s, layout(lang, { kicker: T.k, title: T.t, paras, photoUrl: `${siteUrl()}/zacapa/shoot-1200.jpg`, photoAlt: 'Zacapa', cta: { label: T.c, href: `${siteUrl()}/regalo/${a.code}?lang=${lang}` } }));
}

export async function sendGiftConfirmation(a: { to: string; lang: Lang; recipientName: string; recipientEmail: string; code: string }): Promise<void> {
  const { lang } = a;
  const T = {
    de: { s: 'Dein Baum-Geschenk ist unterwegs', t: 'Geschenk verschickt.', p: `Wir haben ${esc(a.recipientName)} (${esc(a.recipientEmail)}) eben eine E-Mail mit dem Geschenk geschickt. Falls sie nicht ankommt, kannst du diesen Link weitergeben:`, f: 'Der Link funktioniert einmal. Wer ihn annimmt, bekommt den Baum.' },
    es: { s: 'Tu árbol regalo va de camino', t: 'Regalo enviado.', p: `Acabamos de mandar el regalo a ${esc(a.recipientName)} (${esc(a.recipientEmail)}). Si no le llega, puedes pasarle este enlace:`, f: 'El enlace se usa una vez. Quien lo acepte, recibe el árbol.' },
    en: { s: 'Your tree gift is on its way', t: 'Gift sent.', p: `We just emailed the gift to ${esc(a.recipientName)} (${esc(a.recipientEmail)}). If it doesn’t arrive, you can pass on this link:`, f: 'The link works once. Whoever accepts it gets the tree.' },
  }[lang];
  const link = `${siteUrl()}/regalo/${a.code}?lang=${lang}`;
  await sendEmail(a.to, T.s, layout(lang, { kicker: 'Quetz', title: T.t, paras: [T.p, `<a href="${esc(link)}" style="color:#A44D1C">${esc(link)}</a>`], footnote: T.f }));
}

export async function sendTreeUpdate(a: {
  to: string;
  lang: Lang;
  adoptionId: string;
  kind: 'planted' | 'update';
  species?: string | null;
  note?: string | null;
  photoUrl?: string | null;
  lat?: number | null;
  lng?: number | null;
}): Promise<void> {
  const { lang } = a;
  const sp = speciesName(a.species, lang);
  const gps = a.lat != null && a.lng != null ? `${a.lat.toFixed(5)}, ${a.lng.toFixed(5)}` : null;
  const T = {
    de: a.kind === 'planted'
      ? { s: 'Dein Baum ist in der Erde', k: 'Kapitel 2 · Gepflanzt', t: `Deine ${esc(sp)} steht.`, p: 'Heute wurde dein Baum in Zacapa gepflanzt.', g: 'GPS-Punkt', c: 'Meinen Baum ansehen' }
      : { s: 'Neues von deinem Baum', k: 'Aus Zacapa', t: 'Neues von deinem Baum.', p: '', g: 'GPS-Punkt', c: 'Alle Bilder ansehen' },
    es: a.kind === 'planted'
      ? { s: 'Tu árbol ya está en la tierra', k: 'Capítulo 2 · Plantado', t: `Tu ${esc(sp.toLowerCase())} ya está plantado.`, p: 'Hoy se ha plantado tu árbol en Zacapa.', g: 'Punto GPS', c: 'Ver mi árbol' }
      : { s: 'Novedades de tu árbol', k: 'Desde Zacapa', t: 'Novedades de tu árbol.', p: '', g: 'Punto GPS', c: 'Ver todas las fotos' },
    en: a.kind === 'planted'
      ? { s: 'Your tree is in the ground', k: 'Chapter 2 · Planted', t: `Your ${esc(sp.toLowerCase())} is planted.`, p: 'Today your tree was planted in Zacapa.', g: 'GPS point', c: 'See my tree' }
      : { s: 'News from your tree', k: 'From Zacapa', t: 'News from your tree.', p: '', g: 'GPS point', c: 'See all photos' },
  }[lang];
  const paras: string[] = [];
  if (T.p) paras.push(T.p);
  if (a.note) paras.push(esc(a.note));
  if (gps) paras.push(`${T.g}: <a href="https://maps.google.com/?q=${gps.replace(' ', '')}" style="color:#A44D1C">${gps}</a>`);
  await sendEmail(a.to, T.s, layout(lang, { kicker: T.k, title: T.t, paras, photoUrl: a.photoUrl ? (a.photoUrl.startsWith("/") ? `${siteUrl()}${a.photoUrl}` : a.photoUrl) : undefined, photoAlt: sp, cta: { label: T.c, href: treeUrl(a.adoptionId, lang) } }));
}
