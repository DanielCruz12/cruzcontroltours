// Utilidades del cotizador (fechas, formato y Whatsapp).
// Los precios viven en `@/lib/quote-catalog`.

export function money(value: number): string {
  return `$${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

/** Hoy en formato ISO local (AAAA-MM-DD) para `min` de los date inputs. */
export function todayISO(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** "2026-12-10" → "10 de diciembre de 2026". */
export function formatLongDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("es-SV", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** Días entre dos fechas ISO, inclusivo (10→11 = 2). null si inválido. */
export function daysBetweenInclusive(fromISO: string, toISO: string): number | null {
  const from = new Date(`${fromISO}T00:00:00`);
  const to = new Date(`${toISO}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
  const diff = Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1;
  return diff >= 1 ? diff : null;
}

/** true si alguna fecha del rango (inclusivo) cae en fin de semana. */
export function rangeHasWeekend(fromISO: string, toISO: string): boolean {
  const from = new Date(`${fromISO}T00:00:00`);
  const to = new Date(`${toISO}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return false;
  for (
    let day = new Date(from), guard = 0;
    day.getTime() <= to.getTime() && guard < 370;
    day.setDate(day.getDate() + 1), guard++
  ) {
    if (day.getDay() === 0 || day.getDay() === 6) return true;
  }
  return false;
}

export function buildWhatsAppUrl(number: string, lines: string[]): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`;
}
