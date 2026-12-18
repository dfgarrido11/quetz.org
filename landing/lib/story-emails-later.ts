/**
 * The chapters that come later in the story, in DE / ES / EN:
 *   chapter 2 (who plants, where; 3 days after paying, while the tree waits) ·
 *   gift reminder (7 days after a gift that was not accepted) ·
 *   one year in the ground · goodbye when a subscription ends.
 * Same rules as story-emails.ts: only facts we can stand behind.
 */
import { sendEmail } from './email';
import { esc, layout, siteUrl, treeUrl, type Lang } from './story-emails';

const photo = (n: string) => `${siteUrl()}/zacapa/${n}-1200.jpg`;

export async function sendChapterTwo(a: { to: string; lang: Lang; name?: string | null; count: number; adoptionIds: string[] }): Promise<void> {
  const { lang } = a;
  const hi = a.name ? esc(a.name.split(' ')[0]) : '';
  const T = {
    de: {
      s: 'Kapitel 2: Wer deinen Baum pflanzt',
      k: 'Kapitel 2 · Wer und wo',
      t: '9.145 km von Düsseldorf.',
      p: [
        `${hi ? `Hallo ${hi}, s` : 'S'}o weit ist Zacapa von uns entfernt, im Osten Guatemalas: trockene Hügel, Flusstäler, viel Sonne.`,
        `Dort setzen Menschen, die in Zacapa leben, ${a.count > 1 ? 'deine Bäume' : 'deinen Baum'} in die Erde und kümmern sich danach um ${a.count > 1 ? 'sie' : 'ihn'}. Sie werden dafür bezahlt. Das ist der Kern von Quetz.`,
        `Wie es weitergeht: Sobald ${a.count > 1 ? 'ein Baum' : 'dein Baum'} gepflanzt ist, bekommst du eine E-Mail mit Foto und GPS-Punkt. Bis dahin steht ${a.count > 1 ? 'auf deiner Wald-Seite' : 'auf seiner Seite'} „wartet auf die Pflanzung“.`,
      ],
      c: a.count > 1 ? 'Meinen Wald ansehen' : 'Meinen Baum ansehen',
      f: 'Foto: Zacapa, Februar 2022, bei einem früheren Besuch. Es zeigt nicht deinen Baum.',
    },
    es: {
      s: 'Capítulo 2: quién planta tu árbol',
      k: 'Capítulo 2 · Quién y dónde',
      t: '9.145 km desde Düsseldorf.',
      p: [
        `${hi ? `Hola ${hi}, e` : 'E'}sa es la distancia hasta Zacapa, en el oriente de Guatemala: cerros secos, valles con río, mucho sol.`,
        `Allí, gente que vive en Zacapa planta ${a.count > 1 ? 'tus árboles' : 'tu árbol'} y ${a.count > 1 ? 'los' : 'lo'} cuida después. Cobran por ese trabajo. Eso es Quetz.`,
        `Lo que viene: cuando ${a.count > 1 ? 'un árbol' : 'tu árbol'} esté en la tierra, te llega un correo con foto y punto GPS. Hasta entonces, ${a.count > 1 ? 'en tu bosque' : 'en su página'} verás «esperando la siembra».`,
      ],
      c: a.count > 1 ? 'Ver mi bosque' : 'Ver mi árbol',
      f: 'Foto: Zacapa, febrero de 2022, de una visita anterior. No es tu árbol.',
    },
    en: {
      s: 'Chapter 2: who plants your tree',
      k: 'Chapter 2 · Who and where',
      t: '9,145 km from Düsseldorf.',
      p: [
        `${hi ? `Hi ${hi}, t` : 'T'}hat is how far Zacapa is, in eastern Guatemala: dry hills, river valleys, a lot of sun.`,
        `There, people who live in Zacapa put ${a.count > 1 ? 'your trees' : 'your tree'} in the ground and look after ${a.count > 1 ? 'them' : 'it'} afterwards. They are paid for that work. That is what Quetz is.`,
        `What comes next: once ${a.count > 1 ? 'a tree' : 'your tree'} is planted you get an email with a photo and its GPS point. Until then ${a.count > 1 ? 'your forest page' : 'its page'} says “waiting to be planted”.`,
      ],
      c: a.count > 1 ? 'See my forest' : 'See my tree',
      f: 'Photo: Zacapa, February 2022, from an earlier visit. It is not your tree.',
    },
  }[lang];
  const href = a.adoptionIds.length === 1 ? treeUrl(a.adoptionIds[0], lang) : `${siteUrl()}/mi-bosque`;
  await sendEmail(a.to, T.s, layout(lang, { kicker: T.k, title: T.t, paras: T.p, photoUrl: photo('farmer-field'), photoAlt: 'Zacapa', cta: { label: T.c, href }, footnote: T.f }));
}

export async function sendGiftReminder(a: { to: string; lang: Lang; recipientName: string; senderName: string; code: string }): Promise<void> {
  const { lang } = a;
  const T = {
    de: { s: `Dein Baum von ${a.senderName} wartet noch`, t: `${esc(a.recipientName)}, dein Baum wartet noch.`, p: [`${esc(a.senderName)} hat dir vor einer Woche einen Baum in Zacapa geschenkt. Er wird gepflanzt, sobald du das Geschenk annimmst. Das dauert eine Minute, du brauchst nur deine E-Mail-Adresse.`], c: 'Geschenk annehmen', f: 'Das ist die einzige Erinnerung, die wir schicken.' },
    es: { s: `Tu árbol de ${a.senderName} sigue esperando`, t: `${esc(a.recipientName)}, tu árbol sigue esperando.`, p: [`Hace una semana ${esc(a.senderName)} te regaló un árbol en Zacapa. Se planta en cuanto aceptes el regalo. Es un minuto y solo necesitas tu correo.`], c: 'Aceptar el regalo', f: 'Es el único recordatorio que enviamos.' },
    en: { s: `Your tree from ${a.senderName} is still waiting`, t: `${esc(a.recipientName)}, your tree is still waiting.`, p: [`A week ago ${esc(a.senderName)} gave you a tree in Zacapa. It gets planted as soon as you accept the gift. It takes a minute and all you need is your email address.`], c: 'Accept the gift', f: 'This is the only reminder we send.' },
  }[lang];
  await sendEmail(a.to, T.s, layout(lang, { kicker: 'Quetz', title: T.t, paras: T.p, photoUrl: photo('lonetree'), photoAlt: 'Zacapa', cta: { label: T.c, href: `${siteUrl()}/regalo/${a.code}?lang=${lang}` }, footnote: T.f }));
}

export async function sendAnniversary(a: { to: string; lang: Lang; adoptionId: string; photoUrl?: string | null; plantedAt: Date }): Promise<void> {
  const { lang } = a;
  const d = a.plantedAt.toLocaleDateString(lang === 'de' ? 'de-DE' : lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const T = {
    de: { s: 'Ein Jahr in der Erde', k: 'Kapitel 3 · Wächst', t: 'Ein Jahr in der Erde.', p: [`Am ${d} wurde dein Baum in Zacapa gepflanzt. Heute ist er ein Jahr alt.`, 'Auf seiner Seite findest du alle Bilder, die das Team geschickt hat, und den GPS-Punkt, an dem er steht.'], c: 'Meinen Baum ansehen', g: 'Wer soll als Nächstes einen bekommen? Einen Baum verschenken' },
    es: { s: 'Un año en la tierra', k: 'Capítulo 3 · Crece', t: 'Un año en la tierra.', p: [`El ${d} se plantó tu árbol en Zacapa. Hoy cumple un año.`, 'En su página están todas las fotos que ha mandado el equipo y el punto GPS donde está.'], c: 'Ver mi árbol', g: '¿A quién le toca uno? Regalar un árbol' },
    en: { s: 'One year in the ground', k: 'Chapter 3 · Growing', t: 'One year in the ground.', p: [`Your tree was planted in Zacapa on ${d}. Today it is one year old.`, 'Its page has every photo the team has sent and the GPS point where it stands.'], c: 'See my tree', g: 'Who should get one next? Give a tree' },
  }[lang];
  const img = a.photoUrl ? (a.photoUrl.startsWith('/') ? `${siteUrl()}${a.photoUrl}` : a.photoUrl) : photo('green');
  await sendEmail(a.to, T.s, layout(lang, { kicker: T.k, title: T.t, paras: T.p, photoUrl: img, photoAlt: '', cta: { label: T.c, href: treeUrl(a.adoptionId, lang) }, footnote: `<a href="${siteUrl()}/?lang=${lang}#verschenken" style="color:#7a6f5c">${esc(T.g)}</a>` }));
}

export async function sendFarewell(a: { to: string; lang: Lang; trees: number }): Promise<void> {
  const { lang } = a;
  const T = {
    de: { s: 'Danke für deine Bäume', t: 'Danke. Deine Bäume bleiben deine.', p: [`Dein Abo ist beendet, es wird nichts mehr abgebucht. ${a.trees > 0 ? `${a.trees === 1 ? 'Der Baum, den du bezahlt hast, bleibt' : `Die ${a.trees} Bäume, die du bezahlt hast, bleiben`} in deinem Wald, mit Seite, Fotos und GPS-Punkt.` : ''}`, 'Wenn du irgendwann wieder einsteigen willst, geht das mit einem Klick. Und wenn etwas nicht gepasst hat: antworte einfach auf diese E-Mail. Wir lesen jede.'], c: 'Meinen Wald ansehen' },
    es: { s: 'Gracias por tus árboles', t: 'Gracias. Tus árboles siguen siendo tuyos.', p: [`Tu suscripción ha terminado y no se cobrará nada más. ${a.trees > 0 ? `${a.trees === 1 ? 'El árbol que pagaste se queda' : `Los ${a.trees} árboles que pagaste se quedan`} en tu bosque, con su página, fotos y punto GPS.` : ''}`, 'Si algún día quieres volver, es un clic. Y si algo no te convenció, responde a este correo. Leemos todos.'], c: 'Ver mi bosque' },
    en: { s: 'Thank you for your trees', t: 'Thank you. Your trees stay yours.', p: [`Your subscription has ended and nothing more will be charged. ${a.trees > 0 ? `${a.trees === 1 ? 'The tree you paid for stays' : `The ${a.trees} trees you paid for stay`} in your forest, with their page, photos and GPS point.` : ''}`, 'If you ever want to come back, it is one click. And if something did not work for you, just reply to this email. We read every one.'], c: 'See my forest' },
  }[lang];
  await sendEmail(a.to, T.s, layout(lang, { kicker: 'Quetz', title: T.t, paras: T.p, photoUrl: photo('dry'), photoAlt: 'Zacapa', cta: { label: T.c, href: `${siteUrl()}/mi-bosque` } }));
}
