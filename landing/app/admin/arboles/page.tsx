'use client';

import { useCallback, useEffect, useState } from 'react';

type Tree = {
  id: string; species: string | null; createdAt: string; plantedAt: string | null; lat: number | null; lng: number | null;
  photo: string | null; gift: boolean; ref: string | null; owner: string | null; updates: number;
};

const SPECIES: [string, string][] = [
  ['pino', 'Pino'], ['cipres', 'Ciprés'], ['aguacate', 'Aguacate'], ['cafe', 'Café'], ['caoba', 'Caoba'],
  ['cedro', 'Cedro'], ['limon', 'Limón'], ['mango', 'Mango'], ['naranja', 'Naranja'],
];
const ERR: Record<string, string> = {
  gps: 'Falta el punto GPS o no está en Zacapa.', photo: 'Falta la foto.', species: 'Elige la especie.',
  not_an_image: 'El archivo no es una foto (JPG, PNG o WebP).', too_large: 'La foto pesa más de 12 MB.',
  already_planted: 'Este árbol ya estaba plantado.', empty: 'Escribe una nota o sube una foto.', Forbidden: 'Sin permiso.',
};
const spName = (s: string | null) => SPECIES.find(([k]) => k === s)?.[1] ?? 'A elegir';
const day = (d: string) => new Date(d).toLocaleDateString('es-GT', { day: 'numeric', month: 'short' });

function TreeForm({ tree, mode, onDone }: { tree: Tree; mode: 'plant' | 'update'; onDone: () => void }) {
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const gps = () => {
    if (!navigator.geolocation) return setMsg('Este móvil no da GPS al navegador.');
    setMsg('Buscando GPS…');
    navigator.geolocation.getCurrentPosition(
      (p) => { setLat(p.coords.latitude.toFixed(6)); setLng(p.coords.longitude.toFixed(6)); setMsg(`GPS listo (±${Math.round(p.coords.accuracy)} m)`); },
      () => setMsg('No se pudo leer el GPS. Escríbelo a mano.'),
      { enableHighAccuracy: true, timeout: 20000 },
    );
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    fd.set('action', mode);
    const r = await fetch(`/api/admin/trees/${tree.id}`, { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setMsg(ERR[j.error] ?? 'Error, inténtalo otra vez.');
    setMsg(j.emailed ? 'Guardado. El dueño ha recibido un correo.' : 'Guardado (sin correo).');
    setTimeout(onDone, 900);
  };

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 border-t pt-4">
      {mode === 'plant' && (
        <>
          {!tree.species && (
            <label className="block text-sm">Especie
              <select name="species" required className="mt-1 w-full rounded border p-2">
                <option value="">— elegir —</option>
                {SPECIES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          )}
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-sm">Latitud<input name="lat" value={lat} onChange={(e) => setLat(e.target.value)} inputMode="decimal" required className="mt-1 block w-36 rounded border p-2" /></label>
            <label className="text-sm">Longitud<input name="lng" value={lng} onChange={(e) => setLng(e.target.value)} inputMode="decimal" required className="mt-1 block w-36 rounded border p-2" /></label>
            <button type="button" onClick={gps} className="rounded bg-gray-200 px-3 py-2 text-sm">📍 Usar mi GPS</button>
          </div>
        </>
      )}
      <label className="block text-sm">Foto {mode === 'plant' ? '(obligatoria)' : ''}
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" required={mode === 'plant'} className="mt-1 block w-full text-sm" />
      </label>
      <label className="block text-sm">Nota para el dueño (opcional)
        <textarea name="note" rows={2} maxLength={1000} className="mt-1 w-full rounded border p-2" />
      </label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="email" value="1" defaultChecked /> Enviar correo al dueño</label>
      <button disabled={busy} className="rounded bg-green-700 px-4 py-2 font-semibold text-white disabled:opacity-50">
        {busy ? 'Guardando…' : mode === 'plant' ? 'Marcar como plantado' : 'Guardar novedad'}
      </button>
      {msg && <p className="text-sm text-gray-700" role="status">{msg}</p>}
    </form>
  );
}

export default function TreesAdmin() {
  const [tab, setTab] = useState<'awaiting_planting' | 'planted'>('awaiting_planting');
  const [trees, setTrees] = useState<Tree[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [err, setErr] = useState(false);

  const load = useCallback(() => {
    setTrees(null);
    setOpen(null);
    fetch(`/api/admin/trees?status=${tab}`).then((r) => r.ok ? r.json() : Promise.reject()).then((j) => setTrees(j.trees)).catch(() => setErr(true));
  }, [tab]);
  useEffect(load, [load]);

  return (
    <div className="mx-auto max-w-3xl pt-12 lg:pt-0">
      <h1 className="text-2xl font-bold">Árboles</h1>
      <p className="mt-1 text-sm text-gray-600">Al plantar: foto + GPS del árbol. El dueño recibe un correo y lo ve en su página.</p>
      <div className="mt-4 flex gap-2">
        {(['awaiting_planting', 'planted'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm ${tab === t ? 'bg-green-700 text-white' : 'bg-white'}`}>
            {t === 'awaiting_planting' ? 'Por plantar' : 'Plantados'}
          </button>
        ))}
      </div>
      {err && <p className="mt-6 text-red-700">No se pudo cargar.</p>}
      {!trees && !err && <p className="mt-6 text-gray-500">Cargando…</p>}
      {trees && trees.length === 0 && <p className="mt-6 text-gray-500">{tab === 'awaiting_planting' ? 'No hay árboles por plantar.' : 'Aún no hay árboles plantados.'}</p>}
      <ul className="mt-4 space-y-3">
        {trees?.map((t) => (
          <li key={t.id} className="rounded-lg bg-white p-4 shadow-sm">
            <button className="flex w-full items-center justify-between gap-3 text-left" onClick={() => setOpen(open === t.id ? null : t.id)} aria-expanded={open === t.id}>
              <span>
                <b>{spName(t.species)}</b>{t.owner ? ` · de ${t.owner}` : ''}{t.gift ? ' · regalo' : ''}
                <span className="block text-xs text-gray-500">
                  Ref. {t.ref ?? '—'} · comprado {day(t.createdAt)}{t.plantedAt ? ` · plantado ${day(t.plantedAt)} · ${t.updates} novedades` : ''}
                </span>
              </span>
              {t.photo ? <img src={t.photo} alt="" className="h-12 w-12 rounded object-cover" /> : <span className="text-xl">{open === t.id ? '−' : '+'}</span>}
            </button>
            {open === t.id && <TreeForm tree={t} mode={tab === 'planted' ? 'update' : 'plant'} onDone={load} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
