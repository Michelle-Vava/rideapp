// lib/format.ts
// Central formatting helpers for consistency across the app.

export function formatCurrency(amount: number, currency: string = 'USD', locale: string = 'en-CA'): string {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    // Fallback
    return `$${amount}`;
  }
}

export function formatDateShort(iso: string, locale: string = 'en-CA'): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(locale, {
      weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
    }).format(d);
  } catch {
    return iso;
  }
}

export function shortId(id: string): string {
  if (!id) return '';
  // friendly short id from server (first 4..8 chars split)
  const cleaned = id.replace(/[^a-zA-Z0-9]/g, '');
  return cleaned.length <= 8 ? cleaned : `${cleaned.slice(0,4)}-${cleaned.slice(-4)}`;
}
