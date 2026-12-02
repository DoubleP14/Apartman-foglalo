/**
 * Dátumkezelés `YYYY-MM-DD` szövegekkel. Mindent UTC-ben számolunk, így a
 * nyári/téli időszámítás váltása nem okoz egy napos elcsúszást.
 */

const DAY_MS = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** A megadott időpont naptári napja a szálláshely időzónájában. */
export function toIsoDate(date: Date, timeZone = "Europe/Vienna"): string {
  // Az en-CA locale YYYY-MM-DD formátumot ad.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return new Date(d.getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

/** Éjszakák száma érkezéstől távozásig. */
export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round(
    (Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) /
      DAY_MS,
  );
}

/**
 * Két foglalás akkor ütközik, ha az egyik az előtt kezdődik, hogy a másik
 * véget ér, és fordítva. A távozás napján már érkezhet a következő vendég.
 */
export function rangesOverlap(
  a: { checkIn: string; checkOut: string },
  b: { checkIn: string; checkOut: string },
): boolean {
  return a.checkIn < b.checkOut && b.checkIn < a.checkOut;
}

const huDate = new Intl.DateTimeFormat("hu-HU", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export function formatDate(isoDate: string): string {
  return huDate.format(new Date(`${isoDate}T00:00:00Z`));
}

const huMonthDay = new Intl.DateTimeFormat("hu-HU", {
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

/** Az ismétlődő évet és hónapot csak egyszer írja ki. */
export function formatRange(checkIn: string, checkOut: string): string {
  if (checkIn.slice(0, 7) === checkOut.slice(0, 7)) {
    const start = formatDate(checkIn).replace(/\.$/, "");
    return `${start}–${Number(checkOut.slice(8))}.`;
  }
  if (checkIn.slice(0, 4) === checkOut.slice(0, 4)) {
    const end = huMonthDay.format(new Date(`${checkOut}T00:00:00Z`));
    return `${formatDate(checkIn)} – ${end}`;
  }
  return `${formatDate(checkIn)} – ${formatDate(checkOut)}`;
}
