// DP-nõustaja vastab ainult tööpäeviti (E–R, Eesti aja järgi).
const TIME_ZONE = "Europe/Tallinn";

export const WEEKEND_TEXT =
  "DP-nõustaja töötab ainult tööpäeviti (esmaspäevast reedeni). Palun esita küsimus tööpäeval.";

export function isWorkday(date: Date = new Date()): boolean {
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: TIME_ZONE,
  }).format(date);
  return weekday !== "Sat" && weekday !== "Sun";
}
