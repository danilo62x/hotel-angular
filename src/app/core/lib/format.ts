const LOCALE_MAP: Record<string, { locale: string; currency: string }> = {
  'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
  en: { locale: 'en-US', currency: 'USD' },
  es: { locale: 'es-ES', currency: 'EUR' },
};

/** Format a currency value respecting the active i18n language. */
export function formatCurrency(value: number, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/** Compact number format, e.g. 2840 -> 2.8k */
export function formatCompact(value: number, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  return new Intl.NumberFormat(cfg.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

/** Plain number with thousands separators. */
export function formatNumber(value: number, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  return new Intl.NumberFormat(cfg.locale).format(value);
}

/** Percentage with no decimals, e.g. 0.78 -> 78%. Pass a 0-100 value with already=true. */
export function formatPercent(value: number, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  return new Intl.NumberFormat(cfg.locale, { style: 'percent', maximumFractionDigits: 0 }).format(value / 100);
}

/** Locale-aware date format. */
export function formatDate(iso: string, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  return new Intl.DateTimeFormat(cfg.locale, { dateStyle: 'medium' }).format(new Date(iso));
}

/** Short date, e.g. 30 mai. */
export function formatDateShort(iso: string, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  return new Intl.DateTimeFormat(cfg.locale, { day: '2-digit', month: 'short' }).format(new Date(iso));
}

/** Weekday abbreviation, e.g. Seg. */
export function formatWeekday(iso: string, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  return new Intl.DateTimeFormat(cfg.locale, { weekday: 'short' }).format(new Date(iso));
}

/** Locale-aware date + time format. */
export function formatDateTime(iso: string, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  return new Intl.DateTimeFormat(cfg.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
}

/** Just the time portion, e.g. 14:00. */
export function formatTime(iso: string, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  return new Intl.DateTimeFormat(cfg.locale, { timeStyle: 'short' }).format(new Date(iso));
}

/** Relative time from an ISO timestamp (rough, mock-friendly). */
export function fromNow(iso: string, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
  const rtf = new Intl.RelativeTimeFormat(cfg.locale, { numeric: 'auto' });
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute');
  const hours = Math.round(mins / 60);
  if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
  const days = Math.round(hours / 24);
  return rtf.format(-days, 'day');
}

const MS_PER_DAY = 86400000;

/** Whole nights between two ISO dates (check-in → check-out). Minimum 0. */
export function nights(checkIn: string, checkOut: string): number {
  const a = new Date(checkIn + (checkIn.length === 10 ? 'T00:00:00' : ''));
  const b = new Date(checkOut + (checkOut.length === 10 ? 'T00:00:00' : ''));
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / MS_PER_DAY));
}

/** Today as an ISO date string (yyyy-mm-dd). */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Add days to an ISO date string, returning a new yyyy-mm-dd string. */
export function addDays(iso: string, days: number): string {
  const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
