/**
 * Copy for the story-led home page (direction «Aus Staub wird Wald», 12/2026).
 *
 * Rules, same as lib/home-copy.ts: every sentence must be true and checkable.
 * - Photos: aerial and field photos taken in Zacapa in February 2022 (Quetz
 *   archive). The two hero slopes are two different places, not a before/after.
 * - People in photos: shown with their written consent (confirmed by the owner,
 *   18.12.2026). They are NOT named and NOT described as Quetz planters.
 * - Corredor Seco: the national drought strategy ENSG 2022–2030 lists Zacapa;
 *   the Motagua valley gets under 500 mm of rain a year
 *   (https://livinginguatemala.com/es/blog/corredor-seco-guatemala/).
 * - 9,145 km: great-circle distance Düsseldorf (51.23 N, 6.77 E) to
 *   Zacapa (14.97 N, 89.53 W).
 * Prices live in lib/plans.ts, the money split in lib/home-copy.ts.
 */

import type { HomeLang } from './home-copy';

const de = {
  skip: 'Zum Inhalt',
  hero: {
    a: 'Aus Staub',
    b: 'wird Wald.',
    lead: 'Zacapa, Guatemala. Trockene Hänge, auf denen Menschen von dort Bäume pflanzen und pflegen. Du suchst einen aus. Sie setzen ihn in die Erde. Du siehst ihn mit Foto und GPS-Punkt.',
    cta: 'Baum adoptieren',
    gift: 'Verschenken',
    from: 'Ein Baum ab 10 € einmalig · oder ab 5 € im Monat, jederzeit kündbar',
    capLeft: 'Hang bei Zacapa, trocken',
    capRight: 'Hang bei Zacapa, bewaldet',
    capNote: 'Zwei Orte, keine Vorher-nachher-Montage · Luftbilder Feb. 2022',
    scroll: 'Scrollen',
    distance: '9.145 km von Düsseldorf',
  },
  ch1: {
    n: '01',
    kicker: 'Der Boden',
    title: 'Hier regnet es selten.',
    body: 'Zacapa liegt im Trockenkorridor Guatemalas. Im Tal des Motagua fallen weniger als 500 Millimeter Regen im Jahr. Was hier wächst, wächst langsam. Deshalb pflanzen wir Arten, die das aushalten, und kümmern uns um sie, bis sie es allein schaffen.',
    cap: 'Totholz auf einem Feld bei Zacapa · Feb. 2022',
    source: 'Quelle: livinginguatemala.com, nach der Nationalen Dürrestrategie Guatemalas (ENSG 2022–2030)',
  },
  ch2: {
    n: '02',
    kicker: 'Die Menschen',
    title: 'Gepflanzt wird von Menschen, die hier leben.',
    body: 'Pflanzen und Pflegen ist bezahlte Arbeit: Dein Beitrag bezahlt Tageslöhne, Setzlinge und Material vor Ort.',
    portraits: 'Menschen aus Zacapa · Feb. 2022 · gezeigt mit ihrer Einwilligung',
    plantings: 'Echte Pflanzungen aus Adoptionen',
    alts: {
      hat: 'Ein Mann mit Strohhut lächelt in die Kamera, hinter ihm ein Holzgatter',
      cap: 'Ein älterer Mann mit Schirmmütze vor bewaldeten Hängen',
      field: 'Ein Mann im karierten Hemd steht auf einem Hügel über dem Tal',
      young: 'Ein junger Mann mit Baseballkappe zwischen Kiefern',
    },
  },
  ch3: {
    n: '03',
    kicker: 'Der Weg',
    title: 'Du klickst in Düsseldorf.',
    title2: 'Dein Baum wächst in Zacapa.',
    from: 'Düsseldorf',
    to: 'Zacapa',
    km: 'Kilometer, Luftlinie',
    credit: 'Satellitenbild: Sentinel-2 cloudless 2016 von EOX, mit Copernicus-Daten, CC BY 4.0 · Letztes Bild: Drohnenfoto, Zacapa 2022',
    clock: 'Jetzt in Zacapa',
    body: 'Du bekommst eine Urkunde und eine Seite für deinen Baum, mit Fotos und GPS-Position.',
  },
  plates: {
    kicker: 'Tafeln',
    title: 'Such dir aus, wie viel Wald.',
    monthly: 'Jeden Monat',
    once: 'Einmalig',
    plate: 'Tafel',
    from: 'ab',
    perMonth: 'im Monat',
    choose: 'Auswählen',
    trees: (n: number) => (n === 1 ? '1 Baum pro Monat' : `${n} Bäume pro Monat`),
    lead: 'Jeden Monat pflanzt das Team in Zacapa neue Bäume für dich. Oder du zahlst einmal für einen einzelnen Baum.',
    perTree: (eur: string) => `${eur} pro Baum`,
    year: (n: number) => `nach 12 Monaten: ${n} Bäume`,
    incTitle: 'Bei jedem Baum dabei',
    inc: ['Urkunde mit deinem Namen oder dem der beschenkten Person', 'E-Mail mit Foto und GPS-Punkt, sobald er gepflanzt ist', 'Eine eigene Seite für den Baum in „Mein Wald“'],
    onceLead: 'Du zahlst einmal und bekommst einen Baum, gut geeignet als Geschenk.',
    caps: ['Kiefernhang', 'Frucht am Zweig', 'Zitrus im Licht'],
  },
  ai: 'Animiert mit KI aus einem echten Foto',
};

type StoryCopy = typeof de;

const es: StoryCopy = {
  skip: 'Ir al contenido',
  hero: {
    a: 'Del polvo',
    b: 'nace el bosque.',
    lead: 'Zacapa, Guatemala. Laderas secas donde gente de allí planta y cuida árboles. Tú eliges uno. Ellos lo ponen en la tierra. Tú lo ves con foto y punto GPS.',
    cta: 'Adoptar un árbol',
    gift: 'Regalar',
    from: 'Un árbol desde 10 € una vez · o desde 5 € al mes, cancelas cuando quieras',
    capLeft: 'Ladera en Zacapa, seca',
    capRight: 'Ladera en Zacapa, con bosque',
    capNote: 'Dos lugares, no es un antes y después · fotos aéreas, feb. 2022',
    scroll: 'Desliza',
    distance: '9.145 km desde Düsseldorf',
  },
  ch1: {
    n: '01',
    kicker: 'La tierra',
    title: 'Aquí casi no llueve.',
    body: 'Zacapa está en el Corredor Seco de Guatemala. En el valle del Motagua caen menos de 500 milímetros de lluvia al año. Lo que crece aquí, crece despacio. Por eso plantamos especies que lo aguantan y las cuidamos hasta que se valen solas.',
    cap: 'Madera muerta en un campo de Zacapa · feb. 2022',
    source: 'Fuente: livinginguatemala.com, según la Estrategia Nacional contra la Sequía (ENSG 2022–2030)',
  },
  ch2: {
    n: '02',
    kicker: 'La gente',
    title: 'Planta gente que vive aquí.',
    body: 'Plantar y cuidar es trabajo pagado: tu aporte paga jornales, plantas y material allí.',
    portraits: 'Gente de Zacapa · feb. 2022 · con su consentimiento',
    plantings: 'Siembras reales de adopciones',
    alts: {
      hat: 'Un hombre con sombrero de paja sonríe a la cámara, detrás una cerca de madera',
      cap: 'Un hombre mayor con gorra frente a laderas con bosque',
      field: 'Un hombre con camisa a cuadros de pie en un cerro sobre el valle',
      young: 'Un joven con gorra entre pinos',
    },
  },
  ch3: {
    n: '03',
    kicker: 'El camino',
    title: 'Tú haces clic en Düsseldorf.',
    title2: 'Tu árbol crece en Zacapa.',
    from: 'Düsseldorf',
    to: 'Zacapa',
    km: 'kilómetros en línea recta',
    credit: 'Imagen de satélite: Sentinel-2 cloudless 2016 de EOX, con datos Copernicus, CC BY 4.0 · Última imagen: foto de dron, Zacapa 2022',
    clock: 'Ahora en Zacapa',
    body: 'Recibes un certificado y una página de tu árbol, con fotos y su posición GPS.',
  },
  plates: {
    kicker: 'Láminas',
    title: 'Elige cuánto bosque.',
    monthly: 'Cada mes',
    once: 'Una vez',
    plate: 'Lámina',
    from: 'desde',
    perMonth: 'al mes',
    choose: 'Elegir',
    trees: (n: number) => (n === 1 ? '1 árbol al mes' : `${n} árboles al mes`),
    lead: 'Cada mes el equipo en Zacapa planta árboles nuevos para ti. O pagas una vez por un solo árbol.',
    perTree: (eur: string) => `${eur} por árbol`,
    year: (n: number) => `en 12 meses: ${n} árboles`,
    incTitle: 'Con cada árbol',
    inc: ['Certificado con tu nombre o el de quien lo recibe', 'Correo con foto y punto GPS cuando esté plantado', 'Su propia página en «Mi bosque»'],
    onceLead: 'Pagas una vez y recibes un árbol, muy bueno para regalar.',
    caps: ['Ladera de pinos', 'Fruto en la rama', 'Cítrico a contraluz'],
  },
  ai: 'Animado con IA a partir de una foto real',
};

const en: StoryCopy = {
  skip: 'Skip to content',
  hero: {
    a: 'From dust',
    b: 'grows a forest.',
    lead: 'Zacapa, Guatemala. Dry slopes where people from there plant trees and look after them. You pick one. They put it in the ground. You see it, with a photo and a GPS point.',
    cta: 'Adopt a tree',
    gift: 'Give as a gift',
    from: 'One tree from €10, once · or from €5 a month, cancel any time',
    capLeft: 'Slope near Zacapa, dry',
    capRight: 'Slope near Zacapa, forested',
    capNote: 'Two places, not a before and after · aerial photos, Feb 2022',
    scroll: 'Scroll',
    distance: '9,145 km from Düsseldorf',
  },
  ch1: {
    n: '01',
    kicker: 'The ground',
    title: 'It rarely rains here.',
    body: 'Zacapa lies in Guatemala’s Dry Corridor. The Motagua valley gets less than 500 millimetres of rain a year. Whatever grows here grows slowly. So we plant species that can take it, and look after them until they manage on their own.',
    cap: 'Dead wood in a field near Zacapa · Feb 2022',
    source: 'Source: livinginguatemala.com, citing Guatemala’s national drought strategy (ENSG 2022–2030)',
  },
  ch2: {
    n: '02',
    kicker: 'The people',
    title: 'The planting is done by people who live here.',
    body: 'Planting and tending is paid work: your contribution pays day wages, seedlings and materials on site.',
    portraits: 'People from Zacapa · Feb 2022 · shown with their consent',
    plantings: 'Real plantings from adoptions',
    alts: {
      hat: 'A man in a straw hat smiles at the camera, a wooden fence behind him',
      cap: 'An older man in a cap in front of forested slopes',
      field: 'A man in a checked shirt standing on a hill above the valley',
      young: 'A young man in a baseball cap among pine trees',
    },
  },
  ch3: {
    n: '03',
    kicker: 'The way',
    title: 'You click in Düsseldorf.',
    title2: 'Your tree grows in Zacapa.',
    from: 'Düsseldorf',
    to: 'Zacapa',
    km: 'kilometres as the crow flies',
    credit: 'Satellite imagery: Sentinel-2 cloudless 2016 by EOX, contains Copernicus data, CC BY 4.0 · Final shot: drone photo, Zacapa 2022',
    clock: 'Now in Zacapa',
    body: 'You get a certificate and a page for your tree, with photos and its GPS position.',
  },
  plates: {
    kicker: 'Plates',
    title: 'Choose how much forest.',
    monthly: 'Every month',
    once: 'Once',
    plate: 'Plate',
    from: 'from',
    perMonth: 'a month',
    choose: 'Choose',
    trees: (n: number) => (n === 1 ? '1 tree a month' : `${n} trees a month`),
    lead: 'Every month the team in Zacapa plants new trees for you. Or pay once for a single tree.',
    perTree: (eur: string) => `${eur} per tree`,
    year: (n: number) => `after 12 months: ${n} trees`,
    incTitle: 'With every tree',
    inc: ['A certificate with your name or the recipient’s', 'An email with a photo and GPS point once it is planted', 'Its own page in “My forest”'],
    onceLead: 'You pay once and get one tree, which makes a good gift.',
    caps: ['Pine slope', 'Fruit on the branch', 'Citrus against the light'],
  },
  ai: 'Animated with AI from a real photo',
};

export const STORY_COPY: Record<HomeLang, StoryCopy> = { de, es, en };
export type { StoryCopy };
