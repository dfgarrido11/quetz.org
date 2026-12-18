'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/lib/language-context';
import 'mapbox-gl/dist/mapbox-gl.css';

// Start: Düsseldorf. End: Zacapa department (region level on purpose; the exact plot
// is only shown once its coordinates are confirmed — see ZACAPA below).
const DUSSELDORF: [number, number] = [6.7735, 51.2277];
const ZACAPA: [number, number] = [-89.53, 14.97];

const TEXT: Record<'de' | 'en' | 'es', { title: string; sub: string; from: string; to: string }> = {
  de: { title: 'Von deinem Sofa bis nach Zacapa', sub: 'Rund 9.100 km – und dein Baum ist trotzdem ganz nah: mit Foto und GPS.', from: 'Düsseldorf', to: 'Zacapa, Guatemala' },
  en: { title: 'From your sofa to Zacapa', sub: 'About 9,100 km away – and your tree is still close: with photo and GPS.', from: 'Düsseldorf', to: 'Zacapa, Guatemala' },
  es: { title: 'De tu sofá a Zacapa', sub: 'Unos 9.100 km – y tu árbol sigue cerca: con foto y GPS.', from: 'Düsseldorf', to: 'Zacapa, Guatemala' },
};

/** Zooms out of Düsseldorf, flies across the Atlantic and lands on Zacapa when scrolled into view. */
export default function JourneyMapSection() {
  const { language, isRTL } = useLanguage();
  const reduce = useReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const { ref, inView } = useInView({ threshold: 0.5, triggerOnce: true });
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const txt = TEXT[(language as 'de' | 'en' | 'es')] ?? TEXT.es;

  useEffect(() => {
    if (!token || !container.current || mapRef.current) return;
    let cancelled = false;
    import('mapbox-gl').then(({ default: mapboxgl }) => {
      if (cancelled || !container.current) return;
      mapboxgl.accessToken = token;
      const map = new mapboxgl.Map({
        container: container.current,
        style: 'mapbox://styles/mapbox/satellite-streets-v12',
        center: reduce ? ZACAPA : DUSSELDORF,
        zoom: reduce ? 8 : 11,
        interactive: false,
        attributionControl: false,
      });
      map.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-right');
      new mapboxgl.Marker({ color: '#9CA3AF' }).setLngLat(DUSSELDORF).addTo(map);
      new mapboxgl.Marker({ color: '#2D6A4F' }).setLngLat(ZACAPA).addTo(map);
      map.on('load', () => setReady(true));
      mapRef.current = map;
    });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [token, reduce]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !inView || reduce) return;
    // Zoom out over Europe, then a long curved flight that lands on Zacapa.
    map.flyTo({ center: [-40, 35], zoom: 2.2, duration: 2500, curve: 1.6, essential: true });
    const t = setTimeout(
      () => map.flyTo({ center: ZACAPA, zoom: 8.5, pitch: 45, duration: 4500, curve: 1.8, essential: true }),
      2600,
    );
    return () => clearTimeout(t);
  }, [ready, inView, reduce]);

  if (!token) return null;

  return (
    <section ref={ref} id="viaje" className={`relative bg-gray-900 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div ref={container} className="h-[70vh] w-full" />
      <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent p-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white">{txt.title}</h2>
        <p className="mt-2 text-white/85">{txt.sub}</p>
      </div>
    </section>
  );
}
