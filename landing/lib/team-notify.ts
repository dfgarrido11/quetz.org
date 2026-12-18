// Tells the planting team in Zacapa about every purchase.
// Only what they need to plant: what, how many, for whom (first name) and the dedication.
// Never an email address, an amount or anything about the payment.

import { speciesName } from './story-emails';

export type PlantingOrder = {
  kind: 'one-off' | 'subscription' | 'renewal' | 'gift';
  quantity: number;
  species: (string | null)[]; // one entry per tree, null = team chooses
  forName?: string | null; // whose tree it is (first name only)
  dedication?: string | null;
  ref: string; // short reference to find the trees in the admin panel
};

const KIND: Record<PlantingOrder['kind'], string> = {
  'one-off': 'Compra',
  subscription: 'Suscripción nueva (1.er mes)',
  renewal: 'Suscripción, mes nuevo',
  gift: 'Regalo',
};

export function firstName(full?: string | null): string | null {
  const f = (full ?? '').trim().split(/\s+/)[0];
  return f ? f.slice(0, 40) : null;
}

function clean(s: string, max: number): string {
  return s.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function formatOrder(o: PlantingOrder): string {
  const counts = new Map<string, number>();
  for (const s of o.species) {
    const k = s ? speciesName(s, 'es') : 'a elegir por el equipo';
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const lines = [
    `🌱 ${KIND[o.kind]}: ${o.quantity} ${o.quantity === 1 ? 'árbol' : 'árboles'} por plantar`,
    ...Array.from(counts, ([k, n]) => `• ${n} × ${k}`),
  ];
  if (o.forName) lines.push(`Para: ${clean(o.forName, 40)}`);
  if (o.dedication) lines.push(`Dedicatoria: «${clean(o.dedication, 300)}»`);
  lines.push(`Ref.: ${o.ref.slice(-8)}`);
  return lines.join('\n');
}

async function postJson(url: string, body: unknown): Promise<void> {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`${new URL(url).host} ${r.status}`);
}

/** Sends to every configured channel. Never throws: a failed notice must not fail the purchase. */
export async function notifyTeam(o: PlantingOrder): Promise<{ sent: string[]; failed: string[] }> {
  const text = formatOrder(o);
  const sent: string[] = [];
  const failed: string[] = [];
  const jobs: [string, () => Promise<void>][] = [];

  const tgToken = process.env.TEAM_TELEGRAM_BOT_TOKEN;
  const tgChat = process.env.TEAM_TELEGRAM_CHAT_ID;
  if (tgToken && tgChat) {
    jobs.push(['telegram', () => postJson(`https://api.telegram.org/bot${tgToken}/sendMessage`, { chat_id: tgChat, text, disable_web_page_preview: true })]);
  }
  // Generic hook: lets a WhatsApp bridge (or anything else) receive the same text.
  const hook = process.env.TEAM_NOTIFY_WEBHOOK_URL;
  if (hook) jobs.push(['webhook', () => postJson(hook, { text, order: { ...o, dedication: o.dedication ?? null } })]);

  await Promise.all(
    jobs.map(async ([name, run]) => {
      try {
        await run();
        sent.push(name);
      } catch (e: unknown) {
        failed.push(name);
        console.error('[team-notify]', name, e instanceof Error ? e.message : e);
      }
    }),
  );
  if (!jobs.length) console.warn('[team-notify] no channel configured');
  return { sent, failed };
}
