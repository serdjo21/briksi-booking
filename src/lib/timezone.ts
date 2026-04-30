/**
 * Vraća trenutno vreme u Europe/Belgrade timezone-u kao komponente.
 * Radi tačno bez obzira gde je server (lokalno, Vercel UTC, bilo gde).
 * Automatski hendluje DST prelaze (CEST/CET).
 */
export function getBelgradeNow(date: Date = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Belgrade",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const get = (type: string) =>
    parseInt(parts.find((p) => p.type === type)?.value ?? "0", 10);

  return {
    year: get("year"),
    month: get("month"), // 1-12
    day: get("day"),
    hours: get("hour"),
    minutes: get("minute"),
    seconds: get("second"),
  };
}

/**
 * Da li je dati datum (kreiran kao UTC ponoć) "danas" u Beogradu?
 * Pretpostavlja da je `date` kreiran preko `Date.UTC(year, month-1, day, 0, 0, 0, 0)`.
 */
export function isBelgradeToday(date: Date): boolean {
  const nowBg = getBelgradeNow();
  return (
    date.getUTCFullYear() === nowBg.year &&
    date.getUTCMonth() + 1 === nowBg.month &&
    date.getUTCDate() === nowBg.day
  );
}

/**
 * Trenutno vreme u Beogradu izraženo kao broj minuta od ponoći.
 * Korisno za poređenje sa slot vremenima ("14:30" -> 870 min).
 */
export function getBelgradeMinutesNow(): number {
  const nowBg = getBelgradeNow();
  return nowBg.hours * 60 + nowBg.minutes;
}