'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useReducedMotion } from 'framer-motion';
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import type { GeoPermissibleObjects } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';

// Start: Düsseldorf. End: Zacapa department (region level on purpose; the exact plot
// is only shown once its coordinates are confirmed).
const DUSSELDORF: [number, number] = [6.7735, 51.2277];
const ZACAPA: [number, number] = [-89.53, 14.97];
const EARTH_RADIUS_KM = 6371;
const DISTANCE_KM = Math.round(geoDistance(DUSSELDORF, ZACAPA) * EARTH_RADIUS_KM);

// Timeline in seconds: hold on Düsseldorf, zoom out, fly the arc, land on Zacapa.
const T_HOLD = 1.2;
const T_ZOOM_OUT = 2.0;
const T_FLY = 3.6;
const T_ZOOM_IN = 2.0;
const T_TOTAL = T_HOLD + T_ZOOM_OUT + T_FLY + T_ZOOM_IN;
const ZOOM_CLOSE = 5.5;
const ZOOM_GLOBE = 1;

const COLORS = {
  space: '#06140f',
  oceanInner: '#0f3b46',
  oceanOuter: '#071d24',
  land: '#2D6A4F',
  landEdge: 'rgba(183, 228, 199, 0.35)',
  graticule: 'rgba(255, 255, 255, 0.06)',
  arc: '#FBBF24',
  start: '#E5E7EB',
  end: '#34D399',
};

type Lang = 'de' | 'en' | 'es';
const TEXT: Record<Lang, { title: string; sub: string; from: string; to: string; km: string; replay: string }> = {
  de: { title: 'Von deinem Sofa bis nach Zacapa', sub: 'Weit weg – und dein Baum ist trotzdem ganz nah: mit Foto und GPS.', from: 'Düsseldorf', to: 'Zacapa, Guatemala', km: 'km', replay: 'Nochmal ansehen' },
  en: { title: 'From your sofa to Zacapa', sub: 'Far away – and your tree is still close: with photo and GPS.', from: 'Düsseldorf', to: 'Zacapa, Guatemala', km: 'km', replay: 'Watch again' },
  es: { title: 'De tu sofá a Zacapa', sub: 'Lejos – y tu árbol sigue cerca: con foto y GPS.', from: 'Düsseldorf', to: 'Zacapa, Guatemala', km: 'km', replay: 'Ver otra vez' },
};

interface Atlas {
  land: GeoPermissibleObjects;
  borders: GeoPermissibleObjects;
}

const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Where the camera is, how close, and how much of the route is drawn at time t. */
function frameAt(t: number) {
  const along = geoInterpolate(DUSSELDORF, ZACAPA);
  if (t <= T_HOLD) return { center: DUSSELDORF, zoom: ZOOM_CLOSE, route: 0 };
  if (t <= T_HOLD + T_ZOOM_OUT) {
    const p = easeInOut((t - T_HOLD) / T_ZOOM_OUT);
    return { center: along(p * 0.15), zoom: ZOOM_CLOSE + (ZOOM_GLOBE - ZOOM_CLOSE) * p, route: 0 };
  }
  if (t <= T_HOLD + T_ZOOM_OUT + T_FLY) {
    const p = easeInOut((t - T_HOLD - T_ZOOM_OUT) / T_FLY);
    return { center: along(0.15 + p * 0.85), zoom: ZOOM_GLOBE, route: p };
  }
  const p = easeInOut(clamp01((t - T_HOLD - T_ZOOM_OUT - T_FLY) / T_ZOOM_IN));
  return { center: ZACAPA, zoom: ZOOM_GLOBE + (ZOOM_CLOSE - ZOOM_GLOBE) * p, route: 1 };
}

function drawMarker(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, pulse: number) {
  ctx.beginPath();
  ctx.arc(x, y, 6 + pulse * 14, 0, Math.PI * 2);
  ctx.fillStyle = `${color}${Math.round((1 - pulse) * 90).toString(16).padStart(2, '0')}`;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
}

function drawLabel(ctx: CanvasRenderingContext2D, x: number, y: number, text: string) {
  ctx.font = '600 14px Inter, system-ui, sans-serif';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.roundRect(x + 12, y - 13, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, x + 20, y + 5);
}

function drawFrame(canvas: HTMLCanvasElement, atlas: Atlas, t: number, labels: { from: string; to: string }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const { center, zoom, route } = frameAt(t);
  const baseRadius = Math.min(width, height) * 0.36;
  const radius = baseRadius * zoom;
  const cx = width / 2;
  const cy = height * 0.58;
  const projection = geoOrthographic()
    .scale(radius)
    .translate([cx, cy])
    .rotate([-center[0], -center[1]])
    .clipAngle(90);
  const path = geoPath(projection, ctx);

  ctx.fillStyle = COLORS.space;
  ctx.fillRect(0, 0, width, height);

  // Atmosphere glow, then the ocean as a lit sphere.
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.95, cx, cy, radius * 1.18);
  glow.addColorStop(0, 'rgba(52, 211, 153, 0.35)');
  glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const ocean = ctx.createRadialGradient(cx - radius * 0.35, cy - radius * 0.4, radius * 0.1, cx, cy, radius);
  ocean.addColorStop(0, COLORS.oceanInner);
  ocean.addColorStop(1, COLORS.oceanOuter);
  ctx.beginPath();
  path({ type: 'Sphere' });
  ctx.fillStyle = ocean;
  ctx.fill();

  ctx.beginPath();
  path(geoGraticule10());
  ctx.strokeStyle = COLORS.graticule;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  path(atlas.land);
  ctx.fillStyle = COLORS.land;
  ctx.fill();
  ctx.beginPath();
  path(atlas.borders);
  ctx.strokeStyle = COLORS.landEdge;
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // The route: drawn up to the current point, with a bright head while flying.
  if (route > 0) {
    const along = geoInterpolate(DUSSELDORF, ZACAPA);
    const steps = 80;
    const coords: [number, number][] = [];
    for (let i = 0; i <= steps; i++) coords.push(along((i / steps) * route));
    ctx.beginPath();
    path({ type: 'LineString', coordinates: coords });
    ctx.strokeStyle = COLORS.arc;
    ctx.lineWidth = 3;
    ctx.setLineDash([]);
    ctx.shadowColor = COLORS.arc;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (route < 1) {
      const head = projection(coords[coords.length - 1]);
      if (head) {
        ctx.beginPath();
        ctx.arc(head[0], head[1], 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
    }
  }

  const pulse = (t % 1.6) / 1.6;
  const visible = (p: [number, number]) => geoDistance(p, center) < Math.PI / 2 - 0.05;
  const start = projection(DUSSELDORF);
  if (start && visible(DUSSELDORF)) {
    drawMarker(ctx, start[0], start[1], COLORS.start, route === 0 ? pulse : 0);
    if (route < 0.6) drawLabel(ctx, start[0], start[1], labels.from);
  }
  const end = projection(ZACAPA);
  if (end && visible(ZACAPA) && route > 0.6) {
    drawMarker(ctx, end[0], end[1], COLORS.end, route === 1 ? pulse : 0);
    drawLabel(ctx, end[0], end[1], labels.to);
  }
}

/**
 * A globe drawn on canvas (no map service, no API key): starts close on Düsseldorf,
 * zooms out, flies the great-circle route across the Atlantic and lands on Zacapa
 * the first time it scrolls into view. With "reduce motion" on it shows the arrival.
 */
export default function JourneyMapSection() {
  const { language, isRTL } = useLanguage();
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [atlas, setAtlas] = useState<Atlas | null>(null);
  const [km, setKm] = useState(0);
  const [done, setDone] = useState(false);
  const [run, setRun] = useState(0);
  const { ref, inView } = useInView({ threshold: 0.6, triggerOnce: true });
  const txt = TEXT[language as Lang] ?? TEXT.es;
  const labelsRef = useRef({ from: txt.from, to: txt.to });
  labelsRef.current = { from: txt.from, to: txt.to };

  useEffect(() => {
    let cancelled = false;
    import('world-atlas/countries-110m.json').then((mod) => {
      if (cancelled) return;
      const topology = (mod.default ?? mod) as any;
      setAtlas({
        land: feature(topology, topology.objects.land) as unknown as GeoPermissibleObjects,
        borders: mesh(topology, topology.objects.countries, (a: unknown, b: unknown) => a !== b) as GeoPermissibleObjects,
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Before the flight starts, show the opening frame (or the arrival with reduced motion).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!atlas || !canvas || (inView && !reduce)) return;
    const t = reduce ? T_TOTAL : 0;
    drawFrame(canvas, atlas, t, labelsRef.current);
    if (reduce) {
      setKm(DISTANCE_KM);
      setDone(true);
    }
  }, [atlas, inView, reduce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!atlas || !canvas || !inView || reduce) return;
    let frame = 0;
    const startedAt = performance.now();
    setDone(false);
    const tick = () => {
      const now = performance.now();
      const t = (now - startedAt) / 1000;
      drawFrame(canvas, atlas, t, labelsRef.current);
      setKm(Math.round(DISTANCE_KM * frameAt(Math.min(t, T_TOTAL)).route));
      if (t >= T_TOTAL) setDone(true);
      // Keep the arrival marker pulsing for a few seconds, then stop drawing.
      if (t < T_TOTAL + 6) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [atlas, inView, reduce, run]);

  const replay = useCallback(() => setRun((n) => n + 1), []);

  return (
    <section ref={ref} id="viaje" className={`relative overflow-hidden bg-[#06140f] ${isRTL ? 'rtl' : 'ltr'}`}>
      <canvas ref={canvasRef} className="block h-[70vh] min-h-[420px] w-full" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-0 p-6 text-center sm:p-8">
        <h2 className="font-display text-3xl font-medium tracking-tight text-white sm:text-5xl">{txt.title}</h2>
        <p className="mt-2 text-white/80">{txt.sub}</p>
        <p className="mt-4 font-display text-4xl font-light tabular-nums text-[#E8B54A] sm:text-6xl" aria-live="off">
          {km.toLocaleString(language === 'en' ? 'en-US' : 'de-DE')} {txt.km}
        </p>
      </div>
      <p className="sr-only">
        {txt.from} → {txt.to}: {DISTANCE_KM.toLocaleString('de-DE')} {txt.km}
      </p>
      {done && !reduce && (
        <button
          type="button"
          onClick={replay}
          className="absolute bottom-5 right-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          {txt.replay}
        </button>
      )}
    </section>
  );
}
