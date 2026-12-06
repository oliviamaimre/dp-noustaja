// DP-nõustaja vastab ainult tööpäeviti (E–R, Eesti aja järgi), v.a riigipühad.
const TIME_ZONE = "Europe/Tallinn";

export const WEEKEND_TEXT =
  "DP-nõustaja töötab ainult tööpäeviti (esmaspäevast reedeni, v.a riigipühad). Palun esita küsimus tööpäeval.";

// Püsiva kuupäevaga riigipühad (kuu-päev): uusaasta, iseseisvuspäev, kevadpüha,
// võidupüha, jaanipäev, taasiseseisvumispäev, jõululaupäev, esimene ja teine jõulupüha.
const FIXED_HOLIDAYS = new Set([
  "01-01",
  "02-24",
  "05-01",
  "06-23",
  "06-24",
  "08-20",
  "12-24",
  "12-25",
  "12-26",
]);

function pad(n: number) {
  return String(n).padStart(2, "0");
}

// Lääne ülestõusmispühade pühapäev (Meeus/Jones/Butcheri algoritm).
function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function isoDay(date: Date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function movableHolidays(year: number): Set<string> {
  const easter = easterSunday(year);
  const shift = (days: number) => isoDay(new Date(easter.getTime() + days * 86_400_000));
  // suur reede, ülestõusmispühade 1. püha, nelipühade 1. püha
  return new Set([shift(-2), shift(0), shift(49)]);
}

export function isWorkday(date: Date = new Date()): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";

  const weekday = get("weekday");
  if (weekday === "Sat" || weekday === "Sun") return false;

  const year = Number(get("year"));
  const monthDay = `${get("month")}-${get("day")}`;
  if (FIXED_HOLIDAYS.has(monthDay)) return false;
  return !movableHolidays(year).has(`${year}-${monthDay}`);
}
