// lib/calendar.ts
import * as Clipboard from 'expo-clipboard';
import { useToastStore } from './smartToast';

// Minimal ICS generator for a single event
export function generateICS({
  title,
  description,
  location,
  startISO,
  endISO,
}: {
  title: string;
  description?: string;
  location?: string;
  startISO: string; // UTC or local; calendar apps will parse
  endISO: string;
}) {
  const dt = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const uid = `ridesplit-${Math.random().toString(36).slice(2)}@app`;
  const now = dt(new Date().toISOString());
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RideSplit//Trips//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${now}Z`,
    `DTSTART:${dt(startISO)}Z`,
    `DTEND:${dt(endISO)}Z`,
    `SUMMARY:${escapeText(title)}`,
    description ? `DESCRIPTION:${escapeText(description)}` : undefined,
    location ? `LOCATION:${escapeText(location)}` : undefined,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');
}

function escapeText(text: string) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export async function copyRideICS(ride: {
  id: string;
  origin: string;
  destination: string;
  dateISO: string;
  durationMin?: number;
  price?: number;
}) {
  const start = new Date(ride.dateISO);
  const duration = typeof ride.durationMin === 'number' ? ride.durationMin : 90;
  const end = new Date(start.getTime() + duration * 60000);

  const ics = generateICS({
    title: `Ride: ${ride.origin} → ${ride.destination}`,
    description: `Your RideSplit trip. Price: ${ride.price ? `$${ride.price}` : '—'}`,
    location: ride.destination,
    startISO: start.toISOString(),
    endISO: end.toISOString(),
  });

  await Clipboard.setStringAsync(ics);
  const { showToast } = useToastStore.getState();
  showToast({ type: 'success', title: 'Calendar copied', message: 'ICS event copied to clipboard. Paste into your calendar app.', duration: 4000 });
}
