import type { Place } from '../store/createRide';

export function kmBetween(a: Place, b: Place) {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const la1 = toRad(a.lat);
  const la2 = toRad(b.lat);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function suggestPrice(km: number) {
  const base = 2;
  const rate = 0.25;
  const minBase = 5;
  const raw = Math.max(minBase, base + km * rate);
  return Math.round(raw); // nearest $1
}
