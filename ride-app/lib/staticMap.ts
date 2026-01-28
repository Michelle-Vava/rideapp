// lib/staticMap.ts
// Lightweight static map URL generator without external API keys.
// Uses a deterministic hash-to-coordinate approach for demo data.

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0; // Convert to 32bit int
  }
  return Math.abs(hash);
}

function toLat(hash: number): number {
  // Map to [-60, 60] to avoid poles
  return (hash % 12000) / 100 - 60;
}

function toLon(hash: number): number {
  // Map to [-150, 150]
  return (hash % 30000) / 100 - 150;
}

export function pseudoCoord(place: string): { lat: number; lon: number } {
  const h1 = hashString(place);
  const h2 = hashString(place.split('').reverse().join(''));
  return { lat: toLat(h1), lon: toLon(h2) };
}

function midpoint(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  return { lat: (a.lat + b.lat) / 2, lon: (a.lon + b.lon) / 2 };
}

function estimateZoom(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const dLat = Math.abs(a.lat - b.lat);
  const dLon = Math.abs(a.lon - b.lon);
  const spread = Math.max(dLat, dLon);
  // Very rough zoom heuristic for demo
  if (spread < 1) return 9;
  if (spread < 3) return 7;
  if (spread < 8) return 6;
  if (spread < 20) return 5;
  return 4;
}

export function buildStaticMapURL(origin: string, destination: string, width = 600, height = 300): string {
  const o = pseudoCoord(origin);
  const d = pseudoCoord(destination);
  const c = midpoint(o, d);
  const zoom = estimateZoom(o, d);
  const w = Math.max(64, Math.min(1280, Math.round(width)));
  const h = Math.max(64, Math.min(1280, Math.round(height)));

  // OpenStreetMap static map (no key). Markers parameters best-effort; center ensures a reasonable view.
  const base = 'https://staticmap.openstreetmap.de/staticmap.php';
  const clampedZoom = Math.max(1, Math.min(18, zoom));
  const params = new URLSearchParams({
    center: `${c.lat.toFixed(4)},${c.lon.toFixed(4)}`,
    zoom: String(clampedZoom),
    size: `${w}x${h}`,
    maptype: 'mapnik',
    scale: '2',
  });
  // Append markers for origin and destination
  const markers = [
    `${o.lat.toFixed(4)},${o.lon.toFixed(4)},lightblue1`,
    `${d.lat.toFixed(4)},${d.lon.toFixed(4)},lightred1`,
  ];
  // The API supports multiple markers by repeating the parameter
  const markerQuery = markers.map(m => `markers=${encodeURIComponent(m)}`).join('&');
  return `${base}?${params.toString()}&${markerQuery}`;
}

// New: Build static map from precise coordinates when available
export function buildStaticMapURLFromCoords(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  width = 600,
  height = 300
): string {
  const c = { lat: (from.lat + to.lat) / 2, lon: (from.lng + to.lng) / 2 };
  // Approximate zoom similar to estimateZoom
  const spread = Math.max(Math.abs(from.lat - to.lat), Math.abs(from.lng - to.lng));
  const zoom = spread < 0.5 ? 11 : spread < 1 ? 9 : spread < 3 ? 7 : spread < 8 ? 6 : spread < 20 ? 5 : 4;
  const w = Math.max(64, Math.min(1280, Math.round(width)));
  const h = Math.max(64, Math.min(1280, Math.round(height)));

  const base = 'https://staticmap.openstreetmap.de/staticmap.php';
  const clampedZoom = Math.max(1, Math.min(18, zoom));
  const params = new URLSearchParams({
    center: `${c.lat.toFixed(4)},${c.lon.toFixed(4)}`,
    zoom: String(clampedZoom),
    size: `${w}x${h}`,
    maptype: 'mapnik',
    scale: '2',
  });
  const markers = [
    `${from.lat.toFixed(4)},${from.lng.toFixed(4)},lightblue1`,
    `${to.lat.toFixed(4)},${to.lng.toFixed(4)},lightred1`,
  ];
  const markerQuery = markers.map(m => `markers=${encodeURIComponent(m)}`).join('&');
  return `${base}?${params.toString()}&${markerQuery}`;
}

// Utility to swap to a fallback static map host
export function swapStaticMapHost(url: string, host: 'staticmap.osmsurround.org' | 'staticmap.openstreetmap.de' = 'staticmap.osmsurround.org'): string {
  try {
    return url.replace('staticmap.openstreetmap.de', host);
  } catch {
    return url;
  }
}
