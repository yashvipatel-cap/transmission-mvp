import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Escape text before placing it in popup / tooltip / icon HTML.
export const esc = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Thin React wrapper around plain Leaflet (leaflet.js only - no react-leaflet or plugins).
 *
 * - `bounds`    initial view, a L.LatLngBounds
 * - `options`   extra L.map options (e.g. { zoomControl: false })
 * - `setup`     (map) => cleanup?  adds layers / handlers to the map imperatively
 * - `resetKey`  the map is rebuilt whenever this value changes
 */
export default function LeafletMap({ bounds, options, setup, resetKey, label, style }) {
  const containerRef = useRef(null);
  const latest = useRef({});
  latest.current = { bounds, options, setup };

  useEffect(() => {
    const { bounds: b, options: o, setup: s } = latest.current;
    const map = L.map(containerRef.current, { ...o });
    L.tileLayer(TILE_URL, o?.attributionControl === false ? {} : { attribution: ATTRIBUTION }).addTo(map);
    map.fitBounds(b);
    const cleanup = s ? s(map) : undefined;
    // Containers inside dialogs are measured before their transition ends.
    const timer = setTimeout(() => map.invalidateSize(), 300);
    return () => {
      clearTimeout(timer);
      if (cleanup) cleanup();
      map.remove();
    };
  }, [resetKey]);

  return <div ref={containerRef} role="region" aria-label={label} style={{ height: '100%', width: '100%', ...style }} />;
}
